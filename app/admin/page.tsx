/* JINKO · Admin Index */
import Link from 'next/link';
import '@/styles/pages/admin.css';

export const metadata = {
  title: '珍光 JINKO · Admin',
  robots: { index: false, follow: false },
};

const tiles = [
  { href: '/admin/styles',    icon: '◐', title: 'Style Editor',  sub: 'Typography · gold colour · live preview' },
  { href: '/admin/galleries', icon: '▦', title: 'Photo Galleries', sub: 'Reorder jacket photos · drag to arrange' },
  { href: '/admin/fabrics',   icon: '⬡', title: 'Fabrics',       sub: 'Add · edit · remove cloth options' },
  { href: '/admin/inventory', icon: '⊟', title: 'Inventory',     sub: 'Stock levels per fabric' },
  { href: '/admin/orders',    icon: '↗', title: 'Orders',         sub: 'Reservation inbox' },
];

export default function AdminPage() {
  return (
    <main className="admin-hub">
      <div className="admin-hub__inner">
        <div className="admin-hub__head">
          <div className="admin-hub__label">珍光 JINKO</div>
          <h1 className="admin-hub__title">Admin</h1>
        </div>
        <div className="admin-hub__grid">
          {tiles.map((tile) => (
            <Link key={tile.href} href={tile.href} className="admin-hub__tile">
              <div className="admin-hub__icon">{tile.icon}</div>
              <div className="admin-hub__name">{tile.title}</div>
              <div className="admin-hub__sub">{tile.sub}</div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
