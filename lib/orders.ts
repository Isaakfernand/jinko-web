/* =============================================================
   JINKO · Orders (server-side only)

   Persists each placed order to Vercel KV so the atelier has a record
   — previously /api/orders only deducted stock and returned an id,
   leaving no trace of who ordered what.

   Storage: hash `jinko:orders`, field = order id → order JSON.

   Degrades like lib/inventory: if KV isn't configured, saveOrder is a
   no-op (the order still returns to the customer and an email can still
   be sent) rather than throwing.
   ============================================================= */

import { kv } from '@vercel/kv';
import { type Bilingual, type Currency } from './catalog';

export interface OrderLineItem {
  silhouette: string;
  fabric: string;
  /** Cloth name at time of order, so later edits in admin don't rewrite it. */
  fabricName?: Bilingual;
  size?: number;
  lining?: string;
  /** Finished garment measurements in cm, including the customer's changes. */
  fit?: Record<string, number>;
  /** Unit price in the order currency, at time of order. */
  price: number;
}

export interface OrderContact {
  email: string;
  name: string;
  phone: string;
}

export interface OrderShipping {
  region?: string;
  recipient: string;
  postal: string;
  city: string;
  address1: string;
  address2?: string;
  notes?: string;
}

export interface Order {
  id: string;
  createdAt: number;
  /**
   * 'reserved'     = cloth held, no payment (fallback flow).
   * 'deposit_paid' = 30% deposit captured via Stripe.
   */
  status: 'reserved' | 'deposit_paid';
  currency: Currency;
  items: OrderLineItem[];
  subtotal: number;
  tax: number;
  total: number;
  deposit: number;
  contact: OrderContact;
  shipping: OrderShipping;
  /** Customer measurements captured on the measure page (cm). Optional. */
  measurements?: {
    method: 'body' | 'jacket';
    values: Record<string, string>;
  };
}

const ORDERS_KEY = 'jinko:orders';

function kvReady(): boolean {
  return Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
}

/** Best-effort persist. Never throws — a storage hiccup must not lose the sale. */
export async function saveOrder(order: Order): Promise<boolean> {
  if (!kvReady()) return false;
  try {
    await kv.hset(ORDERS_KEY, { [order.id]: order });
    return true;
  } catch {
    return false;
  }
}

export async function listOrders(): Promise<Order[]> {
  if (!kvReady()) return [];
  const map = await kv.hgetall<Record<string, Order>>(ORDERS_KEY);
  if (!map) return [];
  return Object.values(map).sort((a, b) => b.createdAt - a.createdAt);
}

export async function getOrder(id: string): Promise<Order | null> {
  if (!kvReady()) return null;
  return (await kv.hget<Order>(ORDERS_KEY, id)) ?? null;
}

/* ---------------------------------------------------------------
   Pending orders: written before redirecting to Stripe, read back
   in the webhook once the deposit is paid, then deleted. Keyed by the
   eventual order id and given a 24h TTL so abandoned checkouts expire.
   --------------------------------------------------------------- */

export interface PendingOrder {
  currency: Currency;
  items: OrderLineItem[];
  subtotal: number;
  tax: number;
  total: number;
  deposit: number;
  contact: OrderContact;
  shipping: OrderShipping;
  lang: 'zh' | 'en';
}

const PENDING_PREFIX = 'jinko:pending:';

export async function savePending(id: string, p: PendingOrder): Promise<void> {
  if (!kvReady()) return;
  await kv.set(PENDING_PREFIX + id, p, { ex: 60 * 60 * 24 });
}

export async function getPending(id: string): Promise<PendingOrder | null> {
  if (!kvReady()) return null;
  return (await kv.get<PendingOrder>(PENDING_PREFIX + id)) ?? null;
}

export async function delPending(id: string): Promise<void> {
  if (!kvReady()) return;
  try {
    await kv.del(PENDING_PREFIX + id);
  } catch {}
}
