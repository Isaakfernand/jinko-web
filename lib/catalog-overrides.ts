/* =============================================================
   JINKO · Catalog overrides (server-side only)

   Admin-editable fabric photo + price-adjustment overrides, layered on
   top of the static catalog defaults in lib/catalog.ts. Stored in KV as
   hash `jinko:fabric-overrides`, field = fabric id → FabricOverride.

   Reads degrade to {} when KV isn't configured, so the public site
   always falls back to the code defaults.
   ============================================================= */

import { kv } from '@vercel/kv';
import type { FabricOverride, FabricOverrides } from './catalog';

const KEY = 'jinko:fabric-overrides';

function kvReady(): boolean {
  return Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
}

export async function getFabricOverrides(): Promise<FabricOverrides> {
  if (!kvReady()) return {};
  const map = await kv.hgetall<FabricOverrides>(KEY);
  return map || {};
}

/** Merge the given fields into a fabric's override (undefined fields are ignored). */
export async function setFabricOverride(id: string, patch: FabricOverride): Promise<FabricOverride> {
  if (!kvReady()) {
    throw new Error('Catalog store not configured. Connect a Vercel KV store.');
  }
  const current = (await kv.hget<FabricOverride>(KEY, id)) || {};
  const next: FabricOverride = { ...current };
  if (patch.photo !== undefined) next.photo = patch.photo;
  if (patch.deltaHKD !== undefined) next.deltaHKD = patch.deltaHKD;
  if (patch.deltaUSD !== undefined) next.deltaUSD = patch.deltaUSD;
  await kv.hset(KEY, { [id]: next });
  return next;
}
