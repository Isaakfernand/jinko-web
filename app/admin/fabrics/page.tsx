import { FabricsAdmin } from './FabricsAdmin';

import '@/styles/pages/admin.css';

export const metadata = {
  title: '珍光 JINKO · Fabrics admin',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default function FabricsAdminPage() {
  return (
    <main>
      <FabricsAdmin />
    </main>
  );
}
