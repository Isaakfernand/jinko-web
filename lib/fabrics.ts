/* =============================================================
   JINKO · Fabrics (server-side only)

   Each fabric is an INDEPENDENT record — name, mill, weight, cloth,
   season, photo, price adjustment, and its own stock. No "linked
   inventory" indirection. Stored in KV hash `jinko:fabrics`.

   Source of truth:
     · If KV holds records → those are the fabrics.
     · If KV is empty / not configured → the built-in defaults below are
       returned in-memory (so the site works before setup). The first
       admin write seeds the defaults into KV, then KV wins.

   Orders deduct from a fabric's own `stock`.
   ============================================================= */

import { kv } from '@vercel/kv';
import crypto from 'node:crypto';
import { FABRICS as CODE_FABRICS, assetPath, type Bilingual, type Currency } from './catalog';

export interface FabricRecord {
  id: string;
  no: string;
  /** Full image URL: /assets/<file> for defaults, /api/uploads/<name> for uploads. */
  image: string;
  name: Bilingual;
  mill: string;
  origin: Bilingual;
  weight: number;
  composition: Bilingual;
  season: Bilingual;
  delta: { HKD: number; USD: number };
  tag: Bilingual;
  /** Metres of cloth available. 0 = hidden from the customer site. */
  stock: number;
  createdAt: number;
  updatedAt: number;
}

export interface FabricInput {
  name?: Bilingual;
  mill?: string;
  origin?: Bilingual;
  weight?: number;
  composition?: Bilingual;
  season?: Bilingual;
  image?: string;
  deltaHKD?: number;
  deltaUSD?: number;
  stock?: number;
  no?: string;
}

const KEY = 'jinko:fabrics';
const EMPTY_BI: Bilingual = { zh: '', en: '' };

function kvReady(): boolean {
  return Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
}

/** Built-in starter fabrics (only Navy Windowpane is stocked by default). */
function defaults(): FabricRecord[] {
  const now = Date.now();
  return CODE_FABRICS.map((f) => ({
    id: f.id,
    no: f.no,
    image: assetPath(f.image),
    name: f.name,
    mill: f.mill,
    origin: f.origin,
    weight: f.weight,
    composition: f.composition,
    season: f.season,
    delta: { HKD: f.delta.HKD, USD: f.delta.USD },
    tag: f.tag,
    stock: 12,
    createdAt: now,
    updatedAt: now,
  }));
}

function sortFabrics(list: FabricRecord[]): FabricRecord[] {
  return [...list].sort((a, b) => (a.no || '').localeCompare(b.no || '') || a.createdAt - b.createdAt);
}

/** All fabrics (KV if present, else in-memory defaults). */
export async function getFabrics(): Promise<FabricRecord[]> {
  if (!kvReady()) return sortFabrics(defaults());
  const map = await kv.hgetall<Record<string, FabricRecord>>(KEY);
  if (!map || Object.keys(map).length === 0) return sortFabrics(defaults());
  return sortFabrics(Object.values(map));
}

export async function getFabric(id: string): Promise<FabricRecord | null> {
  const all = await getFabrics();
  return all.find((f) => f.id === id) ?? null;
}

/** fabricId → metres available. */
export async function getStockMap(): Promise<Record<string, number>> {
  const all = await getFabrics();
  const out: Record<string, number> = {};
  for (const f of all) out[f.id] = f.stock;
  return out;
}

function requireKv(): void {
  if (!kvReady()) {
    throw new Error('Fabric store not configured. Connect a Vercel KV store (KV_REST_API_URL / KV_REST_API_TOKEN).');
  }
}

/** Write the built-in defaults into KV once, so edits/creates have a base. */
async function ensureSeeded(): Promise<void> {
  const existing = await kv.hgetall<Record<string, FabricRecord>>(KEY);
  if (existing && Object.keys(existing).length > 0) return;
  const seed: Record<string, FabricRecord> = {};
  for (const f of defaults()) seed[f.id] = f;
  await kv.hset(KEY, seed);
}

function slugId(name: Bilingual): string {
  const base = (name.en || name.zh || 'fabric')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 32);
  return (base || 'fabric') + '-' + crypto.randomBytes(2).toString('hex');
}

export async function createFabric(input: FabricInput): Promise<FabricRecord> {
  requireKv();
  await ensureSeeded();
  const now = Date.now();
  const nm = input.name || { zh: '', en: '' };
  const rec: FabricRecord = {
    id: slugId(nm),
    no: input.no || '',
    image: input.image || '',
    name: { zh: nm.zh || '', en: nm.en || '' },
    mill: input.mill || '',
    origin: input.origin || EMPTY_BI,
    weight: input.weight ?? 0,
    composition: input.composition || EMPTY_BI,
    season: input.season || EMPTY_BI,
    delta: { HKD: input.deltaHKD ?? 0, USD: input.deltaUSD ?? 0 },
    tag: EMPTY_BI,
    stock: Math.max(0, Math.floor(input.stock ?? 0)),
    createdAt: now,
    updatedAt: now,
  };
  await kv.hset(KEY, { [rec.id]: rec });
  return rec;
}

export async function updateFabric(id: string, patch: FabricInput): Promise<FabricRecord | null> {
  requireKv();
  await ensureSeeded();
  const cur = await kv.hget<FabricRecord>(KEY, id);
  if (!cur) return null;
  const next: FabricRecord = {
    ...cur,
    no: patch.no !== undefined ? patch.no : cur.no,
    image: patch.image !== undefined ? patch.image : cur.image,
    name: patch.name ? { zh: patch.name.zh ?? cur.name.zh, en: patch.name.en ?? cur.name.en } : cur.name,
    mill: patch.mill !== undefined ? patch.mill : cur.mill,
    origin: patch.origin ?? cur.origin,
    weight: patch.weight !== undefined ? patch.weight : cur.weight,
    composition: patch.composition ?? cur.composition,
    season: patch.season ?? cur.season,
    delta: {
      HKD: patch.deltaHKD !== undefined ? patch.deltaHKD : cur.delta.HKD,
      USD: patch.deltaUSD !== undefined ? patch.deltaUSD : cur.delta.USD,
    },
    stock: patch.stock !== undefined ? Math.max(0, Math.floor(patch.stock)) : cur.stock,
    updatedAt: Date.now(),
  };
  await kv.hset(KEY, { [id]: next });
  return next;
}

export async function deleteFabric(id: string): Promise<boolean> {
  requireKv();
  await ensureSeeded();
  const removed = await kv.hdel(KEY, id);
  return removed > 0;
}

export interface OrderLine {
  fabricId: string;
  jackets: number;
}
export interface DeductResult {
  ok: boolean;
  error?: string;
  deducted?: Record<string, number>;
}

/** Metres of cloth per finished jacket. */
export const METRES_PER_JACKET = 3;

/** Atomically (single-process) deduct cloth for an order from fabric stock. */
export async function deductForOrder(lines: OrderLine[]): Promise<DeductResult> {
  if (!lines.length) return { ok: true, deducted: {} };
  // Graceful degradation: without a KV store there is nothing to deduct from
  // (the storefront runs on the in-memory defaults, which are all stocked).
  // Let the order through instead of 500-ing the customer — stock simply
  // isn't tracked until a KV store is linked. Mirrors getFabrics()/saveOrder,
  // which also degrade rather than throw when KV is absent.
  if (!kvReady()) {
    console.warn('[fabrics] deductForOrder: no KV store — order allowed, stock not tracked');
    return { ok: true, deducted: {} };
  }
  await ensureSeeded();
  const map = (await kv.hgetall<Record<string, FabricRecord>>(KEY)) || {};

  const need: Record<string, number> = {};
  for (const ln of lines) {
    if (!ln.fabricId) continue;
    need[ln.fabricId] = (need[ln.fabricId] || 0) + ln.jackets * METRES_PER_JACKET;
  }
  for (const [fab, metres] of Object.entries(need)) {
    const have = map[fab]?.stock || 0;
    if (have < metres) {
      return { ok: false, error: `Insufficient stock for ${fab}: ${have} m on hand, ${metres} m needed` };
    }
  }
  const now = Date.now();
  const writes: Record<string, FabricRecord> = {};
  const deducted: Record<string, number> = {};
  for (const [fab, metres] of Object.entries(need)) {
    const rec = map[fab];
    if (!rec) continue;
    writes[fab] = { ...rec, stock: rec.stock - metres, updatedAt: now };
    deducted[fab] = metres;
  }
  if (Object.keys(writes).length) await kv.hset(KEY, writes);
  return { ok: true, deducted };
}
