/* /api/galleries — read/write per-silhouette photo galleries (admin only) */
import { NextResponse } from 'next/server';
import { getGalleries, setGalleries, type Galleries } from '@/lib/galleries';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const galleries = await getGalleries();
  return NextResponse.json({ galleries });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Galleries;
    const galleries = await setGalleries(body);
    return NextResponse.json({ galleries });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
