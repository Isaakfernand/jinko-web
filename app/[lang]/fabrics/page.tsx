import type { Metadata } from 'next';
import { ClothList } from './ClothList';
import type { Lang } from '@/lib/catalog';
import { getFabrics } from '@/lib/fabrics';
import { pageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export function generateMetadata({ params }: { params: { lang: Lang } }): Metadata {
  return pageMetadata({ lang: params.lang, path: '/fabrics', title: { zh: '布料', en: 'Cloth' } });
}

export default async function Cloth({ params: { lang } }: { params: { lang: Lang } }) {
  const en = lang === 'en';
  const fabrics = (await getFabrics()).filter((f) => f.stock > 0);
  return (
    <>
      <section className="page-top">
        <h1>{en ? 'The cloth we have now' : '現有布料'}</h1>
        <p>{en ? 'These are photographs of the cloth on our table. Tick up to three and we will post you swatches, 10 by 10 cm, free.' : '以下皆為工作台上的布料實拍。最多可選三款，我們免費寄上 10×10 公分布樣。'}</p>
      </section>
      <ClothList lang={lang} fabrics={fabrics} />
    </>
  );
}
