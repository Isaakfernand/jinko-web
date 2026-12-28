import { Bag } from './Bag';
import type { Lang } from '@/lib/catalog';
import { getFabrics } from '@/lib/fabrics';
import { privateMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const generateMetadata = ({ params }: { params: { lang: Lang } }) => privateMetadata(params.lang === 'en' ? 'Bag' : '購物袋');

export default async function BagPage({ params: { lang } }: { params: { lang: Lang } }) {
  return <Bag lang={lang} fabrics={await getFabrics()} />;
}
