'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { RotateCcw, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import {
  SIZES,
  assetPath,
  computePrice,
  fabById,
  fmt,
  silById,
  t,
  type Lang,
} from '@/lib/catalog';
import { useCart } from '@/lib/cart';
import { strings } from '@/lib/i18n';
import type { FabricRecord } from '@/lib/fabrics';

const TAX_RATE = 0.05;

const CN_NUM = ['一', '二', '三', '四', '五', '六'];

const liningLabel = (l: string | null | undefined, lang: Lang): string => {
  const map: Record<string, { zh: string; en: string }> = {
    'navy-cupro': { zh: '深藍 Cupro', en: 'Navy Cupro' },
    'charcoal-cupro': { zh: '炭灰 Cupro', en: 'Charcoal Cupro' },
    'olive-cupro': { zh: '橄欖 Cupro', en: 'Olive Cupro' },
    'burgundy-cupro': { zh: '酒紅 Cupro', en: 'Burgundy Cupro' },
    'ecru-cupro': { zh: '本色 Cupro', en: 'Ecru Cupro' },
  };
  const k = l || 'navy-cupro';
  return (map[k] || map['navy-cupro'])[lang];
};

const sizeLabel = (n: number, lang: Lang): string => {
  const eu = SIZES.find((s) => s.num === n)?.eu || '';
  return lang === 'en'
    ? `${n} · ${eu} · per measurement #M-25871`
    : `${n} · ${eu} · 依量身單 #M-25871`;
};

export function CartBody({ lang, fabrics }: { lang: Lang; fabrics: FabricRecord[] }) {
  const c = strings(lang).cart;
  const cur = lang === 'en' ? 'USD' : 'HKD';
  const items = useCart((s) => s.items);
  const remove = useCart((s) => s.remove);
  const seed = useCart((s) => s.seedIfEmpty);

  useEffect(() => {
    seed();
  }, [seed]);

  // Price in the ACTIVE currency (recomputed from the catalog), so a HKD-added
  // item never shows its HKD number under a US$ label on the English site.
  const priceOf = (it: { silhouette: string; fabric: string }) =>
    computePrice({ silhouette: it.silhouette, fabric: it.fabric, currency: cur, fabrics }).total;
  const subtotal = items.reduce((s, i) => s + priceOf(i), 0);
  const tax = Math.round(subtotal * TAX_RATE);
  const total = subtotal + tax;
  const deposit = Math.round(total * 0.3);
  const balance = total - deposit;
  const isEmpty = items.length === 0;

  return (
    <div className="cart-wrap">
      <div className="cart-head">
        <div className="l">
          <span className="kicker">
            {lang === 'en' ? 'step one of two · select' : 'step one of two · 選擇'}
          </span>
          <h1>{c.title}</h1>
          <div className="sub">{c.subtitle}</div>
        </div>
        <div className="r">
          <span className="crumb active">{lang === 'en' ? 'Select' : '選擇'}</span>
          <span className="sep">·</span>
          <span className="crumb">{lang === 'en' ? 'Checkout' : '結帳'}</span>
        </div>
      </div>

      {isEmpty ? (
        <div className="cart-empty">
          <div className="ico">
            <ShoppingBag size={32} />
          </div>
          <h2>{c.emptyTitle}</h2>
          <p>{c.emptyBody}</p>
          <div className="actions">
            <Link className="btn btn-primary" href={`/${lang}/shop`}>
              {c.shopBtn} <span className="l">shop</span>
            </Link>
            <Link className="btn btn-secondary" href={`/${lang}/fabrics`}>
              {c.fabricsBtn} →
            </Link>
          </div>
        </div>
      ) : (
        <div className="cart-body">
          <main className="cart-main">
            <div>
              {items.map((it, idx) => {
                const sil = silById(it.silhouette);
                const liveFab = fabrics.find((f) => f.id === it.fabric);
                const catFab = fabById(it.fabric);
                // Resolve display fields with graceful fallback (live store →
                // static catalog → raw id). A cart line must NEVER be hidden:
                // hiding an unresolved item desynced the visible list from the
                // subtotal/count, leaving a phantom jacket that still added to
                // the total but had no Remove button. Now every counted item
                // is shown and removable.
                const fabName = liveFab ? t(liveFab.name, lang) : catFab ? t(catFab.name, lang) : it.fabric;
                const fabMill = liveFab?.mill ?? catFab?.mill ?? '';
                const fabWeight = liveFab?.weight ?? catFab?.weight ?? 0;
                const fabComp = liveFab ? t(liveFab.composition, lang) : catFab ? t(catFab.composition, lang) : '';
                const fabImage = liveFab ? liveFab.image : catFab ? assetPath(catFab.image) : '';
                const silShort = sil ? t(sil.short, lang) : it.silhouette;
                const silArche = sil ? `${sil.id} · ${t(sil.name, lang)}` : it.silhouette;
                const silSlug = sil ? sil.slug : '';
                const weightLabel = fabWeight ? `${fabWeight} g/m²` : '';
                const subBits = [silShort, fabMill, fabComp, weightLabel].filter(Boolean).join(' · ');
                const clothBits = [fabName, fabMill, weightLabel].filter(Boolean).join(' · ');
                const num = lang === 'en' ? String(idx + 1) : CN_NUM[idx] || String(idx + 1);
                return (
                  <div key={it.id} className="cart-line" data-id={it.id}>
                    <Link
                      className="img"
                      href={`/${lang}/jacket/${silSlug}`}
                      style={{ backgroundImage: `url(${fabImage})` }}
                      aria-label={fabName}
                    />
                    <div className="info">
                      <div className="meta-top">
                        <span className="kicker">
                          {silShort} · {fabName}
                        </span>
                        <span className="state">○ {num}</span>
                      </div>
                      <h2>
                        {fabName}
                        {silShort}
                      </h2>
                      <div className="sub">
                        {subBits}
                      </div>
                      <dl className="specs">
                        <div>
                          <dt>{lang === 'en' ? 'Cloth' : '布料'}</dt>
                          <dd>{clothBits}</dd>
                        </div>
                        <div>
                          <dt>{lang === 'en' ? 'Archetype' : '原型'}</dt>
                          <dd>{silArche}</dd>
                        </div>
                        <div>
                          <dt>{lang === 'en' ? 'Size' : '尺寸'}</dt>
                          <dd>{sizeLabel(it.size, lang)}</dd>
                        </div>
                        <div>
                          <dt>{lang === 'en' ? 'Lining' : '內襯'}</dt>
                          <dd>{liningLabel(it.lining, lang)}</dd>
                        </div>
                      </dl>
                      <div className="actions">
                        <Link className="link" href={`/${lang}/jacket/${silSlug}`}>
                          {lang === 'en' ? 'Edit details →' : '編輯細節 →'}
                        </Link>
                        <button
                          type="button"
                          className="link link-quiet"
                          onClick={() => {
                            const ok = window.confirm(
                              lang === 'en' ? 'Remove this jacket?' : '確定移除此件外套？'
                            );
                            if (ok) remove(it.id);
                          }}
                        >
                          {lang === 'en' ? 'Remove' : '移除'}
                        </button>
                      </div>
                    </div>
                    <div className="price-col">
                      <div className="price">{fmt(priceOf(it), cur)}</div>
                      <div className="lead">
                        {lang === 'en' ? '6–8 week lead time' : '預計 6–8 週交期'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="cart-cont">
              <Link className="link" href={`/${lang}/shop`}>
                ← {lang === 'en' ? 'Keep shopping for jackets' : '繼續挑選外套'}
              </Link>
              <span style={{ color: 'var(--ink-300)', margin: '0 12px' }}>·</span>
              <Link className="link" href={`/${lang}/fabrics`}>
                {lang === 'en' ? 'Browse all fabrics' : '瀏覽全部布料'}
              </Link>
            </div>

            <div className="cart-promise">
              <span className="kicker">
                {lang === 'en' ? 'our promise' : '本工房承諾 · our promise'}
              </span>
              <div className="grid">
                <div className="card">
                  <h4>{lang === 'en' ? 'Free swatches' : '免費寄送布樣'}</h4>
                  <p>
                    {lang === 'en'
                      ? 'Not sure about a cloth? Pick up to three swatches (10×10 cm) — we ship them free.'
                      : '不確定布料是否合意？可寄三塊布樣（10×10 公分）至府上，免費。'}
                  </p>
                </div>
                <div className="card">
                  <h4>{lang === 'en' ? 'One free alteration' : '免費修改一次'}</h4>
                  <p>
                    {lang === 'en'
                      ? 'Within fourteen days of delivery, any single adjustment — shoulder, sleeve, length, waist or collar — is on us.'
                      : '外套寄達後十四日內，肩、袖、衣長、腰、領圍任何一處不合，免費修改。'}
                  </p>
                </div>
                <div className="card">
                  <h4>{lang === 'en' ? 'Lifetime care' : '終身保養'}</h4>
                  <p>
                    {lang === 'en'
                      ? 'Buttons, lining and pocket repairs — for life. Your pattern stays with us, so the next jacket skips the measuring step.'
                      : '釦子、襯裡、口袋修補 — 終身免費。版型存於工房，日後再訂無需重量。'}
                  </p>
                </div>
              </div>
            </div>
          </main>

          <aside className="cart-side">
            <div className="summary">
              <h3>
                {c.summary} <span className="num">order summary</span>
              </h3>

              <div className="rows">
                <div className="row">
                  <span>{c.subtotal} · {items.length} {lang === 'en' ? 'items' : '件'}</span>
                  <span>{fmt(subtotal, cur)}</span>
                </div>
                <div className="row">
                  <span>{c.shipping}</span>
                  <span>{c.shippingFree}</span>
                </div>
                <div className="row">
                  <span>{c.tax}</span>
                  <span>{fmt(tax, cur)}</span>
                </div>
              </div>

              <div className="total">
                <span>{c.total}</span>
                <span>{fmt(total, cur)}</span>
              </div>

              <div className="deposit">
                <div className="d-top">
                  <span className="lbl">{c.todayPay}</span>
                  <span className="pct">{c.deposit}</span>
                </div>
                <div className="d-amt">{fmt(deposit, cur)}</div>
                <div className="d-bal">
                  <span>{c.balance}</span>
                  <span className="v">{fmt(balance, cur)}</span>
                </div>
                <p className="d-help">{c.balanceNote}</p>
              </div>

              <Link className="btn btn-primary cart-go" href={`/${lang}/checkout`}>
                {lang === 'en' ? 'Continue to checkout' : '前往結帳'} <span className="l">checkout</span>
              </Link>

              <div className="ship-meta">
                <div className="row">
                  <span>{lang === 'en' ? 'Ships to' : '寄送地區'}</span>
                  <span>{lang === 'en' ? 'Hong Kong · 3 days' : '香港 · 三日內'}</span>
                </div>
                <div className="row">
                  <span>{lang === 'en' ? 'Estimated ship date' : '預計寄出'}</span>
                  <span>{lang === 'en' ? 'Early July 2026' : '2026 · 七月初'}</span>
                </div>
                <div className="row">
                  <span>{lang === 'en' ? 'Alteration' : '包含修改'}</span>
                  <span>{lang === 'en' ? 'One · free' : '一次 · 免費'}</span>
                </div>
              </div>

              <div className="badges">
                <div className="bdg">
                  <ShieldCheck size={14} /> {lang === 'en' ? 'Encrypted checkout' : '加密結帳'}
                </div>
                <div className="bdg">
                  <Truck size={14} /> DHL Express
                </div>
                <div className="bdg">
                  <RotateCcw size={14} /> {lang === 'en' ? '14-day try-on' : '14 日試穿期'}
                </div>
              </div>
         
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
