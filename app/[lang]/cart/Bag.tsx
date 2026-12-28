'use client';

import Link from 'next/link';
import { BagLines, BagSum, resolveBag } from '@/components/BagLines';
import type { Lang } from '@/lib/catalog';
import { useCart, useMounted } from '@/lib/cart';
import type { FabricRecord } from '@/lib/fabrics';

export function Bag({ lang, fabrics }: { lang: Lang; fabrics: FabricRecord[] }) {
  const en = lang === 'en';
  const items = useCart((s) => s.items);
  const remove = useCart((s) => s.remove);
  if (!useMounted()) return <section className="page-top"><h1>{en ? 'Your bag' : '購物袋'}</h1></section>;
  if (!items.length) {
    return (
      <section className="page-top">
        <h1>{en ? 'Your bag is empty' : '購物袋是空的'}</h1>
        <p><Link className="btn" href={`/${lang}/shop`}>{en ? 'Choose a jacket' : '選一件外套'}</Link></p>
      </section>
    );
  }
  const bag = resolveBag(items, fabrics, lang);
  return (
    <>
      <section className="page-top"><h1>{en ? 'Your bag' : '購物袋'}</h1></section>
      <div className="bag">
        <div>
          <BagLines lang={lang} bag={bag} onRemove={remove} />
          <p><Link href={`/${lang}/shop`}>{en ? 'Add another jacket' : '再選一件外套'}</Link></p>
        </div>
        <aside>
          <BagSum lang={lang} bag={bag} />
          {bag.blocked
            ? <button className="btn" disabled>{en ? 'Check out' : '結帳'}</button>
            : <Link className="btn" href={`/${lang}/checkout`}>{en ? 'Check out' : '結帳'}</Link>}
          <p className="hint">{en ? 'Cancel within 36 hours for a full refund.' : '三十六小時內取消，全額退款。'}</p>
        </aside>
      </div>
    </>
  );
}
