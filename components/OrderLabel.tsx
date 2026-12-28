'use client';

/* The homepage hero. The page is the cloth; the order is a sentence woven
   into a label sewn onto it. Changing a word changes the cloth or the cut. */
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { SIZES, computePrice, fmt, t, type FabricView, type Lang } from '@/lib/catalog';
import { settle } from '@/lib/terms';

export interface Cut { id: string; slug: string; name: string; image: string }

interface Option { value: string; label: string }

function Word({ label, value, options, onChange }: { label: string; value: string; options: Option[]; onChange: (v: string) => void }) {
  // Keep the last word and its arrow together when the line wraps.
  const parts = (options.find((o) => o.value === value)?.label || '').split(' ');
  const last = parts.pop();
  return (
    <span className="word">
      <span aria-hidden="true">{parts.length > 0 && parts.join(' ') + ' '}<span className="tail">{last}</span></span>
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </span>
  );
}

export function OrderLabel({ lang, cuts, fabrics, window }: { lang: Lang; cuts: Cut[]; fabrics: FabricView[]; window: string }) {
  const en = lang === 'en';
  const cur = en ? 'USD' : 'HKD';
  const router = useRouter();
  const [cutId, setCut] = useState(cuts[0].id);
  // Open on the cloth the first gallery photograph is made in, while it is in stock.
  const [clothId, setCloth] = useState((fabrics.find((f) => f.name.en === 'Grey Stripe') || fabrics[0]).id);
  const [size, setSize] = useState('50');

  const cut = cuts.find((c) => c.id === cutId)!;
  const cloth = fabrics.find((f) => f.id === clothId)!;
  const price = computePrice({ silhouette: cutId, fabric: clothId, currency: cur, fabrics }).total;
  const { deposit } = settle(price);

  const cutWord = (
    <Word label={en ? 'Jacket' : '外套'} value={cutId} onChange={setCut}
      options={cuts.map((c) => ({ value: c.id, label: en && !/^[A-Z]-/.test(c.name) ? c.name.toLowerCase() : c.name }))} />
  );
  const clothWord = (
    <Word label={en ? 'Cloth' : '布料'} value={clothId} onChange={setCloth}
      options={fabrics.map((f) => ({ value: f.id, label: `${f.mill} ${en ? f.name.en.toLowerCase() : t(f.name, lang)}` }))} />
  );
  const sizeWord = (
    <Word label={en ? 'Size' : '尺碼'} value={size} onChange={setSize}
      options={SIZES.filter((s) => !s.oversize).map((s) => ({ value: String(s.num), label: `${s.num}\u00a0(${s.eu})` }))} />
  );

  return (
    <section className="bench">
      <div className="bench-cloth">
        <Image key={cloth.id} src={cloth.image} alt={`${cloth.mill} ${t(cloth.name, lang)}`} fill priority sizes="(max-width: 860px) 100vw, 66vw" />
      </div>
      <div className="bench-cut">
        <Image key={cut.id} src={cut.image} alt={cut.name} fill priority sizes="(max-width: 860px) 100vw, 34vw" />
      </div>
      <form className="label" onSubmit={(e) => { e.preventDefault(); router.push(`/${lang}/jacket/${cut.slug}?cloth=${encodeURIComponent(clothId)}&size=${size}`); }}>
        <h1>
          {en
            ? <>Make me a {cutWord} in {clothWord}, size {sizeWord}.</>
            : <>請為我做一件{cutWord}，用{clothWord}，尺碼{sizeWord}。</>}
        </h1>
        <p>
          {en
            ? <>{fmt(price, cur)}. Pay {fmt(deposit, cur)} today. Made in Japan, arriving {window}.</>
            : <>{fmt(price, cur)}。今日付 {fmt(deposit, cur)}，於日本製作，{window} 送達。</>}
        </p>
        <button className="btn btn-gold" type="submit">{en ? 'Order this jacket' : '訂這件外套'}</button>
        <small>{en ? 'The photograph shows the cut. Yours is made in the cloth you choose.' : '照片僅示範版型，您的外套以所選布料製作。'}</small>
      </form>
    </section>
  );
}
