/* =============================================================
   JINKO · Per-silhouette photo galleries (admin-editable, KV)
   Stored at key `jinko:galleries`. Each silhouette holds an
   ordered list of image filenames (relative to /assets via
   assetPath()). Falls back to GALLERY_DEFAULTS when KV empty.
   ============================================================= */
import { kv } from '@vercel/kv';

const KEY = 'jinko:galleries';

export type Galleries = Record<string, string[]>;

/** Every image in /public/assets usable in a jacket gallery. */
export const AVAILABLE_IMAGES: string[] = [
  'model-standing-collar-1.jpg',
  'model-standing-collar-2.jpg',
  'model-portrait-1.jpg',
  'model-portrait-2.jpg',
  'model-detail-1.jpg',
  'finished-olive.jpg',
  'craft-detail.jpg',
  'hero-atelier.jpg',
  'atelier-toile.png',
  'worn-mandarin-jacket.png',
];

/** Default gallery per silhouette id (matches legacy ALT_IMAGES). */
export const GALLERY_DEFAULTS: Galleries = {
  'standing-collar': ['model-standing-collar-1.jpg', 'model-standing-collar-2.jpg', 'finished-olive.jpg', 'craft-detail.jpg'],
  'm-65':            ['model-detail-1.jpg', 'model-portrait-2.jpg', 'hero-atelier.jpg', 'craft-detail.jpg'],
  'bomber':          ['worn-mandarin-jacket.png', 'model-standing-collar-2.jpg', 'craft-detail.jpg', 'hero-atelier.jpg'],
};

function kvReady(): boolean {
  return Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
}

export async function getGalleries(): Promise<Galleries> {
  if (!kvReady()) return GALLERY_DEFAULTS;
  try {
    const stored = await kv.get<Galleries>(KEY);
    if (!stored) return GALLERY_DEFAULTS;
    // Merge: ensure every known silhouette has a non-empty list.
    const merged: Galleries = { ...GALLERY_DEFAULTS, ...stored };
    for (const id of Object.keys(GALLERY_DEFAULTS)) {
      if (!merged[id] || merged[id].length === 0) merged[id] = GALLERY_DEFAULTS[id];
    }
    return merged;
  } catch {
    return GALLERY_DEFAULTS;
  }
}

export async function setGalleries(next: Galleries): Promise<Galleries> {
  const clean: Galleries = {};
  for (const [id, list] of Object.entries(next)) {
    clean[id] = (list || []).filter((x) => typeof x === 'string' && x.length > 0);
  }
  await kv.set(KEY, clean);
  return getGalleries();
}

/* ---------- Uploaded photos (added via the gallery admin) ---------- */
const UPLOADS_KEY = 'jinko:gallery-uploads';

/** URLs of admin-uploaded photos, newest first. Usable in any gallery. */
export async function getGalleryUploads(): Promise<string[]> {
  if (!kvReady()) return [];
  try {
    const list = await kv.get<string[]>(UPLOADS_KEY);
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

/** Record a newly-uploaded photo URL in the library index. */
export async function addGalleryUpload(url: string): Promise<string[]> {
  const current = await getGalleryUploads();
  if (current.includes(url)) return current;
  const next = [url, ...current];
  await kv.set(UPLOADS_KEY, next);
  return next;
}

/** Remove a photo URL from the library index (does not delete the blob). */
export async function removeGalleryUpload(url: string): Promise<string[]> {
  const current = await getGalleryUploads();
  const next = current.filter((u) => u !== url);
  await kv.set(UPLOADS_KEY, next);
  return next;
}
