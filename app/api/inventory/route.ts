import { NextResponse } from 'next/server';
import { createItem, listItems, savePhoto } from '@/lib/inventory';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const items = await listItems();
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const contentType = req.headers.get('content-type') || '';
  try {
    if (contentType.includes('multipart/form-data')) {
      const form = await req.formData();
      const name = String(form.get('name') || '').trim();
      const quantityRaw = form.get('quantity');
      const notes = String(form.get('notes') || '');
      const linkedFabricId = (form.get('linkedFabricId') as string | null) || null;
      const file = form.get('photo');
      if (!name) {
        return NextResponse.json({ error: 'name is required' }, { status: 400 });
      }
      let photoUrl = '';
      if (file && file instanceof File && file.size > 0) {
        const up = await savePhoto(file);
        if (!up.ok) {
          return NextResponse.json({ error: up.error || 'upload failed' }, { status: 400 });
        }
        photoUrl = up.url;
      }
      const item = await createItem({
        name,
        quantity: Number(quantityRaw ?? 0),
        notes,
        photo: photoUrl,
        linkedFabricId: linkedFabricId || null,
      });
      return NextResponse.json({ item }, { status: 201 });
    }
    const body = await req.json();
    if (!body?.name) {
      return NextResponse.json({ error: 'name is required' }, { status: 400 });
    }
    const item = await createItem({
      name: String(body.name),
      quantity: Number(body.quantity ?? 0),
      notes: String(body.notes ?? ''),
      photo: String(body.photo ?? ''),
      linkedFabricId: body.linkedFabricId ?? null,
    });
    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
