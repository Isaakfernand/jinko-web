import type { MetadataRoute } from 'next';
import { SILHOUETTES } from '@/lib/catalog';
import { SITE_ORIGIN } from '@/lib/seo';

const STATIC_PATHS = [
  '',
  '/shop',
  '/fabrics',
  '/cart',
  '/checkout',
  '/about',
  '/process',
  '/alterations',
  '/faq',
  '/shipping',
  '/contact',
  '/terms',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const langs: Array<'zh' | 'en'> = ['zh', 'en'];
  const entries: MetadataRoute.Sitemap = [];

  // Customer pages × 2 locales
  for (const path of STATIC_PATHS) {
    for (const lang of langs) {
      entries.push({
        url: `${SITE_ORIGIN}/${lang}${path}`,
        lastModified: now,
        changeFrequency: path === '' ? 'weekly' : 'monthly',
        priority: path === '' ? 1.0 : 0.7,
        alternates: {
          languages: {
            'zh-Hant': `${SITE_ORIGIN}/zh${path}`,
            en: `${SITE_ORIGIN}/en${path}`,
          },
        },
      });
    }
  }

  // Product detail pages — three silhouettes × two locales
  for (const sil of SILHOUETTES) {
    for (const lang of langs) {
      entries.push({
        url: `${SITE_ORIGIN}/${lang}/jacket/${sil.slug}`,
        lastModified: now,
        changeFrequency: 'weekly',
        priority: 0.9,
        alternates: {
          languages: {
            'zh-Hant': `${SITE_ORIGIN}/zh/jacket/${sil.slug}`,
            en: `${SITE_ORIGIN}/en/jacket/${sil.slug}`,
          },
        },
      });
    }
  }

  return entries;
}
