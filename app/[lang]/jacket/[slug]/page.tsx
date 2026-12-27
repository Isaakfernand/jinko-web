import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { ProductDetail } from './ProductDetail';
import { silBySlug, type Lang } from '@/lib/catalog';
import { getFabrics } from '@/lib/fabrics';
import { getGalleries } from '@/lib/galleries';
import { isLang } from '@/lib/i18n';

import '@/styles/pages/product-detail.css';

export const dynamic = 'force-dynamic';

export default async function ProductDetailPage({
  params,
}: {
  params: { lang: string; slug: string };
}) {
  if (!isLang(params.lang)) notFound();
  const sil = silBySlug(params.slug);
  if (!sil) notFound();
  const lang = params.lang as Lang;
  const fabrics = (await getFabrics()).filter((f) => f.stock > 0);
  const galleries = await getGalleries();
  return (
    <>
      <SiteHeader lang={lang} active="jackets" />
      <ProductDetail lang={lang} silhouetteId={sil!.id} fabrics={fabrics} galleries={galleries} />
      <SiteFooter lang={lang} />
    </>
  );
}
