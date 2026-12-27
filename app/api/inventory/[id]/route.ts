import { NextResponse } from 'next/server';
import {
  deleteItem,
  getItem,
  savePhoto,
  updateItem,
} from '@/lib/inventory';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface Ctx {
  params: { id: string };
}

export async function GET(_req: Request, { params }: Ctx) {
  const item = await getItem(params.id);
  if (!item) return NextResponse.json({ error: 'not found' }, { status: 404 });
  return NextResponse.json({ item });
}

export async function PUT(req: Request, { params }: Ctx) {
  const contentType = req.headers.get('content-type') || '';
  try {
    if (contentType.includes('multipart/form-data')) {
      const form = await req.formData();
      const patch: {
        name?: string;
        quantity?: number;
        notes?: string;
        photo?: string;
        linkedFabricId?: string | null;
      } = {};
      if (form.has('name')) patch.name = String(form.get('name') || '');
      if (form.has('quantity')) patch.quantity = Number(form.get('quantity') || 0);
      if (form.has('notes')) patch.notes = String(form.get('notes') || '');
      if (form.has('linkedFabricId')) {
        const v = String(form.get('linkedFabricId') || '');
        patch.linkedFabricId = v || null;
      }
      const file = form.get('photo');
      if (file && file instanceof File && file.size > 0) {
        const up = await savePhoto(file);
        if (!up.ok) {
          return NextResponse.json({ error: up.error || 'upload failed' }, { status: 400 });
        }
        patch.photo = up.url;
      } else if (form.get('clearPhoto') === '1') {
        patch.photo = '';
      }
      const item = await updateItem(params.id, patch);
      if (!item) return NextResponse.json({ error: 'not found' }, { status: 404 });
      return NextResponse.json({ item });
    }
    const body = await req.json();
    const item = await updateItem(params.id, body);
    if (!item) return NextResponse.json({ error: 'not found' }, { status: 404 });
    return NextResponse.json({ item });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const result = await deleteItem(params.id);
  if (!result.removed) return NextResponse.json({ error: 'not found' }, { status: 404 });
  return NextResponse.json({ ok: true });
}
