/* =============================================================
   JINKO · SEO helpers
   Per-page metadata factory — title template, OG, Twitter,
   canonical, hreflang alternates. Use from each page's
   generateMetadata().
   ============================================================= */

import type { Metadata } from 'next';
import type { Lang } from './catalog';

/**
 * Site origin — used in canonical URLs, sitemap entries, hreflang
 * alternates, OG image URLs, and JSON-LD identifiers. Override via
 * NEXT_PUBLIC_SITE_ORIGIN in .env.local once the real domain is live.
 * Default matches the brand's chosen domain (jinkocloths.jp).
 */
export const SITE_ORIGIN =
  process.env.NEXT_PUBLIC_SITE_ORIGIN || 'https://jinkocloths.jp';
export const SITE_NAME = 'JINKO · 珍光';
export const OG_IMAGE = '/assets/model-portrait-1.jpg';

const DESCRIPTIONS = {
  zh: '半訂製外套 — 義大利布料，日本工房手工縫製，六至八週送達府上。',
  en: 'Semi-order tailored jackets — hand-finished in an atelier in Japan, shipped worldwide via DHL.',
} as const;

interface PageMetaInput {
  title: { zh: string; en: string };
  description?: { zh: string; en: string };
  path: string;
  lang: Lang;
  image?: string;
  noindex?: boolean;
}

export function pageMetadata(input: PageMetaInput): Metadata {
  const { title, description, path, lang, image, noindex } = input;
  const isEn = lang === 'en';
  const t = isEn ? title.en : title.zh;
  const d = (description ? (isEn ? description.en : description.zh) : DESCRIPTIONS[lang]);
  const localizedPath = `/${lang}${path === '/' ? '' : path}`;
  const canonical = `${SITE_ORIGIN}${localizedPath}`;
  const ogImage = `${SITE_ORIGIN}${image || OG_IMAGE}`;

  return {
    metadataBase: new URL(SITE_ORIGIN),
    title: `${t} · ${SITE_NAME}`,
    description: d,
    alternates: {
      canonical,
      languages: {
        'zh-Hant': `${SITE_ORIGIN}/zh${path === '/' ? '' : path}`,
        en: `${SITE_ORIGIN}/en${path === '/' ? '' : path}`,
        'x-default': `${SITE_ORIGIN}/en${path === '/' ? '' : path}`,
      },
    },
    openGraph: {
      type: 'website',
      url: canonical,
      siteName: SITE_NAME,
      title: `${t} · ${SITE_NAME}`,
      description: d,
      locale: isEn ? 'en_US' : 'zh_TW',
      alternateLocale: isEn ? ['zh_TW'] : ['en_US'],
      images: [{ url: ogImage, width: 1200, height: 630, alt: SITE_NAME }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${t} · ${SITE_NAME}`,
      description: d,
      images: [ogImage],
    },
    robots: noindex
      ? { index: false, follow: false }
      : { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large' } },
  };
}

export function privateMetadata(title: string): Metadata {
  return {
    title: `${title} · ${SITE_NAME}`,
    robots: { index: false, follow: false },
  };
}
