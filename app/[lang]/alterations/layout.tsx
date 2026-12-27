import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { isLang } from '@/lib/i18n';

export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
  if (!isLang(params.lang)) return {};
  return pageMetadata({
    lang: params.lang,
    path: '/alterations',
    title: { zh: '修改與保養', en: 'Care and alterations' },
    description: { zh: '外套寄達後十四日內免費修改一次。釦子、襯裡、口袋修補終身免費。', en: 'One free alteration within 14 days of delivery. Lifetime button, lining and pocket repair.' },
  });
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
