/* =============================================================
   POST /api/orders — reserve cloth for an order.

   Body shape:
     {
       items: [{ silhouette, fabric, size }],
       contact: { email, name, phone },
       shipping: { region, recipient, postal, city, address1, address2, notes },
       currency: 'HKD' | 'USD',   // optional, defaults to HKD
       lang: 'zh' | 'en'          // optional, for the email language
     }

   Does:
     1. Validates + groups items, deducts cloth atomically (409 if short).
     2. Computes priced totals (subtotal/tax/total/deposit).
     3. Persists the order to KV (best-effort) — so the atelier has a record.
     4. Emails the customer + the atelier (best-effort, gated on Resend).

   Returns:
     201 { ok, orderId, total, deposit, currency, deducted }
     409 { ok: false, error }   — insufficient stock
     400 { error }              — bad body

   NOTE: still does NOT charge a card. Treat as "reserved, deposit
   pending". When Stripe lands, capture the PaymentIntent first and move
   the deduction + persistence into the success webhook.
   ============================================================= */

import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { computePrice, type Currency } from '@/lib/catalog';
import { deductForOrder, getFabrics, METRES_PER_JACKET, type OrderLine } from '@/lib/fabrics';
import { saveOrder, type Order, type OrderLineItem } from '@/lib/orders';
import { sendOrderEmails } from '@/lib/email';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const TAX_RATE = 0.05;

interface BodyItem {
  silhouette?: string;
  fabric?: string;
  size?: number;
}

export async function POST(req: Request) {
  let body: {
    items?: BodyItem[];
    contact?: Partial<Order['contact']>;
    shipping?: Partial<Order['shipping']>;
    currency?: string;
    lang?: string;
    measurements?: Order['measurements'];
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

  const currency: Currency = body.currency === 'USD' ? 'USD' : 'HKD';
  const lang = body.lang === 'en' ? 'en' : 'zh';

  // Group cart items by fabric → jackets count, for the stock deduction.
  const counts: Record<string, number> = {};
  for (const it of items) {
    if (it.fabric) counts[it.fabric] = (counts[it.fabric] || 0) + 1;
  }
  const lines: OrderLine[] = Object.entries(counts).map(([fabricId, jackets]) => ({
    fabricId,
    jackets,
  }));

  // Everything past validation is wrapped so a downstream fault (e.g. KV
  // unreachable) returns clean JSON the client can read, instead of an
  // unhandled 500 that surfaces to the customer as "could not place order".
  try {
    const result = await deductForOrder(lines);
    if (!result.ok) {
      return NextResponse.json({ ok: false, error: result.error }, { status: 409 });
    }

    // Price each line in the order currency.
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

    const orderId =
      'JG-' +
      new Date().getUTCFullYear().toString().slice(2) +
      '-' +
      crypto.randomBytes(2).toString('hex').toUpperCase();

    const order: Order = {
      id: orderId,
      createdAt: Date.now(),
      status: 'reserved',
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
      measurements:
        body.measurements && body.measurements.values
          ? {
              method: body.measurements.method === 'jacket' ? 'jacket' : 'body',
              values: body.measurements.values,
            }
          : undefined,
    };

    // Best-effort: neither a storage hiccup nor an email failure should
    // fail an order whose stock is already reserved.
    const saved = await saveOrder(order);
    await sendOrderEmails(order, lang);

    return NextResponse.json(
      {
        ok: true,
        orderId,
        currency,
        total,
        deposit,
        deducted: result.deducted,
        metresPerJacket: METRES_PER_JACKET,
        recorded: saved,
        note: 'Cloth reserved. Payment is not captured in this build.',
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'order failed';
    console.error('[orders] failed to place order:', err);
    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  }
}
