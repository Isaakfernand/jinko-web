import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import type { Lang } from '@/lib/catalog';
import { pageMetadata } from '@/lib/seo';

export function generateMetadata({ params }: { params: { lang: Lang } }): Metadata {
  return pageMetadata({ lang: params.lang, path: '/about', title: { zh: '關於珍光', en: 'About' } });
}

export default function About({ params: { lang } }: { params: { lang: Lang } }) {
  const en = lang === 'en';
  return (
    <div className="about">
      <div className="about-photo"><Image src="/assets/atelier-toile.png" alt={en ? 'A jacket held together with white basting thread, on a stand' : '人台上以白色假縫線固定的外套'} fill sizes="(max-width: 860px) 100vw, 50vw" priority /></div>
      <div className="about-text">
        <h1>{en ? 'Good cloth should not be a luxury.' : '好布料，不該是奢侈品。'}</h1>
        <p>{en ? 'A jacket is mostly its cloth. Only a handful of mills weave the best of it, and most people meet that cloth on a hanger, after a brand, a boutique and a campaign have been added to the price.' : '一件外套的好壞，大半取決於布料。最好的布料只出自少數幾家織造廠，而多數人見到它時，已掛在店裡，價錢加上了品牌、門市與廣告。'}</p>
        <p>{en ? 'We buy the cloth, show you a photograph of it, and make a jacket from it when you ask. There is no shop and no stock of finished jackets, so there is nothing to mark down and no rent in the price.' : '我們買布、拍照給您看，您下單後才裁製。不設門市，也沒有成衣庫存，價錢裡沒有租金，也無需打折清貨。'}</p>
        <p>{en ? 'Jinko, 珍光, means “treasured light”: the soft sheen on well-finished wool.' : '「珍光」取珍貴之光，指上等羊毛布面那層柔和的光澤。'}</p>
        <p><Link className="btn" href={`/${lang}/shop`}>{en ? 'See the jackets' : '看外套'}</Link></p>
      </div>
    </div>
  );
}
