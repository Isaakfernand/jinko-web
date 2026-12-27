'use client';
/* =============================================================
   JINKO · Gallery Admin
   Upload photos, drag to reorder each jacket's gallery, add from
   the library, remove. Saves to /api/galleries (KV-backed).
   ============================================================= */
import { useState } from 'react';
import type { Galleries } from '@/lib/galleries';
import { galleryImageSrc } from '@/lib/catalog';

const SIL_LABELS: Record<string, string> = {
  'standing-collar': 'Standing Collar · 立領',
  'm-65': 'M-65 · 野戰外套',
  'bomber': 'Bomber · 飛行外套',
};

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => {
      const result = String(r.result || '');
      const comma = result.indexOf(',');
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    r.onerror = () => reject(new Error('read failed'));
    r.readAsDataURL(file);
  });
}

export function GalleriesAdmin({
  initial,
  available: initialAvailable,
}: {
  initial: Galleries;
  available: string[];
}) {
  const [g, setG] = useState<Galleries>(initial);
  const [available, setAvailable] = useState<string[]>(initialAvailable);
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [drag, setDrag] = useState<{ sil: string; idx: number } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState<string | null>(null);

  const silIds = Object.keys(SIL_LABELS)
    .filter((id) => id in g)
    .concat(Object.keys(g).filter((id) => !(id in SIL_LABELS)));

  function move(sil: string, from: number, to: number) {
    setG((prev) => {
      const list = [...(prev[sil] || [])];
      if (to < 0 || to >= list.length) return prev;
      const [item] = list.splice(from, 1);
      list.splice(to, 0, item);
      return { ...prev, [sil]: list };
    });
  }
  function remove(sil: string, idx: number) {
    setG((prev) => {
      const list = [...(prev[sil] || [])];
      list.splice(idx, 1);
      return { ...prev, [sil]: list };
    });
  }
  function add(sil: string, img: string) {
    setG((prev) => ({ ...prev, [sil]: [...(prev[sil] || []), img] }));
  }

  async function onUpload(file: File | null) {
    if (!file) return;
    setUploading(true);
    setUploadMsg(null);
    try {
      const photoData = await fileToBase64(file);
      const res = await fetch('/api/galleries/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ photoData, photoType: file.type }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.url) {
        setAvailable((prev) => [data.url, ...prev.filter((u) => u !== data.url)]);
        setUploadMsg('Uploaded ✓ — now in the library below');
      } else {
        setUploadMsg(data.error || 'Upload failed');
      }
    } catch {
      setUploadMsg('Network error');
    } finally {
      setUploading(false);
      setTimeout(() => setUploadMsg(null), 4000);
    }
  }

  async function save() {
    setStatus('saving');
    try {
      const res = await fetch('/api/galleries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(g),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data.galleries) setG(data.galleries);
      setStatus('saved');
      setTimeout(() => setStatus('idle'), 2000);
    } catch {
      setStatus('error');
    }
  }

  const btn: React.CSSProperties = {
    padding: '10px 22px', borderRadius: 4, fontSize: 12, fontWeight: 600,
    letterSpacing: '0.08em', textTransform: 'uppercase', cursor: 'pointer', border: 'none',
  };

  return (
    <main style={{ minHeight: '100vh', background: '#F4F4F4', fontFamily: 'system-ui,sans-serif', padding: '40px 48px 96px' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24 }}>
          <div>
            <div style={{ fontSize: 10, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#B0B0B0', marginBottom: 6 }}>JINKO Admin</div>
            <h1 style={{ fontSize: 28, fontWeight: 600, color: '#0A0A0A', margin: 0 }}>Photo Galleries</h1>
            <div style={{ fontSize: 13, color: '#6B6B6B', marginTop: 8, maxWidth: 560, lineHeight: 1.5 }}>
              Upload photos, then drag to reorder each jacket. The first photo is the main hero image. Click a library photo to add it; hover and click × to remove.
            </div>
          </div>
          <button onClick={save} disabled={status === 'saving'} style={{
            ...btn,
            background: status === 'saved' ? '#1A1A1A' : status === 'error' ? '#000000' : '#0A0A0A',
            color: '#fff',
          }}>
            {status === 'saving' ? 'Saving…' : status === 'saved' ? '✓ Saved' : status === 'error' ? 'Error' : 'Save changes'}
          </button>
        </div>

        {/* Upload bar */}
        <div style={{
          background: '#fff', border: '1px dashed #E0E0E0', borderRadius: 8,
          padding: '18px 24px', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap',
        }}>
          <label style={{ ...btn, background: '#1A1A1A', color: '#fff', display: 'inline-block' }}>
            {uploading ? 'Uploading…' : '＋ Upload photo'}
            <input
              type="file"
              accept="image/*"
              disabled={uploading}
              onChange={(e) => { onUpload(e.target.files?.[0] || null); e.currentTarget.value = ''; }}
              style={{ display: 'none' }}
            />
          </label>
          <span style={{ fontSize: 12, color: '#6B6B6B' }}>
            JPG / PNG / WebP · up to 4&nbsp;MB. New photos appear in every jacket&apos;s library.
          </span>
          {uploadMsg && (
            <span style={{ fontSize: 12, fontWeight: 600, color: uploadMsg.includes('✓') ? '#1A1A1A' : '#000000' }}>
              {uploadMsg}
            </span>
          )}
        </div>

        {/* Per-silhouette galleries */}
        {silIds.map((sil) => (
          <section key={sil} style={{ background: '#fff', border: '1px solid #E6E6E6', borderRadius: 8, padding: '24px 28px', marginBottom: 24 }}>
            <div style={{ fontSize: 15, fontWeight: 600, color: '#0A0A0A', marginBottom: 4 }}>{SIL_LABELS[sil] || sil}</div>
            <div style={{ fontSize: 11, color: '#B0B0B0', marginBottom: 18 }}>{(g[sil] || []).length} photos · first = main image</div>

            {/* current ordered gallery */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginBottom: 22 }}>
              {(g[sil] || []).map((img, idx) => (
                <div
                  key={img + idx}
                  draggable
                  onDragStart={() => setDrag({ sil, idx })}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => { if (drag && drag.sil === sil) move(sil, drag.idx, idx); setDrag(null); }}
                  style={{ position: 'relative', width: 130, cursor: 'grab', opacity: drag && drag.sil === sil && drag.idx === idx ? 0.4 : 1 }}
                >
                  <div style={{
                    width: 130, height: 162, borderRadius: 4,
                    backgroundImage: `url(${galleryImageSrc(img)})`, backgroundSize: 'cover', backgroundPosition: 'center',
                    border: idx === 0 ? '2px solid #1A1A1A' : '1px solid #E6E6E6',
                  }} />
                  {idx === 0 && (
                    <div style={{ position: 'absolute', top: 6, left: 6, background: '#1A1A1A', color: '#fff', fontSize: 9, letterSpacing: '0.08em', textTransform: 'uppercase', padding: '2px 6px', borderRadius: 3, fontWeight: 600 }}>Main</div>
                  )}
                  <div
                    style={{ position: 'absolute', top: 6, right: 6, width: 22, height: 22, borderRadius: '50%', background: 'rgba(0,0,0,0.6)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: 13, lineHeight: 1 }}
                    onClick={() => remove(sil, idx)}
                    title="Remove"
                  >×</div>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: 4, marginTop: 6 }}>
                    <button onClick={() => move(sil, idx, idx - 1)} disabled={idx === 0} style={{ ...arrowBtn, opacity: idx === 0 ? 0.3 : 1 }}>←</button>
                    <span style={{ fontSize: 10, color: '#B0B0B0', alignSelf: 'center', minWidth: 14, textAlign: 'center' }}>{idx + 1}</span>
                    <button onClick={() => move(sil, idx, idx + 1)} disabled={idx === (g[sil] || []).length - 1} style={{ ...arrowBtn, opacity: idx === (g[sil] || []).length - 1 ? 0.3 : 1 }}>→</button>
                  </div>
                </div>
              ))}
              {(g[sil] || []).length === 0 && (
                <div style={{ fontSize: 13, color: '#B0B0B0', padding: '40px 0' }}>No photos yet — add some from the library below.</div>
              )}
            </div>

            {/* library pool */}
            <div style={{ borderTop: '1px solid #F4F4F4', paddingTop: 16 }}>
              <div style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#B0B0B0', marginBottom: 10 }}>Add from library</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {available.map((img) => {
                  const used = (g[sil] || []).includes(img);
                  return (
                    <button key={img} onClick={() => add(sil, img)} disabled={used}
                      title={used ? 'Already in gallery' : 'Add to gallery'}
                      style={{
                        position: 'relative', width: 64, height: 80, borderRadius: 3,
                        backgroundImage: `url(${galleryImageSrc(img)})`, backgroundSize: 'cover', backgroundPosition: 'center',
                        border: '1px solid #E6E6E6', cursor: used ? 'default' : 'pointer', opacity: used ? 0.35 : 1, padding: 0,
                      }}>
                      {!used && (
                        <span style={{ position: 'absolute', bottom: 2, right: 2, width: 16, height: 16, borderRadius: '50%', background: '#0A0A0A', color: '#fff', fontSize: 12, lineHeight: '16px', textAlign: 'center' }}>+</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}

const arrowBtn: React.CSSProperties = {
  border: '1px solid #E6E6E6', background: '#fff', borderRadius: 3,
  width: 22, height: 20, fontSize: 11, cursor: 'pointer', lineHeight: 1, padding: 0,
};
