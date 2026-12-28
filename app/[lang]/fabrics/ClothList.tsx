'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { SILHOUETTES, computePrice, fmt, t, type FabricView, type Lang } from '@/lib/catalog';
import { EMAIL } from '@/lib/terms';

const MAX = 3;

export function ClothList({ lang, fabrics }: { lang: Lang; fabrics: FabricView[] }) {
  const en = lang === 'en';
  const cur = en ? 'USD' : 'HKD';
  const [picks, setPicks] = useState<string[]>([]);
  const toggle = (id: string) => setPicks((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length < MAX ? [...p, id] : p));
  const names = picks.map((id) => fabrics.find((f) => f.id === id)!).map((f) => `${f.mill} ${t(f.name, lang)}`);
  const mail = `mailto:${EMAIL}?subject=${encodeURIComponent(en ? 'Swatch request' : '索取布樣')}&body=${encodeURIComponent(
    (en ? 'Please send me swatches of:\n' : '請寄給我以下布樣：\n') + names.map((n) => `- ${n}`).join('\n') + (en ? '\n\nName:\nPostal address:\n' : '\n\n姓名：\n郵寄地址：\n'))}`;

  return (
    <>
      {fabrics.map((f) => {
        const on = picks.includes(f.id);
        return (
          <article key={f.id} id={f.id} className="bolt">
            <div className="bolt-photo"><Image src={f.image} alt={`${f.mill} ${t(f.name, lang)}`} fill sizes="(max-width: 860px) 100vw, 66vw" /></div>
            <div className="bolt-text">
              <h2>{t(f.name, lang)}</h2>
              <dl>
                <dt>{en ? 'Mill' : '織造廠'}</dt><dd>{f.mill}{t(f.origin, lang) ? (en ? `, ${t(f.origin, lang)}` : `，${t(f.origin, lang)}`) : ''}</dd>
                {t(f.composition, lang) && <><dt>{en ? 'Fibre' : '成分'}</dt><dd>{t(f.composition, lang)}</dd></>}
                {f.weight > 0 && <><dt>{en ? 'Weight' : '重量'}</dt><dd>{f.weight} g/m²</dd></>}
                {t(f.season, lang) && <><dt>{en ? 'Wear it' : '季節'}</dt><dd>{t(f.season, lang)}</dd></>}
              </dl>
              <ul>
                {SILHOUETTES.map((s) => (
                  <li key={s.id}>
                    <Link href={`/${lang}/jacket/${s.slug}?cloth=${encodeURIComponent(f.id)}`}>
                      <span>{t(s.name, lang)}</span>
                      <span className="price">{fmt(computePrice({ silhouette: s.id, fabric: f.id, currency: cur, fabrics }).total, cur)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <label className="tick">
                <input type="checkbox" checked={on} disabled={!on && picks.length >= MAX} onChange={() => toggle(f.id)} />
                {en ? 'Send me a swatch' : '寄給我布樣'}
              </label>
            </div>
          </article>
        );
      })}
      {picks.length > 0 && (
        <div className="swatch-bar" role="status">
          <span>{en ? `${picks.length} of ${MAX}: ` : `已選 ${picks.length}／${MAX}：`}{names.join(en ? ', ' : '、')}</span>
          <a className="btn btn-gold" href={mail}>{en ? 'Email my request' : '以電郵索取'}</a>
        </div>
      )}
    </>
  );
}
