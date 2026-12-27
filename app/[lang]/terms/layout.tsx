import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { isLang } from '@/lib/i18n';

export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
  if (!isLang(params.lang)) return {};
  return pageMetadata({
    lang: params.lang,
    path: '/terms',
    title: { zh: '條款與隱私', en: 'Terms and privacy' },
    description: { zh: '訂製服務條款、隱私權政策、30 / 70 訂金說明。', en: 'Order terms, privacy policy, and the 30 / 70 deposit notice.' },
  });
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
