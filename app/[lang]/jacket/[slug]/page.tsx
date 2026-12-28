import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Builder } from './Builder';
import { SILHOUETTES, galleryImageSrc, silBySlug, t, type Lang } from '@/lib/catalog';
import { getFabrics } from '@/lib/fabrics';
import { getGalleries } from '@/lib/galleries';
import { SITE_ORIGIN, pageMetadata } from '@/lib/seo';
import { EMAIL, STANDARD } from '@/lib/terms';

export const dynamic = 'force-dynamic';

interface Props { params: { lang: Lang; slug: string }; searchParams: { cloth?: string; size?: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const sil = silBySlug(params.slug);
  if (!sil) return {};
  const g = await getGalleries();
  return pageMetadata({ lang: params.lang, path: `/jacket/${sil.slug}`, title: sil.name, description: sil.tagline, image: galleryImageSrc(g[sil.id]?.[0] || sil.hero) });
}

export default async function Jacket({ params: { lang, slug }, searchParams }: Props) {
  const sil = silBySlug(slug);
  if (!sil) notFound();
  const en = lang === 'en';
  const cur = en ? 'USD' : 'HKD';
  const [all, galleries] = await Promise.all([getFabrics(), getGalleries()]);
  const fabrics = all.filter((f) => f.stock > 0);
  if (!fabrics.length) {
    return <section className="page-top"><h1>{t(sil.name, lang)}</h1><p>{en ? 'Every cloth is sold out at the moment. Email us and we will tell you when more arrives.' : '目前布料全數售完。來信即可收到到貨通知。'} <a href={`mailto:${EMAIL}`}>{EMAIL}</a></p></section>;
  }
  const photos: Record<string, string[]> = {};
  for (const s of SILHOUETTES) photos[s.id] = (galleries[s.id]?.length ? galleries[s.id] : [s.hero]).map(galleryImageSrc);
  const cloth = fabrics.find((f) => f.id === searchParams.cloth)?.id || fabrics[0].id;
  const size = STANDARD[Number(searchParams.size)] ? Number(searchParams.size) : 50;
  const totals = fabrics.map((f) => sil.basePrice[cur] + (f.delta[cur] || 0));
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        '@context': 'https://schema.org', '@type': 'Product', name: t(sil.name, lang), description: t(sil.tagline, lang),
        image: photos[sil.id].map((p) => SITE_ORIGIN + p), brand: { '@type': 'Brand', name: 'JINKO 珍光' }, sku: sil.id,
        offers: { '@type': 'AggregateOffer', priceCurrency: cur, lowPrice: Math.min(...totals), highPrice: Math.max(...totals), offerCount: totals.length, availability: 'https://schema.org/MadeToOrder', url: `${SITE_ORIGIN}/${lang}/jacket/${sil.slug}` },
      }) }} />
      <Builder key={`${sil.id}-${cloth}-${size}`} lang={lang} silId={sil.id} fabrics={fabrics} photos={photos[sil.id]} cloth={cloth} startSize={size} />
    </>
  );
}
