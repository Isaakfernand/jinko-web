'use client';

import { useMemo, useState } from 'react';
import {
  fmt,
  t,
  type FabricView,
  type Lang,
} from '@/lib/catalog';

interface Props {
  lang: Lang;
  fabrics: FabricView[];
}

const MILLS = ['All', 'Loro Piana', 'Drapers', 'VBC', 'Vitale Barberis', 'Solbiati'];
const SEASONS_ZH = ['全部', '春夏', '三季', '秋冬', '冬季', '夏季'];
const SEASONS_EN = ['All', 'Spring/Summer', 'Three seasons', 'Autumn/Winter', 'Winter', 'Summer'];
const MAX_PICKS = 3;

export function FabricLibrary({ lang, fabrics }: Props) {
  const [mill, setMill] = useState('All');
  const [season, setSeason] = useState(lang === 'en' ? 'All' : '全部');
  const [picks, setPicks] = useState<string[]>([]);
  const isEn = lang === 'en';
  const cur = isEn ? 'USD' : 'HKD';
  const baseFrom = isEn ? 895 : 6980;
  const seasons = isEn ? SEASONS_EN : SEASONS_ZH;

  const items = useMemo(() => {
    return fabrics.filter((f) => {
      const millOk = mill === 'All' || f.mill === mill;
      const seasonOk =
        season === 'All' || season === '全部'
          ? true
          : (isEn ? f.season.en === season : f.season.zh === season);
      return f.stock > 0 && millOk && seasonOk;
    });
  }, [mill, season, isEn, fabrics]);

  const togglePick = (id: string) => {
    setPicks((cur) => {
      if (cur.includes(id)) return cur.filter((p) => p !== id);
      if (cur.length >= MAX_PICKS) return cur;
      return [...cur, id];
    });
  };

  return (
    <>
      <div className="fl-toolbar">
        <div className="inner">
          <div className="group">
            <span>{isEn ? 'Mill' : '織造'}</span>
            {MILLS.map((m) => (
              <button
                key={m}
                type="button"
                className={'chip' + (mill === m ? ' active' : '')}
                onClick={() => setMill(m)}
              >
                {m === 'All' ? (isEn ? 'All' : '全部') : m}
              </button>
            ))}
          </div>
          <div className="group">
            <span>{isEn ? 'Season' : '季別'}</span>
            {seasons.map((s) => (
              <button
                key={s}
                type="button"
                className={'chip' + (season === s ? ' active' : '')}
                onClick={() => setSeason(s)}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="right">
            <span className="count">{items.length} {isEn ? 'cloths' : '款'}</span>
          </div>
        </div>
      </div>

      <div className="fl-grid">
        {items.map((f) => {
          const picked = picks.includes(f.id);
          const stockQty = f.stock;
          const soldOut = stockQty <= 0;
          const d = f.delta[cur];
          const deltaTxt = d === 0
            ? (isEn ? 'base' : '基準')
            : (d > 0 ? `+ ${d.toLocaleString()}` : `− ${Math.abs(d).toLocaleString()}`);
          return (
            <article
              key={f.id}
              id={f.id}
              className={'fl-card' + (picked ? ' picked' : '') + (soldOut ? ' sold-out' : '')}
              style={soldOut ? { opacity: 0.7 } : undefined}
            >
              <div
                className="photo"
                style={{
                  backgroundImage: `url(${f.image})`,
                  filter: soldOut ? 'grayscale(0.6)' : undefined,
                }}
              >
                <span className="num">№ {f.no}</span>
                {soldOut ? (
                  <span className="tag" style={{ background: 'var(--indigo-900)', color: 'var(--natural-100)' }}>
                    {isEn ? 'Reserved · sold out' : '已預訂 · 售完'}
                  </span>
                ) : null}
              </div>
              <div className="body">
                <h3>{t(f.name, lang)}</h3>
                <div className="latin">{f.name.en.toLowerCase()}</div>
                <div className="specs">
                  <div className="row"><span className="k">{isEn ? 'Mill' : '織造'}</span><span className="v">{f.mill} · {t(f.origin, lang)}</span></div>
                  <div className="row"><span className="k">{isEn ? 'Weight' : '克重'}</span><span className="v">{f.weight} g/m²</span></div>
                  <div className="row"><span className="k">{isEn ? 'Composition' : '成分'}</span><span className="v">{t(f.composition, lang)}</span></div>
                  <div className="row"><span className="k">{isEn ? 'Season' : '季別'}</span><span className="v">{t(f.season, lang)}</span></div>
                </div>
                <div className="foot">
                  <span className="price">
                    {fmt(baseFrom, cur)}<span className="delta"> {deltaTxt}</span>
                  </span>
                  <button
                    type="button"
                    className="swatch-btn"
                    onClick={() => !soldOut && togglePick(f.id)}
                    disabled={soldOut}
                    style={soldOut ? { opacity: 0.5, cursor: 'not-allowed' } : undefined}
                  >
                    {soldOut ? (isEn ? 'Sold out' : '已售完') : picked ? (isEn ? 'Selected ✓' : '已選 ✓') : (isEn ? 'Send a swatch →' : '寄送布樣 →')}
                  </button>
                </div>
                <div style={{
                  padding: '8px 0 0',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 10,
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  color: soldOut ? 'var(--ink-300)' : 'var(--ink-500)',
                }}>
                  {soldOut ? (isEn ? 'reserved · 0 m on hand' : '無存貨') : (isEn ? `${stockQty} m available` : `存貨 ${stockQty} 公尺`)}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="fl-swatch-bar">
        <div className="l">
          {isEn ? 'Your swatches' : '您的布樣'}<br />
          <span className="sub">{picks.length} of {MAX_PICKS} selected</span>
        </div>
        <div className="picks">
          {picks.map((id) => {
            const f = fabrics.find((x) => x.id === id);
            if (!f) return null;
            return <div key={id} className="pick" style={{ backgroundImage: `url(${f.image})` }} />;
          })}
        </div>
        <div className="right">
          <button type="button" className="btn btn-ghost" onClick={() => setPicks([])} disabled={picks.length === 0}>
            {isEn ? 'Clear' : '清空'}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={picks.length === 0}
            onClick={() => alert(isEn ? `Swatch request for ${picks.length} cloth(s)` : `${picks.length} 塊布樣`)}
          >
            {isEn ? 'Ship to me' : '寄送至府上'}
          </button>
        </div>
      </div>
    </>
  );
}
