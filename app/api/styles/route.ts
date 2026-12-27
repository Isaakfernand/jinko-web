/* /api/styles — read/write design token overrides (admin only) */
import { NextResponse } from 'next/server';
import { getDesignTokens, setDesignTokens } from '@/lib/design-tokens';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const tokens = await getDesignTokens();
  return NextResponse.json({ tokens });
}

export async function POST(req: Request) {
  try {
    const patch = await req.json();
    const tokens = await setDesignTokens(patch);
    return NextResponse.json({ tokens });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
