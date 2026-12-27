import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { isLang } from '@/lib/i18n';

export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
  if (!isLang(params.lang)) return {};
  return pageMetadata({
    lang: params.lang,
    path: '/about',
    title: { zh: '關於珍光', en: 'About JINKO' },
    description: { zh: '由您選定布料與版型，餘下交予職人之手。日本工房手工縫製，自二〇二四年起。', en: 'You choose the cloth and the cut. The rest is in the hands of our tailors. Hand-made in Japan since 2024.' },
  });
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
