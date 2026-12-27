import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { isLang } from '@/lib/i18n';

export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
  if (!isLang(params.lang)) return {};
  return pageMetadata({
    lang: params.lang,
    path: '/shipping',
    title: { zh: '運送資訊', en: 'Shipping and duties' },
    description: { zh: 'DHL Express 全球寄送 — 日本、香港免運。其他地區運費由 HK$ 150 起。', en: 'DHL Express worldwide. Free shipping to JP, HK. Other regions from US$ 20.' },
  });
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
