'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Pencil, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { FABRICS } from '@/lib/catalog';

interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  notes: string;
  photo: string;
  linkedFabricId?: string | null;
  createdAt: number;
  updatedAt: number;
}

const fabricLabel = (id: string | null | undefined): string | null => {
  if (!id) return null;
  const f = FABRICS.find((x) => x.id === id);
  return f ? `${f.name.en} · № ${f.no}` : id;
};

const fmtDate = (ms: number) =>
  new Date(ms).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

export function InventoryAdmin() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/inventory', { cache: 'no-store' });
      const data = await res.json();
      setItems(data.items || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this item? This cannot be undone.')) return;
    const res = await fetch(`/api/inventory/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setItems((cur) => cur.filter((i) => i.id !== id));
    } else {
      window.alert('Failed to delete.');
    }
  };

  const handleSeed = async () => {
    if (!window.confirm('Seed 8 stock records (12 m each) from the catalog? Existing-linked fabrics are skipped.')) return;
    const res = await fetch('/api/inventory/seed-catalog', { method: 'POST' });
    if (res.ok) {
      const data = await res.json();
      window.alert(`Seeded ${data.created.length} fabric(s).`);
      await load();
    } else {
      window.alert('Seeding failed.');
    }
  };

  const editing = editingId ? items.find((i) => i.id === editingId) : null;

  return (
    <div className="admin-wrap">
      <header className="admin-head">
        <div>
          <span className="kicker">atelier · inventory</span>
          <h1>Inventory</h1>
          <nav className="admin-nav">
            <a className="active" href="/admin/inventory">Inventory</a>
            <a href="/admin/orders">Orders</a>
            <a href="/admin/fabrics">Fabrics</a>
          </nav>
          <div className="meta">Local atelier tool · {items.length} item{items.length === 1 ? '' : 's'}</div>
        </div>
        {!showForm && !editing && (
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-ghost" onClick={handleSeed} title="Create one stock record per catalog fabric (12 m each)">
              <Sparkles size={14} style={{ marginRight: 8 }} />
              Seed catalog
            </button>
            <button type="button" className="btn btn-primary" onClick={() => setShowForm(true)}>
              <Plus size={14} style={{ marginRight: 8 }} />
              Add item
            </button>
          </div>
        )}
      </header>

      {showForm && !editing && (
        <ItemForm
          mode="create"
          onCancel={() => setShowForm(false)}
          onSaved={(item) => {
            setItems((cur) => [item, ...cur]);
            setShowForm(false);
          }}
        />
      )}

      {editing && (
        <ItemForm
          mode="edit"
          item={editing}
          onCancel={() => setEditingId(null)}
          onSaved={(item) => {
            setItems((cur) => cur.map((i) => (i.id === item.id ? item : i)));
            setEditingId(null);
          }}
        />
      )}

      <div className="admin-list-head">
        <h2>All items</h2>
        <span className="count">{loading ? 'loading…' : `${items.length} on file`}</span>
      </div>

      {!loading && items.length === 0 && (
        <div className="admin-empty">
          No items yet. Click <strong>Seed catalog</strong> to stock the 8 fabrics, or <strong>Add item</strong> for anything else.
        </div>
      )}

      <div className="admin-list">
        {items.map((it) => (
          <article key={it.id} className="admin-item">
            <button
              type="button"
              className="item-x"
              onClick={() => handleDelete(it.id)}
              aria-label={`Delete ${it.name}`}
              title="Delete"
            >
              <X size={14} />
            </button>
            {it.photo ? (
              <div className="photo" style={{ backgroundImage: `url(${it.photo})` }} role="img" aria-label={it.name} />
            ) : (
              <div className="photo empty">no photo</div>
            )}
            <div className="body">
              <h3 className="name">{it.name}</h3>
              {it.linkedFabricId && (
                <div className="qty" style={{ background: 'var(--indigo-100)', padding: '4px 8px' }} title="Linked to a fabric on the customer site">
                  <span>linked fabric</span>
                  <span className="v">{fabricLabel(it.linkedFabricId)}</span>
                </div>
              )}
              <div className="qty">
                <span>quantity</span>
                <span className="v">{it.quantity}</span>
              </div>
              {it.notes && <p className="notes">{it.notes}</p>}
              <div className="meta">updated {fmtDate(it.updatedAt)}</div>
            </div>
            <div className="item-actions">
              <button type="button" onClick={() => setEditingId(it.id)}>
                <Pencil size={12} style={{ marginRight: 6 }} />
                Edit
              </button>
              <button type="button" className="danger" onClick={() => handleDelete(it.id)}>
                <Trash2 size={12} style={{ marginRight: 6 }} />
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

interface ItemFormProps {
  mode: 'create' | 'edit';
  item?: InventoryItem;
  onCancel: () => void;
  onSaved: (item: InventoryItem) => void;
}

function ItemForm({ mode, item, onCancel, onSaved }: ItemFormProps) {
  const [name, setName] = useState(item?.name ?? '');
  const [quantity, setQuantity] = useState<string>(String(item?.quantity ?? 0));
  const [notes, setNotes] = useState(item?.notes ?? '');
  const [linkedFabricId, setLinkedFabricId] = useState<string>(item?.linkedFabricId ?? '');
  const [photoPreview, setPhotoPreview] = useState<string>(item?.photo ?? '');
  const [clearPhoto, setClearPhoto] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setClearPhoto(false);
    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(reader.result as string);
    reader.readAsDataURL(f);
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError('Name is required.');
      return;
    }
    setSubmitting(true);
    try {
      const form = new FormData();
      form.set('name', name.trim());
      form.set('quantity', String(Number(quantity) || 0));
      form.set('notes', notes);
      form.set('linkedFabricId', linkedFabricId);
      const file = fileRef.current?.files?.[0];
      if (file) form.set('photo', file);
      if (clearPhoto) form.set('clearPhoto', '1');

      const url = mode === 'edit' && item ? `/api/inventory/${item.id}` : '/api/inventory';
      const method = mode === 'edit' ? 'PUT' : 'POST';
      const res = await fetch(url, { method, body: form });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `${method} failed (${res.status})`);
      }
      const data = await res.json();
      onSaved(data.item);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'unknown error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="admin-form" onSubmit={onSubmit}>
      <span className="kicker">{mode === 'create' ? 'new item' : 'edit item'}</span>
      <h2>{mode === 'create' ? 'Add a new item' : `Edit · ${item?.name}`}</h2>

      <div className="row">
        <label htmlFor="name">Name</label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Loro Piana navy windowpane · bolt 12"
          required
          autoFocus={mode === 'create'}
        />
      </div>

      <div className="row">
        <label htmlFor="quantity">Quantity</label>
        <input
          id="quantity"
          type="number"
          min={0}
          step={1}
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
        />
      </div>

      <div className="row">
        <label htmlFor="linkedFabricId">Linked fabric</label>
        <div>
          <select
            id="linkedFabricId"
            value={linkedFabricId}
            onChange={(e) => setLinkedFabricId(e.target.value)}
            style={{
              width: '100%',
              border: 'none',
              borderBottom: '1px solid var(--line)',
              background: 'transparent',
              fontFamily: 'var(--font-body)',
              fontSize: 16,
              color: 'var(--indigo-900)',
              padding: '8px 0',
            }}
          >
            <option value="">— none (standalone item) —</option>
            {FABRICS.map((f) => (
              <option key={f.id} value={f.id}>
                № {f.no} · {f.name.en} · {f.mill}
              </option>
            ))}
          </select>
          <p style={{ fontSize: 12, color: 'var(--ink-500)', marginTop: 8, marginBottom: 0 }}>
            Link this stock to a fabric on the customer site. Quantity becomes &ldquo;metres available&rdquo;.
          </p>
        </div>
      </div>

      <div className="row">
        <label htmlFor="notes">Notes</label>
        <textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Anything the atelier should remember about this item."
        />
      </div>

      <div className="row">
        <label htmlFor="photo">Photo</label>
        <div className="file-row">
          {photoPreview && !clearPhoto && (
            <div className="preview" style={{ backgroundImage: `url(${photoPreview})` }} />
          )}
          <input
            id="photo"
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
            onChange={onFileChange}
          />
          {item?.photo && (
            <label style={{ paddingTop: 0, fontSize: 12 }}>
              <input
                type="checkbox"
                checked={clearPhoto}
                onChange={(e) => setClearPhoto(e.target.checked)}
                style={{ marginRight: 6 }}
              />
              remove current photo
            </label>
          )}
        </div>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          <X size={14} style={{ marginRight: 6 }} />
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving…' : mode === 'create' ? 'Save item' : 'Save changes'}
        </button>
      </div>
    </form>
  );
}
