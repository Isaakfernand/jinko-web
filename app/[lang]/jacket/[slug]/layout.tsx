import type { Metadata } from 'next';
import { silBySlug, t, type Lang } from '@/lib/catalog';
import { isLang } from '@/lib/i18n';
import { SITE_ORIGIN, pageMetadata } from '@/lib/seo';

interface Props {
  params: { lang: string; slug: string };
}

export function generateMetadata({ params }: Props): Metadata {
  if (!isLang(params.lang)) return {};
  const sil = silBySlug(params.slug);
  if (!sil) return {};
  const lang = params.lang as Lang;
  return pageMetadata({
    lang,
    path: `/jacket/${sil.slug}`,
    title: { zh: t(sil.name, 'zh'), en: t(sil.name, 'en') },
    description: { zh: t(sil.tagline, 'zh'), en: t(sil.tagline, 'en') },
    image: `/assets/${sil.hero}`,
  });
}

export default function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { lang: string; slug: string };
}) {
  // Product JSON-LD per silhouette
  const sil = silBySlug(params.slug);
  if (!sil || !isLang(params.lang)) return <>{children}</>;
  const lang = params.lang as Lang;
  const productLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: t(sil.name, lang),
    description: t(sil.tagline, lang),
    image: [`${SITE_ORIGIN}/assets/${sil.hero}`],
    brand: { '@type': 'Brand', name: 'JINKO · 珍光' },
    sku: sil.id,
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'HKD',
      lowPrice: sil.basePrice.HKD,
      highPrice: sil.basePrice.HKD + 580, // base + heaviest fabric delta
      availability: 'https://schema.org/InStock',
      url: `${SITE_ORIGIN}/${lang}/jacket/${sil.slug}`,
    },
    additionalProperty: [
      { '@type': 'PropertyValue', name: 'Origin', value: 'Made in Japan' },
      { '@type': 'PropertyValue', name: 'Lead time', value: '6–8 weeks' },
    ],
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productLd) }}
      />
      {children}
    </>
  );
}
