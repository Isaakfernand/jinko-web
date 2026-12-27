import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { isLang } from '@/lib/i18n';

export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
  if (!isLang(params.lang)) return {};
  return pageMetadata({
    lang: params.lang,
    path: '/checkout',
    title: { zh: '結帳', en: 'Checkout' },
    description: { zh: '預付百分之三十訂金 — 六至八週後寄達，餘款於寄出前結清。', en: '30 % deposit begins your order. Balance is captured before shipping, 6–8 weeks later.' },
  });
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
