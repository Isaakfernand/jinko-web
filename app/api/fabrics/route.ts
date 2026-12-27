/* =============================================================
   /api/fabrics — admin CRUD for independent fabric records.
   Gated by Basic Auth in middleware (isProtected covers /api/fabrics).

   GET    → { fabrics }                      — all fabric records
   POST   → multipart/form-data or JSON      — create (no id) or update (id)
   DELETE → JSON { id }                      — remove a fabric
   ============================================================= */
import { NextResponse } from 'next/server';
import { savePhoto, savePhotoFromBase64 } from '@/lib/inventory';
import {
  createFabric,
  deleteFabric,
  getFabric,
  getFabrics,
  updateFabric,
  type FabricInput,
} from '@/lib/fabrics';
import type { Bilingual } from '@/lib/catalog';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const fabrics = await getFabrics();
  return NextResponse.json({ fabrics });
}

function num(v: unknown): number | undefined {
  if (v === undefined || v === null || v === '') return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? Math.round(n) : undefined;
}

function bi(zh: unknown, en: unknown): Bilingual | undefined {
  if (zh === undefined && en === undefined) return undefined;
  return { zh: String(zh ?? ''), en: String(en ?? '') };
}

export async function POST(req: Request) {
  const contentType = req.headers.get('content-type') || '';
  try {
    const f: Record<string, unknown> = {};
    let id = '';
    let photoUrl: string | undefined;

    if (contentType.includes('multipart/form-data')) {
      const form = await req.formData();
      id = String(form.get('id') || '');
      for (const k of [
        'nameZh', 'nameEn', 'mill', 'weight', 'no',
        'compositionZh', 'compositionEn', 'seasonZh', 'seasonEn',
        'originZh', 'originEn', 'deltaHKD', 'deltaUSD', 'stock',
      ]) {
        if (form.has(k)) f[k] = form.get(k);
      }
      const file = form.get('photo');
      if (file && file instanceof File && file.size > 0) {
        const up = await savePhoto(file);
        if (!up.ok) return NextResponse.json({ error: up.error || 'upload failed' }, { status: 400 });
        photoUrl = up.url;
      }
    } else {
      const body = await req.json();
      id = String(body.id || '');
      Object.assign(f, body);
      if (typeof body.image === 'string') photoUrl = body.image;
      // Photo as base64 JSON (the admin uses this — multipart file uploads
      // crash request.formData() on some Node/Next/Windows setups).
      if (typeof body.photoData === 'string' && body.photoData) {
        const up = await savePhotoFromBase64(body.photoData, String(body.photoType || ''));
        if (!up.ok) return NextResponse.json({ error: up.error || 'upload failed' }, { status: 400 });
        photoUrl = up.url;
      }
    }

    const input: FabricInput = {
      name: bi(f.nameZh, f.nameEn),
      mill: f.mill !== undefined ? String(f.mill) : undefined,
      weight: num(f.weight),
      no: f.no !== undefined ? String(f.no) : undefined,
      composition: bi(f.compositionZh, f.compositionEn),
      season: bi(f.seasonZh, f.seasonEn),
      origin: bi(f.originZh, f.originEn),
      deltaHKD: num(f.deltaHKD),
      deltaUSD: num(f.deltaUSD),
      stock: num(f.stock),
      image: photoUrl,
    };

    if (id && (await getFabric(id))) {
      const rec = await updateFabric(id, input);
      return NextResponse.json({ fabric: rec });
    }
    if (!input.name || (!input.name.en && !input.name.zh)) {
      return NextResponse.json({ error: 'a fabric name is required' }, { status: 400 });
    }
    const rec = await createFabric(input);
    return NextResponse.json({ fabric: rec }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const body = await req.json();
    const id = String(body.id || '');
    if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
    const ok = await deleteFabric(id);
    return NextResponse.json({ ok });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
