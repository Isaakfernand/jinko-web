/* =============================================================
   JINKO · Stripe client (server-side only)

   Lazily constructs a Stripe instance from STRIPE_SECRET_KEY. Returns
   null when the key is absent so the rest of the app can fall back to
   the no-payment "reserve" flow instead of crashing.
   ============================================================= */

import Stripe from 'stripe';

let client: Stripe | null = null;

export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  if (!client) client = new Stripe(key);
  return client;
}

export function stripeEnabled(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

/* -------------------------------------------------------------------------
   JINKO storefront lives on its OWN Stripe account (separate merchant name,
   billing, and payouts from the game). Its keys are JINKO_-prefixed. Falls
   back to the shared STRIPE_* keys so the store keeps working until the
   dedicated JINKO keys are set in the environment.
   ------------------------------------------------------------------------- */
export const JINKO_STRIPE_SECRET =
  process.env.JINKO_STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY;
export const JINKO_WEBHOOK_SECRET =
  process.env.JINKO_STRIPE_WEBHOOK_SECRET || process.env.STRIPE_WEBHOOK_SECRET;

let jinkoClient: Stripe | null = null;

/** Stripe client for the JINKO storefront account (checkout sessions). */
export function getJinkoStripe(): Stripe | null {
  const key = JINKO_STRIPE_SECRET;
  if (!key) return null;
  if (!jinkoClient) jinkoClient = new Stripe(key);
  return jinkoClient;
}
