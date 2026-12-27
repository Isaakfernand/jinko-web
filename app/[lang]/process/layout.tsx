import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { isLang } from '@/lib/i18n';

export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
  if (!isLang(params.lang)) return {};
  return pageMetadata({
    lang: params.lang,
    path: '/process',
    title: { zh: '訂製流程', en: 'How it works' },
    description: { zh: '五階訂製流程 — 自選布、量身、訂金、裁製到寄送，每一步皆有職人把關。', en: 'Five-step semi-order ritual — cloth, measurement, deposit, tailoring, delivery.' },
  });
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
