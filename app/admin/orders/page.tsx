/* =============================================================
   /admin/orders — list of placed orders, read from KV (lib/orders).
   Behind the same Basic Auth gate as the rest of /admin (middleware).
   ============================================================= */
import { listOrders, type Order } from '@/lib/orders';
import { fabById, fmt, silById } from '@/lib/catalog';

import { LININGS, fitChanges } from '@/lib/terms';

import '@/styles/pages/admin.css';

export const metadata = {
  title: '珍光 JINKO · Orders',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

const fmtDateTime = (ms: number) =>
  new Date(ms).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

function StatusBadge({ status }: { status: Order['status'] }) {
  const paid = status === 'deposit_paid';
  return (
    <span className={'order-badge' + (paid ? ' paid' : '')}>
      {paid ? 'Deposit paid' : 'Reserved · no payment'}
    </span>
  );
}

function OrderCard({ o }: { o: Order }) {
  const s = o.shipping;
  const address = [s.recipient, s.address1, s.address2, s.city, s.postal, s.region]
    .filter(Boolean)
    .join(', ');
  return (
    <article className="order-card">
      <div className="top">
        <span className="oid">{o.id}</span>
        <StatusBadge status={o.status} />
        <span className="when">{fmtDateTime(o.createdAt)}</span>
      </div>

      <div className="order-grid">
        <div>
          <h4>Items</h4>
          <div className="order-items">
            {o.items.map((it, i) => {
              const sil = silById(it.silhouette);
              const fab = fabById(it.fabric);
              return (
                <div className="li" key={i}>
                  <span>
                    {sil ? sil.name.en : it.silhouette} · {it.fabricName?.en || (fab ? fab.name.en : it.fabric)}
                    {it.size ? ` · size ${it.size}` : ''}
                    {it.lining ? ` · ${LININGS.find((l) => l.id === it.lining)?.name.en || it.lining} lining` : ''}
                    {fitChanges(it.size, it.fit, 'en').map((c) => <strong key={c}> · {c}</strong>)}
                  </span>
                  <span>{fmt(it.price, o.currency)}</span>
                </div>
              );
            })}
          </div>
          <div className="order-tot">
            <div className="li"><span>Subtotal</span><span>{fmt(o.subtotal, o.currency)}</span></div>
            {o.tax > 0 && <div className="li"><span>Tax</span><span>{fmt(o.tax, o.currency)}</span></div>}
            <div className="li big"><span>Total</span><span>{fmt(o.total, o.currency)}</span></div>
            <div className="li"><span>Deposit (30%)</span><span>{fmt(o.deposit, o.currency)}</span></div>
            <div className="li"><span>Balance</span><span>{fmt(o.total - o.deposit, o.currency)}</span></div>
          </div>
        </div>

        <div className="order-cust">
          <h4>Customer</h4>
          <div><span className="lbl">Name</span><br />{o.contact.name || '—'}</div>
          <div><span className="lbl">Email</span><br />{o.contact.email || '—'}</div>
          <div><span className="lbl">Phone</span><br />{o.contact.phone || '—'}</div>
          <div style={{ marginTop: 12 }}>
            <span className="lbl">Ship to</span><br />{address || '—'}
          </div>
          {s.notes ? (
            <div style={{ marginTop: 12 }}>
              <span className="lbl">Notes</span><br />{s.notes}
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export default async function OrdersAdminPage() {
  const orders = await listOrders();

  return (
    <div className="admin-wrap">
      <header className="admin-head">
        <div>
          <span className="kicker">atelier · orders</span>
          <h1>Orders</h1>
          <nav className="admin-nav">
            <a href="/admin/fabrics">Fabrics</a>
            <a className="active" href="/admin/orders">Orders</a>
          </nav>
          <div className="meta">
            {orders.length} order{orders.length === 1 ? '' : 's'}
          </div>
        </div>
      </header>

      {orders.length === 0 ? (
        <p className="admin-empty">
          No orders yet. They appear here once a customer pays a deposit (or, without
          payment configured, after a reservation). Requires a connected KV store.
        </p>
      ) : (
        <div className="order-list">
          {orders.map((o) => (
            <OrderCard key={o.id} o={o} />
          ))}
        </div>
      )}
    </div>
  );
}
