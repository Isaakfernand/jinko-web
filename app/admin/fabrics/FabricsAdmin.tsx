'use client';

/* Admin · independent fabric records — create, edit, delete. Each fabric
   carries its own name, cloth details, photo, price adjustment, and
   stock. Reads/writes /api/fabrics. */

import { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';

interface Fabric {
  id: string;
  no: string;
  image: string;
  name: { zh: string; en: string };
  mill: string;
  origin: { zh: string; en: string };
  weight: number;
  composition: { zh: string; en: string };
  season: { zh: string; en: string };
  delta: { HKD: number; USD: number };
  stock: number;
}

type FormState = {
  nameEn: string; nameZh: string;
  mill: string; weight: string; no: string;
  compositionEn: string; compositionZh: string;
  seasonEn: string; seasonZh: string;
  deltaHKD: string; deltaUSD: string; stock: string;
};

function toForm(f?: Fabric): FormState {
  return {
    nameEn: f?.name.en ?? '', nameZh: f?.name.zh ?? '',
    mill: f?.mill ?? '', weight: f ? String(f.weight) : '', no: f?.no ?? '',
    compositionEn: f?.composition.en ?? '', compositionZh: f?.composition.zh ?? '',
    seasonEn: f?.season.en ?? '', seasonZh: f?.season.zh ?? '',
    deltaHKD: f ? String(f.delta.HKD) : '0', deltaUSD: f ? String(f.delta.USD) : '0',
    stock: f ? String(f.stock) : '0',
  };
}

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

function FabricForm({
  fabric,
  onSaved,
  onDeleted,
  onCancel,
}: {
  fabric?: Fabric;
  onSaved: (f: Fabric) => void;
  onDeleted?: (id: string) => void;
  onCancel?: () => void;
}) {
  const isNew = !fabric;
  const [v, setV] = useState<FormState>(toForm(fabric));
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const set = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setV((s) => ({ ...s, [k]: e.target.value }));

  const preview = file ? URL.createObjectURL(file) : fabric?.image || '';

  const save = async () => {
    setBusy(true); setMsg(null);
    try {
      const payload: Record<string, unknown> = { ...v };
      if (fabric) payload.id = fabric.id;
      if (file) {
        payload.photoData = await fileToBase64(file);
        payload.photoType = file.type;
      }
      const res = await fetch('/api/fabrics', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.fabric) {
        setMsg('Saved ✓');
        setFile(null);
        onSaved(data.fabric);
        if (isNew && onCancel) onCancel();
      } else {
        setMsg(data.error || 'Failed');
      }
    } catch {
      setMsg('Network error');
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!fabric) return;
    if (!window.confirm(`Delete "${fabric.name.en || fabric.name.zh}"? This cannot be undone.`)) return;
    setBusy(true);
    try {
      const res = await fetch('/api/fabrics', {
        method: 'DELETE',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id: fabric.id }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) onDeleted?.(fabric.id);
      else setMsg(data.error || 'Delete failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fabric-edit">
      {!isNew && onDeleted && (
        <button type="button" className="item-x" onClick={remove} title="Delete" aria-label="Delete">
          <X size={14} />
        </button>
      )}
      <div className="fe-photo">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt={v.nameEn} />
        ) : (
          <div className="ph">no photo</div>
        )}
        <label className="fe-file">
          {fabric ? 'Replace photo' : 'Add photo'}
          <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        </label>
      </div>

      <div className="fe-fields">
        <div className="fe-grid">
          <label>Name (EN)<input value={v.nameEn} onChange={set('nameEn')} placeholder="Navy windowpane" /></label>
          <label>名稱 (中)<input value={v.nameZh} onChange={set('nameZh')} placeholder="紺青窗格" /></label>
          <label>Mill<input value={v.mill} onChange={set('mill')} placeholder="Loro Piana" /></label>
          <label>Weight (g/m²)<input type="number" value={v.weight} onChange={set('weight')} /></label>
          <label>Composition (EN)<input value={v.compositionEn} onChange={set('compositionEn')} placeholder="100 % wool" /></label>
          <label>成分 (中)<input value={v.compositionZh} onChange={set('compositionZh')} placeholder="100 % 純羊毛" /></label>
          <label>Season (EN)<input value={v.seasonEn} onChange={set('seasonEn')} placeholder="Three seasons" /></label>
          <label>季別 (中)<input value={v.seasonZh} onChange={set('seasonZh')} placeholder="三季" /></label>
          <label>No.<input value={v.no} onChange={set('no')} placeholder="01" /></label>
          <label>HK$ adjust<input type="number" step={10} value={v.deltaHKD} onChange={set('deltaHKD')} /></label>
          <label>US$ adjust<input type="number" step={5} value={v.deltaUSD} onChange={set('deltaUSD')} /></label>
          <label>Stock (m)<input type="number" step={3} min={0} value={v.stock} onChange={set('stock')} /></label>
        </div>
        <div className="fe-actions">
          <button type="button" className="btn btn-primary" onClick={save} disabled={busy}>
            {busy ? 'Saving…' : isNew ? 'Create fabric' : 'Save'}
          </button>
          {isNew && onCancel && (
            <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={busy}>Cancel</button>
          )}
          {msg && <span className="msg">{msg}</span>}
        </div>
      </div>
    </div>
  );
}

export function FabricsAdmin() {
  const [fabrics, setFabrics] = useState<Fabric[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    fetch('/api/fabrics', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => setFabrics(d.fabrics || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const onSaved = (f: Fabric) =>
    setFabrics((cur) => {
      const i = cur.findIndex((x) => x.id === f.id);
      if (i === -1) return [...cur, f];
      const next = [...cur];
      next[i] = f;
      return next;
    });
  const onDeleted = (id: string) => setFabrics((cur) => cur.filter((x) => x.id !== id));

  const live = fabrics.filter((f) => f.stock > 0).length;

  return (
    <div className="admin-wrap">
      <header className="admin-head">
        <div>
          <span className="kicker">atelier · fabrics</span>
          <h1>Fabrics</h1>
          <nav className="admin-nav">
            <a className="active" href="/admin/fabrics">Fabrics</a>
            <a href="/admin/orders">Orders</a>
          </nav>
          <div className="meta">{fabrics.length} fabric{fabrics.length === 1 ? '' : 's'} · {live} shown on site (stock &gt; 0)</div>
        </div>
        {!adding && (
          <button type="button" className="btn btn-primary" onClick={() => setAdding(true)}>
            <Plus size={14} style={{ marginRight: 8 }} />
            Add fabric
          </button>
        )}
      </header>

      {adding && (
        <FabricForm onSaved={onSaved} onCancel={() => setAdding(false)} />
      )}

      {loading ? (
        <p className="admin-empty">Loading…</p>
      ) : fabrics.length === 0 ? (
        <p className="admin-empty">No fabrics yet. Click <strong>Add fabric</strong> to create one.</p>
      ) : (
        <div className="fabric-edit-list">
          {fabrics.map((f) => (
            <FabricForm key={f.id} fabric={f} onSaved={onSaved} onDeleted={onDeleted} />
          ))}
        </div>
      )}
    </div>
  );
}
