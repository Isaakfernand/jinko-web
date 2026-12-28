'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { SILHOUETTES, SIZES, computePrice, fmt, silById, t, type FabricView, type Lang } from '@/lib/catalog';
import { campaignImage, campaignNote } from '@/lib/campaign';
import { useCart } from '@/lib/cart';
import { EMAIL, FIT, FIT_RANGE, LININGS, STANDARD, fitChanges, settle, type FitKey } from '@/lib/terms';

interface Props { lang: Lang; silId: string; fabrics: FabricView[]; photos: string[]; cloth: string; startSize: number }

export function Builder({ lang, silId, fabrics, photos, cloth: startCloth, startSize }: Props) {
  const en = lang === 'en';
  const cur = en ? 'USD' : 'HKD';
  const sil = silById(silId)!;
  const router = useRouter();
  const add = useCart((s) => s.add);
  const [clothId, setCloth] = useState(startCloth);
  const [size, setSize] = useState(startSize);
  const [fit, setFit] = useState<Record<FitKey, number>>({ ...STANDARD[startSize] });
  const [lining, setLining] = useState(LININGS[0].id);

  const cloth = fabrics.find((f) => f.id === clothId)!;
  const price = computePrice({ silhouette: silId, fabric: clothId, currency: cur, fabrics }).total;
  const s = settle(price);
  const changes = fitChanges(size, fit, lang);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    add({ silhouette: silId, fabric: clothId, size, lining, measurements: fit, currency: cur, price, deposit: s.deposit });
    router.push(`/${lang}/cart`);
  };

  return (
    <div className="build">
      <div className="build-photos">
        <figure className="wide">
          <Image key={cloth.id} src={cloth.image} alt={`${cloth.mill} ${t(cloth.name, lang)}`} fill priority sizes="(max-width: 860px) 100vw, 58vw" />
        </figure>
        <figure className="wide tall">
          <Image src={campaignImage(silId)} alt={t(sil.name, lang)} fill sizes="(max-width: 860px) 100vw, 58vw" priority />
        </figure>
        <p className="image-note">{campaignNote(lang)}</p>
        {photos.slice(0, 4).map((p, i) => (
          <figure key={p} className={i === 0 && Math.min(photos.length, 4) % 2 ? 'wide tall' : ''}>
            <Image src={p} alt={t(sil.name, lang)} fill sizes="(max-width: 860px) 100vw, 58vw" />
          </figure>
        ))}
        <p>{en ? 'Photographs show the cut. Yours is made in the cloth you choose.' : '照片僅示範版型，您的外套以所選布料製作。'}</p>
      </div>

      <form className="build-form" onSubmit={submit}>
        <h1>{t(sil.name, lang)}</h1>
        <p className="build-lead">{t(sil.tagline, lang)}</p>
        <p className="build-others">
          {en ? 'Other cuts: ' : '其他款式：'}
          {SILHOUETTES.filter((x) => x.id !== silId).map((x, i) => (
            <span key={x.id}>{i > 0 && (en ? ', ' : '、')}<Link href={`/${lang}/jacket/${x.slug}?cloth=${encodeURIComponent(clothId)}&size=${size}`}>{t(x.name, lang)}</Link></span>
          ))}
        </p>

        <fieldset>
          <legend>{en ? 'Cloth' : '布料'}</legend>
          <div className="pick-cloth">
            {fabrics.map((f) => {
              const p = computePrice({ silhouette: silId, fabric: f.id, currency: cur, fabrics }).total;
              return (
                <label key={f.id}>
                  <input type="radio" name="cloth" value={f.id} checked={f.id === clothId} onChange={() => setCloth(f.id)} />
                  <Image src={f.image} alt="" width={88} height={88} />
                  <span><b>{t(f.name, lang)}</b><br />{f.mill}{f.weight ? (en ? `, ${f.weight} g` : `，${f.weight} 克`) : ''}<br />{fmt(p, cur)}</span>
                </label>
              );
            })}
          </div>
          <p className="hint">{en ? 'Want to feel it first? ' : '想先摸摸看？'}<Link href={`/${lang}/fabrics`}>{en ? 'Ask for free swatches' : '索取免費布樣'}</Link></p>
        </fieldset>

        <fieldset>
          <legend>{en ? 'Size' : '尺碼'}</legend>
          <div className="pick-size">
            {SIZES.filter((x) => !x.oversize).map((x) => (
              <label key={x.num}>
                <input type="radio" name="size" value={x.num} checked={x.num === size} onChange={() => { setSize(x.num); setFit({ ...STANDARD[x.num] }); }} />
                <span>{x.num}<small>{x.eu}</small></span>
              </label>
            ))}
          </div>
          <p className="hint">
            {en ? `Chest of the finished jacket: ${STANDARD[size].chest} cm. That is usually 8 to 12 cm more than your own chest. ` : `成衣胸圍 ${STANDARD[size].chest} 公分，通常比您的身體胸圍多 8 至 12 公分。`}
            {en ? 'Need larger? ' : '需要更大尺碼？'}<a href={`mailto:${EMAIL}`}>{en ? 'Email us' : '來信詢問'}</a>
          </p>

          <details className="fit">
            <summary>{en ? 'Adjust the fit' : '調整合身度'}{changes.length > 0 && <em>{changes.join(en ? ', ' : '、')}</em>}</summary>
            <div className="fit-body">
              <Image src="/assets/measure-jacket.png" alt={en ? 'Jacket drawing: 1 shoulder, 2 chest, 3 sleeve, 4 length, 5 hem' : '外套量度圖：1 肩寬、2 胸圍、3 袖長、4 衣長、5 下擺'} width={300} height={402} />
              <div>
                {FIT.map((f, i) => {
                  const std = STANDARD[size][f.key];
                  return (
                    <label key={f.key} className="fit-line">
                      <span>{i < 5 ? `${i + 1}. ` : ''}{t(f.name, lang)}</span>
                      <output>{fit[f.key]} cm</output>
                      <input type="range" min={std - FIT_RANGE} max={std + FIT_RANGE} step={0.5} value={fit[f.key]}
                        aria-valuetext={`${fit[f.key]} cm`}
                        onChange={(e) => setFit((v) => ({ ...v, [f.key]: Number(e.target.value) }))} />
                    </label>
                  );
                })}
                <button type="button" className="link" disabled={!changes.length} onClick={() => setFit({ ...STANDARD[size] })}>{en ? 'Back to standard' : '回復標準尺寸'}</button>
              </div>
            </div>
          </details>
        </fieldset>

        <fieldset>
          <legend>{en ? 'Lining' : '內裡'}</legend>
          <div className="pick-lining">
            {LININGS.map((l) => (
              <label key={l.id}>
                <input type="radio" name="lining" value={l.id} checked={l.id === lining} onChange={() => setLining(l.id)} />
                <i style={{ background: l.hex }} /><span>{t(l.name, lang)}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="build-total">
          <p><b>{en ? `${fmt(s.deposit, cur)} today` : `今日付 ${fmt(s.deposit, cur)}`}</b>
            <span>{en ? `then ${fmt(s.balance, cur)} when it is finished. ${fmt(s.total, cur)} in all.` : `完成後付 ${fmt(s.balance, cur)}。合共 ${fmt(s.total, cur)}。`}</span></p>
          <button className="btn" type="submit">{en ? 'Add to bag' : '加入購物袋'}</button>
        </div>
      </form>
    </div>
  );
}
