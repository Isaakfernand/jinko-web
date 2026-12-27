import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { isLang } from '@/lib/i18n';

export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
  if (!isLang(params.lang)) return {};
  return pageMetadata({
    lang: params.lang,
    path: '/faq',
    title: { zh: '常見問題', en: 'Frequently asked questions' },
    description: { zh: '關於訂製、量身、布料、寄送與修改 — 您可能想知道的問題與答案。', en: 'Questions about ordering, measuring, fabric, shipping and alterations.' },
  });
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
