'use client';

import Image from 'next/image';
import { SIZES, computePrice, fmt, silById, t, type Lang } from '@/lib/catalog';
import type { CartItem } from '@/lib/cart';
import type { FabricRecord } from '@/lib/fabrics';
import { LININGS, fitChanges, settle } from '@/lib/terms';

/** Prices always come from the live cloth list, in the language's currency. */
export function resolveBag(items: CartItem[], fabrics: FabricRecord[], lang: Lang) {
  const cur = lang === 'en' ? ('USD' as const) : ('HKD' as const);
  const lines = items.map((it) => {
    const fab = fabrics.find((f) => f.id === it.fabric && f.stock > 0);
    const sil = silById(it.silhouette);
    return { it, fab, sil, price: fab && sil ? computePrice({ silhouette: it.silhouette, fabric: it.fabric, currency: cur, fabrics }).total : 0 };
  });
  return { cur, lines, blocked: lines.some((l) => !l.fab || !l.sil), sum: settle(lines.reduce((a, l) => a + l.price, 0)) };
}

export function BagLines({ lang, bag, onRemove }: { lang: Lang; bag: ReturnType<typeof resolveBag>; onRemove?: (id: string) => void }) {
  const en = lang === 'en';
  return (
    <ul className="bag-lines">
      {bag.lines.map(({ it, fab, sil, price }) => {
        const eu = SIZES.find((s) => s.num === it.size)?.eu;
        const lin = LININGS.find((l) => l.id === it.lining);
        const fit = fitChanges(it.size, it.measurements, lang);
        return (
          <li key={it.id}>
            {fab ? <Image src={fab.image} alt="" width={120} height={120} /> : <i className="gone" />}
            <div>
              <h2>{sil ? t(sil.name, lang) : it.silhouette}</h2>
              {fab
                ? <p>{fab.mill} {t(fab.name, lang)}<br />{en ? `Size ${it.size} (${eu})` : `尺碼 ${it.size}（${eu}）`}{lin && <><br />{en ? `${t(lin.name, lang)} lining` : `${t(lin.name, lang)}內裡`}</>}{fit.length > 0 && <><br />{fit.join(en ? ', ' : '、')}</>}</p>
                : <p className="warn">{en ? 'This cloth has sold out. Remove it to continue.' : '此布料已售完，請移除後繼續。'}</p>}
              {onRemove && <button type="button" className="link" onClick={() => onRemove(it.id)}>{en ? 'Remove' : '移除'}</button>}
            </div>
            <span className="price">{fab ? fmt(price, bag.cur) : ''}</span>
          </li>
        );
      })}
    </ul>
  );
}

export function BagSum({ lang, bag }: { lang: Lang; bag: ReturnType<typeof resolveBag> }) {
  const en = lang === 'en';
  const { sum, cur } = bag;
  const row = (k: string, v: string, c?: string) => <div className={c}><dt>{k}</dt><dd>{v}</dd></div>;
  return (
    <dl className="sum">
      {row(en ? 'Jackets' : '外套', fmt(sum.subtotal, cur))}
      {row(en ? 'DHL delivery' : 'DHL 運送', en ? 'Included' : '已包含')}
      {row(en ? 'Total' : '合計', fmt(sum.total, cur), 'sum-total')}
      {row(en ? 'Pay today, 30%' : '今日支付 30%', fmt(sum.deposit, cur), 'sum-today')}
      {row(en ? 'Pay when it is finished' : '完成後支付', fmt(sum.balance, cur))}
    </dl>
  );
}
