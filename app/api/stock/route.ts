/* =============================================================
   /api/stock — returns fabricId → metres available.
   Used by client components (configurator, product detail) that
   need stock state but aren't directly server-rendered.
   ============================================================= */
import { NextResponse } from 'next/server';
import { getStock } from '@/lib/inventory';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const stock = await getStock();
  return NextResponse.json({ stock });
}
