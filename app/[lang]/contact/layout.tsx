import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { isLang } from '@/lib/i18n';

export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
  if (!isLang(params.lang)) return {};
  return pageMetadata({
    lang: params.lang,
    path: '/contact',
    title: { zh: '聯絡我們', en: 'Contact' },
    description: { zh: '工房聯絡方式 — email、客服時間與一般詢問。cs@jinkocloths.jp', en: 'Get in touch with the atelier — email, hours, and general inquiries. cs@jinkocloths.jp' },
  });
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
