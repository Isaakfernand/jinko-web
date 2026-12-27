'use client';

import Link from 'next/link';
import {
  computePrice,
  fmt,
  silById,
  t,
  type FabricView,
  type Lang,
} from '@/lib/catalog';

interface Props {
  lang: Lang;
  fabrics: FabricView[];
}

// Looks are auto-generated from in-stock fabrics, shown on the default
// silhouette; the customer picks silhouette + size on the product page.
const DEFAULT_SIL = 'standing-collar';

export function CuratedGrid({ lang, fabrics }: Props) {
  const isEn = lang === 'en';
  const cur = isEn ? 'USD' : 'HKD';
  const sil = silById(DEFAULT_SIL);
  const items = fabrics.filter((f) => f.stock > 0);

  return (
    <>
      <div className="shop-toolbar">
        <div className="inner">
          <div className="group">
            <span>{isEn ? 'In season' : '本季'}</span>
          </div>
          <div className="right">
            <span>{items.length} {isEn ? 'cloths' : '款'}</span>
          </div>
        </div>
      </div>

      <div className="shop-grid">
        {items.map((f) => {
          const price = computePrice({ silhouette: DEFAULT_SIL, fabric: f.id, currency: cur, fabrics }).total;
          return (
            <Link
              key={f.id}
              className="shop-card"
              href={`/${lang}/jacket/${sil?.slug || DEFAULT_SIL}`}
            >
              <div
                className="photo"
                style={{ backgroundImage: `url(${f.image})`, position: 'relative' }}
              >
                {f.no && <span className="corner">№ {f.no}</span>}
              </div>
              <div className="body">
                <span className="kicker">{f.mill}{f.weight ? ` · ${f.weight} g` : ''}</span>
                <h3>{t(f.name, lang)}</h3>
                <div className="meta">{sil ? t(sil.short, lang) : ''}</div>
                <div className="foot">
                  <div className="price"><span className="from">{isEn ? 'from' : '起'}</span>{fmt(price, cur)}</div>
                  <div className="lead">{isEn ? '6–8 weeks' : '六至八週'}</div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}
