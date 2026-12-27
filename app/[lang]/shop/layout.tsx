import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { isLang } from '@/lib/i18n';

export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
  if (!isLang(params.lang)) return {};
  return pageMetadata({
    lang: params.lang,
    path: '/shop',
    title: { zh: '本季全部外套', en: 'All jackets in season' },
    description: { zh: '本季全部外套 — 三種原型、九款風格、八款布料。日本工房手工縫製。', en: 'Three archetypes, nine styles in season. Eight cloths from top Italian and English mills, hand-finished in Japan.' },
  });
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
