import { InventoryAdmin } from './InventoryAdmin';

import '@/styles/pages/admin.css';

export const metadata = {
  title: '珍光 JINKO · Inventory admin',
  robots: { index: false, follow: false },
};

// Atelier tool, intentionally not under [lang]. Gated by HTTP Basic
// Auth in middleware (ADMIN_USER / ADMIN_PASSWORD). Disable static
// optimization so the initial render reflects the latest server data.
export const dynamic = 'force-dynamic';

export default function InventoryAdminPage() {
  return (
    <main>
      <InventoryAdmin />
    </main>
  );
}
