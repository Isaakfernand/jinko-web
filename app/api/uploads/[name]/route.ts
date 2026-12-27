/* =============================================================
   /api/uploads/[name]

   Serves uploaded photos that live in Vercel KV (see lib/inventory
   `savePhoto`). Photos are stored as base64 under `jinko:upload:<name>`;
   here we decode and stream the bytes back with the right content-type.

   Why a route instead of /public: uploads happen at runtime, but
   Next.js' /public folder is fixed at build time — and on Vercel the
   filesystem is read-only anyway. KV is the source of truth.

   Path safety: only `<id>.<ext>` basenames are accepted.
   ============================================================= */

import { NextResponse } from 'next/server';
import { getPhoto } from '@/lib/inventory';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  avif: 'image/avif',
};

export async function GET(
  _req: Request,
  { params }: { params: { name: string } }
) {
  const raw = params.name || '';
  // Strict: no slashes, no .., must look like <id>.<ext>
  if (!/^[a-zA-Z0-9_-]+\.[a-zA-Z0-9]+$/.test(raw)) {
    return NextResponse.json({ error: 'bad filename' }, { status: 400 });
  }
  try {
    const blob = await getPhoto(raw);
    if (!blob) return NextResponse.json({ error: 'not found' }, { status: 404 });
    const ext = raw.split('.').pop()?.toLowerCase() || '';
    const type = blob.type || MIME[ext] || 'application/octet-stream';
    const bytes = Buffer.from(blob.data, 'base64');
    return new NextResponse(new Uint8Array(bytes), {
      status: 200,
      headers: {
        'content-type': type,
        // Aggressive cache — filenames are content-addressed (timestamp + random),
        // so the CDN serves repeat hits and KV is only touched on a cache miss.
        'cache-control': 'public, max-age=31536000, immutable',
      },
    });
  } catch {
    return NextResponse.json({ error: 'not found' }, { status: 404 });
  }
}
