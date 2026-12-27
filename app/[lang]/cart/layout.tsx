import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { isLang } from '@/lib/i18n';

export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
  if (!isLang(params.lang)) return {};
  return pageMetadata({
    lang: params.lang,
    path: '/cart',
    title: { zh: '購物袋', en: 'Your bag' },
    description: { zh: '確認布料、版型、尺寸後前往結帳，預付百分之三十訂金即啟動裁製。', en: 'Confirm cloth, cut and size, then continue to checkout. 30 % deposit begins the order.' },
  });
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
