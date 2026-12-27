/* =============================================================
   /api/inventory/seed-catalog
   One-shot: creates a stock record per catalog fabric (12 m each)
   so the atelier doesn't start with everything sold out. Idempotent:
   if a fabric already has a linked item, it is skipped.
   ============================================================= */
import { NextResponse } from 'next/server';
import { createItem, listItems } from '@/lib/inventory';
import { FABRICS } from '@/lib/catalog';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const DEFAULT_QTY = 12;

export async function POST() {
  const existing = await listItems();
  const linked = new Set(existing.map((i) => i.linkedFabricId).filter(Boolean) as string[]);
  const created: string[] = [];
  for (const f of FABRICS) {
    if (linked.has(f.id)) continue;
    await createItem({
      name: `${f.name.en} · bolt`,
      quantity: DEFAULT_QTY,
      notes: `${f.mill} · ${f.weight} g/m² · seeded from catalog`,
      photo: `/assets/${f.image}`,
      linkedFabricId: f.id,
    });
    created.push(f.id);
  }
  return NextResponse.json({ ok: true, created });
}
