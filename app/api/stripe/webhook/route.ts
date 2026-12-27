/* =============================================================
   POST /api/stripe/webhook — finalize an order once its deposit is paid.

   On `checkout.session.completed` (payment_status = paid) we:
     1. load the pending order stashed by /api/checkout
     2. persist the order FIRST (status deposit_paid) — this is our
        idempotency marker, written before any side effect
     3. deduct cloth from inventory (best-effort)
     4. email the customer + atelier (best-effort)
     5. delete the pending record

   Idempotent + retry-safe: Stripe may deliver an event more than once,
   and we ASK it to retry (HTTP 500) when we can't even record the order.
   Because the order is persisted before stock is touched, a redelivery
   short-circuits at the getOrder() guard and never double-deducts cloth.

   Signature is verified against STRIPE_WEBHOOK_SECRET — set it from your
   Stripe webhook endpoint (or the Stripe CLI `stripe listen` output for
   local testing). If it is unset, this route can't run: see README /
   .env.example.
   ============================================================= */

import { NextResponse } from 'next/server';
import type Stripe from 'stripe';
import { getStripe } from '@/lib/stripe';
import {
  delPending,
  getOrder,
  getPending,
  saveOrder,
  type Order,
} from '@/lib/orders';
import { deductForOrder, type OrderLine } from '@/lib/fabrics';
import { sendOrderEmails } from '@/lib/email';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const stripe = getStripe();
  // JINKO_-prefixed secret first; STRIPE_WEBHOOK_SECRET kept as a fallback so
  // an environment configured before the split keeps working.
  const webhookSecrets = Array.from(
    new Set(
      [process.env.JINKO_STRIPE_WEBHOOK_SECRET, process.env.STRIPE_WEBHOOK_SECRET].filter(
        (s): s is string => Boolean(s)
      )
    )
  );
  if (!stripe || webhookSecrets.length === 0) {
    // Loud, specific log — a silently-503ing webhook is exactly how paid
    // orders go missing. Say which piece is absent.
    const missing = [
      !stripe ? 'STRIPE_SECRET_KEY' : null,
      webhookSecrets.length === 0 ? 'JINKO_STRIPE_WEBHOOK_SECRET / STRIPE_WEBHOOK_SECRET' : null,
    ]
      .filter(Boolean)
      .join(' + ');
    console.error(
      `[stripe] webhook NOT configured — ${missing} unset. ` +
        'Deposits will be captured but orders will never be finalized.'
    );
    return NextResponse.json(
      { error: `webhook not configured: ${missing} unset` },
      { status: 503 }
    );
  }

  const sig = req.headers.get('stripe-signature') || '';
  const raw = await req.text(); // raw body required for signature check

  let event: Stripe.Event | null = null;
  let lastErr = 'bad signature';
  for (const sec of webhookSecrets) {
    try {
      event = stripe.webhooks.constructEvent(raw, sig, sec);
      break;
    } catch (err) {
      lastErr = err instanceof Error ? err.message : 'bad signature';
    }
  }
  if (!event) {
    console.error('[stripe] webhook signature failed:', lastErr);
    return NextResponse.json({ error: `signature: ${lastErr}` }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.payment_status === 'paid') {
      const orderId = session.metadata?.orderId;
      if (orderId) {
        try {
          await finalize(orderId);
        } catch (err) {
          // We could NOT record the order (e.g. a KV outage). Ask Stripe to
          // retry by returning 500. This is safe: finalize persists the
          // order before any side effect, so a redelivery that finds it
          // already saved just acks — no double stock deduction or email.
          console.error('[stripe] finalize failed, requesting retry for', orderId, err);
          return NextResponse.json({ error: 'finalize failed, will retry' }, { status: 500 });
        }
      }
    }
  }

  return NextResponse.json({ received: true });
}

async function finalize(orderId: string): Promise<void> {
  if (await getOrder(orderId)) return; // already processed (idempotent)
  const pending = await getPending(orderId);
  if (!pending) return; // expired or unknown — nothing we can do, so ack

  const order: Order = {
    id: orderId,
    createdAt: Date.now(),
    status: 'deposit_paid',
    currency: pending.currency,
    items: pending.items,
    subtotal: pending.subtotal,
    tax: pending.tax,
    total: pending.total,
    deposit: pending.deposit,
    contact: pending.contact,
    shipping: pending.shipping,
  };

  // 1) Record the order FIRST, before any side effect. This is the
  //    idempotency marker: if persistence fails we throw, the webhook
  //    returns 500, and Stripe redelivers — at which point getOrder()
  //    above short-circuits, so stock is never deducted twice.
  const saved = await saveOrder(order);
  if (!saved) {
    throw new Error('order persist failed (KV unavailable?) — will retry');
  }

  // 2) Stock + email are best-effort. The deposit is already captured and
  //    the order is on record, so a shortage or a flaky email must NOT
  //    bounce the webhook into a retry loop (the retry would just no-op).
  try {
    const counts: Record<string, number> = {};
    for (const it of pending.items) {
      if (it.fabric) counts[it.fabric] = (counts[it.fabric] || 0) + 1;
    }
    const lines: OrderLine[] = Object.entries(counts).map(([fabricId, jackets]) => ({
      fabricId,
      jackets,
    }));
    const ded = await deductForOrder(lines);
    if (!ded.ok) {
      // Deposit captured + order recorded — flag the shortage for the
      // atelier to resolve manually rather than failing the webhook.
      console.error('[stripe] stock short after payment for', orderId, ded.error);
    }
  } catch (err) {
    console.error('[stripe] stock deduction errored for', orderId, err);
  }

  await sendOrderEmails(order, pending.lang); // never throws
  await delPending(orderId); // never throws
}
