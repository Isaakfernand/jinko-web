/* =============================================================
   POST /api/checkout — create a Stripe Checkout Session for the
   30% deposit and return its hosted-page URL.

   The order is NOT finalized here. We stash a "pending order" in KV
   keyed by the eventual order id, put that id in the session metadata,
   and only on the `checkout.session.completed` webhook (after the
   deposit is paid) do we deduct stock, persist the order, and email.
   This way an abandoned checkout never burns stock.

   Body: same as /api/orders (items, contact, shipping, currency, lang).
   Returns: 201 { url } · 503 if Stripe unconfigured · 400 on bad body.
   ============================================================= */

import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import type Stripe from 'stripe';
import { computePrice, silById, type Currency } from '@/lib/catalog';
import { savePending, type OrderLineItem, type PendingOrder } from '@/lib/orders';
import { getFabrics } from '@/lib/fabrics';
import { getJinkoStripe } from '@/lib/stripe';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const TAX_RATE = 0.05;

interface BodyItem {
  silhouette?: string;
  fabric?: string;
  size?: number;
}

function originOf(req: Request): string {
  const host = req.headers.get('host');
  if (!host) return process.env.NEXT_PUBLIC_SITE_ORIGIN || '';
  const proto =
    req.headers.get('x-forwarded-proto') || (host.includes('localhost') ? 'http' : 'https');
  return `${proto}://${host}`;
}

export async function POST(req: Request) {
  const stripe = getJinkoStripe();
  if (!stripe) {
    return NextResponse.json({ error: 'payments not configured' }, { status: 503 });
  }

  let body: {
    items?: BodyItem[];
    contact?: { email?: string; name?: string; phone?: string };
    shipping?: Record<string, string | undefined>;
    currency?: string;
    lang?: string;
  } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid JSON' }, { status: 400 });
  }

  const items = Array.isArray(body.items) ? body.items : [];
  if (items.length === 0) {
    return NextResponse.json({ error: 'items required' }, { status: 400 });
  }
  if (!body.contact?.email) {
    return NextResponse.json({ error: 'contact email required' }, { status: 400 });
  }

  const currency: Currency = body.currency === 'USD' ? 'USD' : 'HKD';
  const lang: 'zh' | 'en' = body.lang === 'en' ? 'en' : 'zh';
  const fabrics = await getFabrics();

  const priced: OrderLineItem[] = items.map((it) => ({
    silhouette: String(it.silhouette || ''),
    fabric: String(it.fabric || ''),
    size: it.size,
    price: computePrice({
      silhouette: String(it.silhouette || ''),
      fabric: String(it.fabric || ''),
      currency,
      fabrics,
    }).total,
  }));
  const subtotal = priced.reduce((s, i) => s + i.price, 0);
  const tax = Math.round(subtotal * TAX_RATE);
  const total = subtotal + tax;
  const deposit = Math.round(total * 0.3);
  if (deposit <= 0) {
    return NextResponse.json({ error: 'invalid order total' }, { status: 400 });
  }

  const orderId =
    'JG-' +
    new Date().getUTCFullYear().toString().slice(2) +
    '-' +
    crypto.randomBytes(2).toString('hex').toUpperCase();

  const pending: PendingOrder = {
    currency,
    items: priced,
    subtotal,
    tax,
    total,
    deposit,
    contact: {
      email: String(body.contact?.email || ''),
      name: String(body.contact?.name || ''),
      phone: String(body.contact?.phone || ''),
    },
    shipping: {
      region: body.shipping?.region,
      recipient: String(body.shipping?.recipient || ''),
      postal: String(body.shipping?.postal || ''),
      city: String(body.shipping?.city || ''),
      address1: String(body.shipping?.address1 || ''),
      address2: body.shipping?.address2,
      notes: body.shipping?.notes,
    },
    lang,
  };
  await savePending(orderId, pending);

  const summary = priced
    .map((i) => {
      const sil = silById(i.silhouette);
      const fab = fabrics.find((f) => f.id === i.fabric);
      return `${sil ? sil.name.en : i.silhouette} · ${fab ? fab.name.en : i.fabric}`;
    })
    .join('; ');

  const origin = originOf(req);
  try {
    const params: Stripe.Checkout.SessionCreateParams = {
      mode: 'payment',
      customer_email: pending.contact.email || undefined,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: currency.toLowerCase(),
            unit_amount: Math.round(deposit * 100),
            product_data: {
              name: `JINKO ${lang === 'en' ? 'deposit (30%)' : '訂金 (30%)'} · ${orderId}`,
              description: summary.slice(0, 480),
            },
          },
        },
      ],
      metadata: { orderId },
      success_url: `${origin}/${lang}/checkout?success=1&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/${lang}/checkout?canceled=1`,
    };
    // Managed Payments is enabled by default on this account and rejects our
    // ad-hoc line item (it wants an eligible product tax code we don't set).
    // Disable it for this request, per Stripe's own guidance.
    // (Assigned via cast — not yet present in the installed Stripe SDK types.)
    (params as Record<string, unknown>).managed_payments = { enabled: false };
    const session = await stripe.checkout.sessions.create(params);
    return NextResponse.json({ url: session.url, orderId }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'stripe error';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
