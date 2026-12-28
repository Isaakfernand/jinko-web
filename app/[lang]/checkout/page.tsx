import { Checkout } from './Checkout';
import type { Lang } from '@/lib/catalog';
import { getFabrics } from '@/lib/fabrics';
import { privateMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const generateMetadata = ({ params }: { params: { lang: Lang } }) => privateMetadata(params.lang === 'en' ? 'Checkout' : '結帳');

export default async function CheckoutPage({ params: { lang } }: { params: { lang: Lang } }) {
  return <Checkout lang={lang} fabrics={await getFabrics()} />;
}
