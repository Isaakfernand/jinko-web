import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { isLang } from '@/lib/i18n';

export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
  if (!isLang(params.lang)) return {};
  return pageMetadata({
    lang: params.lang,
    path: '/fabrics',
    title: { zh: '布料目錄', en: 'Fabric library' },
    description: { zh: '本季八款布料 — Loro Piana、Drapers、VBC、Solbiati。可選三塊布樣免費寄送。', en: 'Eight in-season cloths from Loro Piana, Drapers, VBC and Solbiati. Pick three free swatches.' },
  });
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
