/* =============================================================
   JINKO · Inventory (server-side only)

   Storage → Vercel KV (Upstash Redis).
     · Items   → hash  `jinko:inventory`         (field = id → item)
     · Photos  → string `jinko:upload:<filename>` ({ type, data })

   Photos are served back through /api/uploads/[name], which reads
   the same KV keys.

   SERVER-ONLY — do not import from a client component.

   Configuration: needs KV_REST_API_URL + KV_REST_API_TOKEN in the
   environment (Vercel injects these when a KV store is linked to the
   project). When they are absent — e.g. a local build with no store,
   or a fresh deploy before the store is connected — READS degrade to
   empty so `next build` and the public pages never crash, and WRITES
   throw a clear "store not configured" error.
   ============================================================= */

import { kv } from '@vercel/kv';
import crypto from 'node:crypto';
import { fabById } from './catalog';

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  notes: string;
  photo: string;
  /**
   * If set, this item is stock of a catalog fabric (lib/catalog.ts).
   * Multiple items can link to the same fabric — quantities sum.
   */
  linkedFabricId?: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface NewItemInput {
  name: string;
  quantity: number;
  notes?: string;
  photo?: string;
  linkedFabricId?: string | null;
}

/** Redis hash holding every inventory item, keyed by item id. */
const ITEMS_KEY = 'jinko:inventory';
/** Prefix for stored photo blobs: `jinko:upload:<filename>`. */
const UPLOAD_PREFIX = 'jinko:upload:';

/** Metres of cloth consumed per finished jacket. Tune if needed. */
export const METRES_PER_JACKET = 3;

/** True when a Vercel KV store is wired up in the environment. */
function kvReady(): boolean {
  return Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
}

function requireKv(): void {
  if (!kvReady()) {
    throw new Error(
      'Inventory store not configured. Link a Vercel KV store to this ' +
        'project (KV_REST_API_URL / KV_REST_API_TOKEN). See README.'
    );
  }
}

async function readAll(): Promise<InventoryItem[]> {
  // Reads degrade gracefully so build / public pages never crash when
  // the store isn't connected yet.
  if (!kvReady()) return [];
  const map = await kv.hgetall<Record<string, InventoryItem>>(ITEMS_KEY);
  if (!map) return [];
  return Object.values(map);
}

export async function listItems(): Promise<InventoryItem[]> {
  const items = await readAll();
  return [...items].sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function getItem(id: string): Promise<InventoryItem | null> {
  if (!kvReady()) return null;
  const item = await kv.hget<InventoryItem>(ITEMS_KEY, id);
  return item ?? null;
}

export async function createItem(input: NewItemInput): Promise<InventoryItem> {
  requireKv();
  const now = Date.now();
  const item: InventoryItem = {
    id: 'i_' + crypto.randomBytes(6).toString('hex'),
    name: input.name.trim(),
    quantity: Number.isFinite(input.quantity) ? Math.max(0, Math.floor(input.quantity)) : 0,
    notes: (input.notes || '').trim(),
    photo: input.photo || '',
    linkedFabricId: input.linkedFabricId || null,
    createdAt: now,
    updatedAt: now,
  };
  await kv.hset(ITEMS_KEY, { [item.id]: item });
  return item;
}

export async function updateItem(id: string, patch: Partial<NewItemInput>): Promise<InventoryItem | null> {
  requireKv();
  const cur = await kv.hget<InventoryItem>(ITEMS_KEY, id);
  if (!cur) return null;
  const next: InventoryItem = {
    ...cur,
    name: patch.name !== undefined ? patch.name.trim() : cur.name,
    quantity:
      patch.quantity !== undefined && Number.isFinite(patch.quantity)
        ? Math.max(0, Math.floor(patch.quantity))
        : cur.quantity,
    notes: patch.notes !== undefined ? patch.notes.trim() : cur.notes,
    photo: patch.photo !== undefined ? patch.photo : cur.photo,
    linkedFabricId:
      patch.linkedFabricId !== undefined ? patch.linkedFabricId : cur.linkedFabricId ?? null,
    updatedAt: Date.now(),
  };
  await kv.hset(ITEMS_KEY, { [id]: next });
  return next;
}

export async function deleteItem(id: string): Promise<{ removed: boolean; photo: string }> {
  requireKv();
  const removed = await kv.hget<InventoryItem>(ITEMS_KEY, id);
  if (!removed) return { removed: false, photo: '' };
  await kv.hdel(ITEMS_KEY, id);
  if (removed.photo && removed.photo.startsWith('/api/uploads/')) {
    // Only drop the blob if no other item still references it.
    const others = await readAll();
    const stillUsed = others.some((i) => i.photo === removed.photo);
    if (!stillUsed) {
      const filename = removed.photo.replace('/api/uploads/', '');
      try {
        await kv.del(UPLOAD_PREFIX + filename);
      } catch {}
    }
  }
  return { removed: true, photo: removed.photo };
}

/**
 * Sets a fabric's TOTAL available stock (metres) directly. Carries the
 * amount on a single linked inventory item and zeroes any other bolts
 * linked to that fabric, so getStock()[fabricId] === metres afterwards.
 * Lets the Fabrics admin manage stock alongside photo + price, while
 * orders still deduct from the same inventory records.
 */
export async function setFabricStock(fabricId: string, metres: number): Promise<number> {
  requireKv();
  const qty = Number.isFinite(metres) ? Math.max(0, Math.floor(metres)) : 0;
  const items = await readAll();
  const linked = items.filter((i) => i.linkedFabricId === fabricId);
  if (linked.length === 0) {
    const fab = fabById(fabricId);
    await createItem({
      name: fab ? `${fab.name.en} · stock` : `${fabricId} · stock`,
      quantity: qty,
      notes: 'stock set from Fabrics admin',
      linkedFabricId: fabricId,
    });
    return qty;
  }
  const now = Date.now();
  const writes: Record<string, InventoryItem> = {};
  linked.forEach((it, idx) => {
    const target = idx === 0 ? qty : 0;
    if (it.quantity !== target) writes[it.id] = { ...it, quantity: target, updatedAt: now };
  });
  if (Object.keys(writes).length) await kv.hset(ITEMS_KEY, writes);
  return qty;
}

/**
 * Returns fabric id → total metres summed across all linked items.
 */
export async function getStock(): Promise<Record<string, number>> {
  const items = await readAll();
  const map: Record<string, number> = {};
  for (const it of items) {
    if (it.linkedFabricId) {
      map[it.linkedFabricId] = (map[it.linkedFabricId] || 0) + (it.quantity || 0);
    }
  }
  return map;
}

export interface OrderLine {
  /** Catalog fabric id, e.g. 'indigo-twill'. */
  fabricId: string;
  /** Number of jackets being ordered with this fabric. */
  jackets: number;
}

export interface DeductResult {
  ok: boolean;
  error?: string;
  /** When ok: fabricId → metres deducted */
  deducted?: Record<string, number>;
}

/**
 * Atomically deduct cloth from inventory for an order. Reads the
 * current state, validates that every fabric has enough stock, then
 * deducts greedily from the highest-quantity bolts first.
 *
 * Returns { ok: false, error } if any fabric is short — NO writes
 * happen in the failure case, so the inventory stays consistent.
 *
 * NOTE: This is a read-modify-write, NOT a Redis transaction. Two
 * simultaneous orders touching the same fabric could both pass the
 * pre-flight check and oversell. Fine for atelier-scale volume; if
 * that changes, move to a WATCH/MULTI optimistic-lock or a Lua script.
 */
export async function deductForOrder(lines: OrderLine[]): Promise<DeductResult> {
  if (!lines.length) return { ok: true, deducted: {} };
  requireKv();

  const items = await readAll();
  const need: Record<string, number> = {};
  for (const ln of lines) {
    if (!ln.fabricId) continue;
    need[ln.fabricId] = (need[ln.fabricId] || 0) + (ln.jackets * METRES_PER_JACKET);
  }

  // Pre-flight validation: every fabric must have enough metres
  for (const [fab, metres] of Object.entries(need)) {
    const avail = items
      .filter((i) => i.linkedFabricId === fab)
      .reduce((s, i) => s + (i.quantity || 0), 0);
    if (avail < metres) {
      return {
        ok: false,
        error: `Insufficient stock for ${fab}: ${avail} m on hand, ${metres} m needed`,
      };
    }
  }

  // Deduct greedily from largest bolt first
  const now = Date.now();
  const deducted: Record<string, number> = {};
  const touched: Record<string, InventoryItem> = {};
  for (const [fab, metresNeeded] of Object.entries(need)) {
    let remaining = metresNeeded;
    const bolts = items
      .filter((i) => i.linkedFabricId === fab)
      .sort((a, b) => b.quantity - a.quantity);
    for (const bolt of bolts) {
      if (remaining <= 0) break;
      const take = Math.min(bolt.quantity, remaining);
      bolt.quantity -= take;
      bolt.updatedAt = now;
      touched[bolt.id] = bolt;
      remaining -= take;
    }
    deducted[fab] = metresNeeded;
  }

  if (Object.keys(touched).length) {
    await kv.hset(ITEMS_KEY, touched);
  }
  return { ok: true, deducted };
}

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']);
/**
 * Photos live in KV as base64. Keep this conservative: Redis is not a
 * blob store, and large values inflate ~33% as base64 and count against
 * KV bandwidth on every cache miss. 4 MB is plenty for a fabric swatch.
 * If you need bigger originals, move photos to Vercel Blob (swap only
 * savePhoto + the /api/uploads route).
 */
const MAX_BYTES = 4 * 1024 * 1024;

export interface UploadResult {
  ok: boolean;
  url: string;
  error?: string;
}

/** A stored photo blob in KV. */
export interface StoredUpload {
  type: string;
  /** base64-encoded image bytes */
  data: string;
}

export async function savePhoto(file: File): Promise<UploadResult> {
  if (!file || file.size === 0) return { ok: false, url: '', error: 'no file' };
  if (file.size > MAX_BYTES) return { ok: false, url: '', error: 'file too large (max 4 MB)' };
  if (!ALLOWED_MIME.has(file.type)) return { ok: false, url: '', error: `unsupported file type: ${file.type}` };
  if (!kvReady()) return { ok: false, url: '', error: 'storage not configured' };
  const ext = extFromMime(file.type) || extFromName(file.name) || 'bin';
  const filename = Date.now().toString(36) + '-' + crypto.randomBytes(4).toString('hex') + '.' + ext;
  const buf = Buffer.from(await file.arrayBuffer());
  const blob: StoredUpload = { type: file.type, data: buf.toString('base64') };
  await kv.set(UPLOAD_PREFIX + filename, blob);
  return { ok: true, url: `/api/uploads/${filename}` };
}

/**
 * Store a photo provided as a base64 string + MIME type. Used by the
 * fabrics admin, which sends photos as JSON base64 — `request.formData()`
 * with a file crashes the connection on some Node/Next/Windows setups.
 */
export async function savePhotoFromBase64(dataB64: string, type: string): Promise<UploadResult> {
  if (!dataB64) return { ok: false, url: '', error: 'no file' };
  if (!ALLOWED_MIME.has(type)) return { ok: false, url: '', error: `unsupported file type: ${type}` };
  const bytes = Buffer.from(dataB64, 'base64');
  if (bytes.length === 0) return { ok: false, url: '', error: 'no file' };
  if (bytes.length > MAX_BYTES) return { ok: false, url: '', error: 'file too large (max 4 MB)' };
  if (!kvReady()) return { ok: false, url: '', error: 'storage not configured' };
  const ext = extFromMime(type) || 'bin';
  const filename = Date.now().toString(36) + '-' + crypto.randomBytes(4).toString('hex') + '.' + ext;
  const blob: StoredUpload = { type, data: dataB64 };
  await kv.set(UPLOAD_PREFIX + filename, blob);
  return { ok: true, url: `/api/uploads/${filename}` };
}

/** Fetch a stored photo blob for the uploads route. */
export async function getPhoto(filename: string): Promise<StoredUpload | null> {
  if (!kvReady()) return null;
  const blob = await kv.get<StoredUpload>(UPLOAD_PREFIX + filename);
  if (!blob || typeof blob.data !== 'string') return null;
  return blob;
}

function extFromMime(mime: string): string | null {
  if (mime === 'image/jpeg') return 'jpg';
  if (mime === 'image/png') return 'png';
  if (mime === 'image/webp') return 'webp';
  if (mime === 'image/gif') return 'gif';
  if (mime === 'image/avif') return 'avif';
  return null;
}

function extFromName(name: string): string | null {
  const m = /\.([a-z0-9]+)$/i.exec(name);
  return m ? m[1].toLowerCase() : null;
}
