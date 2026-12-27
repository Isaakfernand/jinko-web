import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { CheckoutForm } from './CheckoutForm';
import { type Lang } from '@/lib/catalog';
import { isLang } from '@/lib/i18n';
import { getFabrics } from '@/lib/fabrics';

import '@/styles/pages/checkout.css';

export const dynamic = 'force-dynamic';

export default async function CheckoutPage({ params }: { params: { lang: string } }) {
  if (!isLang(params.lang)) notFound();
  const lang = params.lang as Lang;
  const fabrics = await getFabrics();
  return (
    <>
      <SiteHeader lang={lang} active="jackets" />
      <CheckoutForm lang={lang} fabrics={fabrics} />
      <SiteFooter lang={lang} />
    </>
  );
}
