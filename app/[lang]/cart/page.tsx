import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { CartBody } from './CartBody';
import { type Lang } from '@/lib/catalog';
import { isLang } from '@/lib/i18n';
import { getFabrics } from '@/lib/fabrics';

import '@/styles/pages/cart.css';

export const dynamic = 'force-dynamic';

export default async function CartPage({ params }: { params: { lang: string } }) {
  if (!isLang(params.lang)) notFound();
  const lang = params.lang as Lang;
  const fabrics = await getFabrics();
  return (
    <>
      <SiteHeader lang={lang}  />
      <CartBody lang={lang} fabrics={fabrics} />
      <SiteFooter lang={lang} />
    </>
  );
}
