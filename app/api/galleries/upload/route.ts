/* /api/galleries/upload — upload a photo to the gallery library (admin only).
   Accepts JSON { photoData: base64, photoType: mime }, stores it via the
   shared upload pipeline, indexes the URL, and returns it. */
import { NextResponse } from 'next/server';
import { savePhotoFromBase64 } from '@/lib/inventory';
import { addGalleryUpload } from '@/lib/galleries';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = typeof body.photoData === 'string' ? body.photoData : '';
    const type = typeof body.photoType === 'string' ? body.photoType : '';
    if (!data) return NextResponse.json({ error: 'no file' }, { status: 400 });

    const up = await savePhotoFromBase64(data, type);
    if (!up.ok) return NextResponse.json({ error: up.error || 'upload failed' }, { status: 400 });

    const uploads = await addGalleryUpload(up.url);
    return NextResponse.json({ url: up.url, uploads });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
