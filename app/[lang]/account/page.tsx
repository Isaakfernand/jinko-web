import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { AccountDashboard } from './AccountDashboard';
import { type Lang } from '@/lib/catalog';
import { isLang } from '@/lib/i18n';

import '@/styles/pages/account.css';

export default function AccountPage({ params }: { params: { lang: string } }) {
  if (!isLang(params.lang)) notFound();
  const lang = params.lang as Lang;
  return (
    <>
      <SiteHeader lang={lang} active={null} />
      <AccountDashboard lang={lang} />
      <SiteFooter lang={lang} />
    </>
  );
}
