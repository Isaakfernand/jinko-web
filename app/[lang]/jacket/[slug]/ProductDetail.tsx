'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  SILHOUETTES,
  SIZES,
  assetPath,
  galleryImageSrc,
  computePrice,
  fmt,
  silById,
  t,
  type FabricView,
  type Lang,
} from '@/lib/catalog';
import { useCart } from '@/lib/cart';

/* Garment measurements in cm per size (chest / shoulder / sleeve / body length) */
const SIZE_MEASUREMENTS: Record<number, { chest: number; waist: number; shoulder: number; sleeve: number; length: number; hem: number }> = {
  44: { chest: 88,  waist: 76,  shoulder: 42.0, sleeve: 60, length: 68, hem: 90 },
  46: { chest: 92,  waist: 80,  shoulder: 43.5, sleeve: 61, length: 69, hem: 94 },
  48: { chest: 96,  waist: 84,  shoulder: 45.0, sleeve: 62, length: 70, hem: 98 },
  50: { chest: 100, waist: 88,  shoulder: 46.5, sleeve: 63, length: 71, hem: 102 },
  52: { chest: 104, waist: 92,  shoulder: 48.0, sleeve: 64, length: 72, hem: 106 },
  54: { chest: 108, waist: 96,  shoulder: 49.5, sleeve: 65, length: 73, hem: 110 },
  56: { chest: 112, waist: 100, shoulder: 51.0, sleeve: 66, length: 74, hem: 114 },
};

const ALT_IMAGES: Record<string, string[]> = {
  'standing-collar': ['model-standing-collar-1.jpg', 'model-standing-collar-2.jpg', 'finished-olive.jpg', 'craft-detail.jpg'],
  'm-65': ['model-detail-1.jpg', 'model-portrait-2.jpg', 'hero-atelier.jpg', 'craft-detail.jpg'],
  'bomber': ['worn-mandarin-jacket.png', 'model-standing-collar-2.jpg', 'craft-detail.jpg', 'hero-atelier.jpg'],
};

/* Lining is always Cupro — the customer only picks a colour. */
const LINING = [
  { id: 'navy-cupro', zh: '深藍 Cupro', en: 'Navy Cupro' },
  { id: 'charcoal-cupro', zh: '炭灰 Cupro', en: 'Charcoal Cupro' },
  { id: 'olive-cupro', zh: '橄欖 Cupro', en: 'Olive Cupro' },
  { id: 'burgundy-cupro', zh: '酒紅 Cupro', en: 'Burgundy Cupro' },
  { id: 'ecru-cupro', zh: '本色 Cupro', en: 'Ecru Cupro' },
];
const STEP_LABELS_ZH = ['原型', '布料', '尺寸', '配件'];
const STEP_LABELS_EN = ['Archetype', 'Fabric', 'Size', 'Details'];

type FitKey = 'chest' | 'waist' | 'shoulder' | 'sleeve' | 'length' | 'hem';
/* Rows ordered to match the numbered points (1–5) on the jacket diagram. */
const FIT_ROWS: { key: FitKey; zh: string; en: string }[] = [
  { key: 'shoulder', zh: '肩寬', en: 'Shoulder' }, // 1
  { key: 'chest', zh: '胸圍', en: 'Chest' },       // 2
  { key: 'waist', zh: '腰圍', en: 'Waist' },       // 3
  { key: 'sleeve', zh: '袖長', en: 'Sleeve' },     // 4
  { key: 'length', zh: '衣長', en: 'Length' },     // 5
  { key: 'hem', zh: '下擺', en: 'Hem' },           // 6
];
/* Each point's position on measure-jacket.png, as a % of the image box. */
const FIG_POINTS: { x: number; y: number }[] = [
  { x: 50, y: 9 },    // 1 shoulder
  { x: 50, y: 41 },   // 2 chest
  { x: 50, y: 59 },   // 3 waist
  { x: 10, y: 53 },   // 4 sleeve
  { x: 63, y: 54 },   // 5 length
  { x: 50, y: 91 },   // 6 hem
];

interface Props {
  lang: Lang;
  silhouetteId: string;
  fabrics: FabricView[];
  galleries?: Record<string, string[]>;
}

export function ProductDetail({ lang, silhouetteId, fabrics, galleries }: Props) {
  const sil = silById(silhouetteId)!;
  const isEn = lang === 'en';
  const cur = isEn ? 'USD' : 'HKD';
  const inStock = fabrics.filter((f) => f.stock > 0);
  const fabricStock = (id: string) => fabrics.find((f) => f.id === id)?.stock ?? 0;

  const [fabricId, setFabricId] = useState(inStock[0]?.id || '');
  const [silId, setSilId] = useState(silhouetteId);
  const [size, setSize] = useState<number>(50);
  const [gallery, setGallery] = useState<number>(0);
  const [toast, setToast] = useState<string | null>(null);
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [lining, setLining] = useState('navy-cupro');
  const [fit, setFit] = useState<Record<FitKey, number>>({ ...SIZE_MEASUREMENTS[50] });
  const [activeRow, setActiveRow] = useState<FitKey | null>(null);
  const bump = (key: FitKey, delta: number) =>
    setFit((f) => ({ ...f, [key]: Math.max(0, Math.round((f[key] + delta) * 2) / 2) }));

  const add = useCart((s) => s.add);

  const fab = fabrics.find((f) => f.id === fabricId) || inStock[0];
  const currentSil = silById(silId)!;
  const price = useMemo(
    () => computePrice({ silhouette: silId, fabric: fabricId, currency: cur, fabrics }),
    [silId, fabricId, cur, fabrics]
  );
  const selectedSoldOut = fabricStock(fabricId) <= 0;

  if (inStock.length === 0 || !fab) {
    return (
      <div style={{ maxWidth: 720, margin: '0 auto', padding: '96px 24px', textAlign: 'center', fontFamily: 'var(--font-body)', color: 'var(--ink-700)' }}>
        {isEn ? 'No fabrics are in stock right now — please check back soon.' : '目前沒有可選的布料 — 請稍後再回來。'}
      </div>
    );
  }

  const images =
    (galleries && galleries[silId] && galleries[silId].length > 0
      ? galleries[silId]
      : ALT_IMAGES[silId]) || ['model-portrait-1.jpg'];

  // Append the selected fabric's swatch so customers can view the cloth itself.
  const galleryImages = fab?.image ? [...images, fab.image] : images;
  const fabricThumbIndex = images.length;

  const handleReserve = () => {
    if (selectedSoldOut) {
      setToast(isEn ? 'This cloth is reserved. Pick a different fabric.' : '此布料已預訂。請改選其他布料。');
      setTimeout(() => setToast(null), 2800);
      return;
    }
    add({ silhouette: silId, fabric: fabricId, size, lining, measurements: fit, currency: cur, price: price.total, deposit: price.deposit });
    window.location.href = `/${lang}/cart`;
  };

  return (
    <>
      <main className="container">
        <div className="breadcrumbs">
          <Link href={`/${lang}/shop`}>{isEn ? 'Jackets' : '外套'}</Link>
          <span className="sep">/</span>
          <Link href={`/${lang}/jacket/${sil.slug}`}>{sil.id}</Link>
          <span className="sep">/</span>
          <span className="current">{t(fab.name, lang)}</span>
        </div>

        <div className="product-grid">
          <div className="gallery">
            <div className="gallery-hero" style={{ backgroundImage: `url(${galleryImageSrc(galleryImages[gallery] || galleryImages[0])})` }}>
              <div className="badge">{isEn ? 'In season' : '本季選'}</div>
            </div>
            {galleryImages.length > 1 && (
              <div className="gallery-thumbs">
                {galleryImages.map((img, i) => (
                  <button
                    key={img}
                    type="button"
                    className={'thumb' + (i === gallery ? ' active' : '')}
                    onClick={() => setGallery(i)}
                    style={{ backgroundImage: `url(${galleryImageSrc(img)})` }}
                    aria-label={`Image ${i + 1}`}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="info-col">
            <div className="title-block">
              <div className="meta">AW 26 · semi-order</div>
              <h1>{t(fab.name, lang)}{t(sil.short, lang)}</h1>
              <div className="sub">{fab.name.en.toLowerCase()} · {sil.latin}</div>
            </div>

            <div className="price-row">
              <span className="price">{fmt(price.total, cur)}</span>
              <span className="currency">{cur}</span>
              <span className="deposit-tag">
                {isEn ? `Deposit 30 % · ${fmt(price.deposit, cur)}` : `訂金 30 % · ${fmt(price.deposit, cur)}`}
              </span>
            </div>

            <div className="config-steps" style={{ display: 'flex', margin: '4px 0 24px', borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)' }}>
              {(isEn ? STEP_LABELS_EN : STEP_LABELS_ZH).map((label, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => i < step && setStep(i as 0 | 1 | 2 | 3)}
                  style={{
                    flex: 1, padding: '12px 4px', background: 'none', border: 'none',
                    borderBottom: i === step ? '2px solid var(--ink-900)' : '2px solid transparent',
                    cursor: i < step ? 'pointer' : 'default',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
                    color: i === step ? 'var(--ink-900)' : i < step ? 'var(--ink-500)' : 'var(--ink-300)',
                  }}
                >
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.1em' }}>○ {i + 1}</span>
                  <span style={{ fontFamily: 'var(--font-body)', fontSize: 13 }}>{label}</span>
                </button>
              ))}
            </div>

            <div className="section" style={{ display: step === 1 ? undefined : 'none' }}>
              <div className="head">
                <div className="label">{isEn ? 'Cloth' : '布料'} <span className="latin">fabric</span></div>
                <div className="selected">{t(fab.name, lang)} · {fab.mill}</div>
              </div>
              <div className="fabric-picker">
                {inStock.map((f) => {
                  const out = fabricStock(f.id) <= 0;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      className={'fab' + (f.id === fabricId ? ' active' : '') + (out ? ' sold-out' : '')}
                      onClick={() => { setFabricId(f.id); setGallery(fabricThumbIndex); }}
                      style={out ? { opacity: 0.55 } : undefined}
                      title={out ? (isEn ? `${t(f.name, lang)} · sold out` : `${t(f.name, lang)} · 售完`) : `${t(f.name, lang)} · ${f.mill}`}
                    >
                      <div
                        className="sw"
                        style={{
                          backgroundImage: `url(${f.image})`,
                          filter: out ? 'grayscale(0.7)' : undefined,
                        }}
                      />
                      <div className="meta">
                        <span className="n">
                          {t(f.name, lang)}
                          {out && (
                            <span style={{
                              fontFamily: 'var(--font-mono)',
                              fontSize: 9,
                              letterSpacing: '0.14em',
                              textTransform: 'uppercase',
                              marginLeft: 6,
                              color: 'var(--ink-300)',
                            }}>
                              · {isEn ? 'sold out' : '售完'}
                            </span>
                          )}
                        </span>
                        <span className="m">{f.mill}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="section" style={{ display: step === 0 ? undefined : 'none' }}>
              <div className="head">
                <div className="label">{isEn ? 'Archetype' : '原型'}</div>
                <div className="selected">{t(currentSil.name, lang)}</div>
              </div>
              <div className="silhouette-picker">
                {SILHOUETTES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={'sil' + (s.id === silId ? ' active' : '')}
                    onClick={() => setSilId(s.id)}
                  >
                    <div className="n">{s.id} · {t(s.short, lang)}</div>
                    <div className="latin">{s.latin}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="section" style={{ display: step === 2 ? undefined : 'none' }}>
              <div className="head">
                <div className="label">{isEn ? 'Size' : '尺寸'}</div>
                <div className="selected">{size} · {SIZES.find((s) => s.num === size)?.eu}</div>
              </div>
              <div className="size-block">
                {SIZES.map((s) => (
                  <button
                    key={s.num}
                    type="button"
                    className={'sz' + (s.num === size ? ' active' : '') + (s.oversize ? ' disabled' : '')}
                    disabled={s.oversize}
                    onClick={() => { if (!s.oversize) { setSize(s.num); setFit({ ...SIZE_MEASUREMENTS[s.num] }); } }}
                  >
                    <div className="num">{s.num}</div>
                    <div className="eu">{s.eu}</div>
                  </button>
                ))}
              </div>

              {/* Adjustable garment measurements — nudge any line to fine-tune */}
              <div className="size-guide">
                <div className="size-guide__title">
                  {isEn ? `Size ${size} — adjust garment measurements` : `${size} 號 — 成衣尺寸（可微調）`}
                </div>
                <div className="size-guide__grid">
                  {FIT_ROWS.map((r, i) => {
                    const std = SIZE_MEASUREMENTS[size][r.key];
                    const d = Math.round((fit[r.key] - std) * 10) / 10;
                    const on = activeRow === r.key;
                    return (
                      <div key={r.key} className="size-guide__row" style={{ alignItems: 'center', background: on ? 'rgba(0, 0, 0, 0.12)' : undefined, borderRadius: 3 }}>
                        <span className="size-guide__label" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 18, height: 18, borderRadius: '50%', border: `1px solid ${on ? 'var(--gold, #1A1A1A)' : 'var(--ink-300)'}`, fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-500)' }}>{i + 1}</span>
                          {isEn ? r.en : r.zh}
                        </span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                          <button
                            type="button"
                            aria-label={`decrease ${r.en}`}
                            onClick={() => bump(r.key, -0.5)}
                            style={{ width: 24, height: 24, borderRadius: 2, border: '1px solid var(--line-strong)', background: 'none', cursor: 'pointer', lineHeight: 1, fontSize: 15 }}
                          >−</button>
                          <span className="size-guide__val" style={{ minWidth: 70, textAlign: 'right' }}>
                            {fit[r.key]} cm
                            {d !== 0 && (
                              <span style={{ color: 'var(--gold, #1A1A1A)', fontSize: 11, marginLeft: 4 }}>{d > 0 ? `+${d}` : d}</span>
                            )}
                          </span>
                          <button
                            type="button"
                            aria-label={`increase ${r.en}`}
                            onClick={() => bump(r.key, 0.5)}
                            style={{ width: 24, height: 24, borderRadius: 2, border: '1px solid var(--line-strong)', background: 'none', cursor: 'pointer', lineHeight: 1, fontSize: 15 }}
                          >+</button>
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="size-guide__note">
                  {isEn
                    ? 'Standard garment measurements — nudge any line ±0.5 cm to fine-tune. These are garment, not body, measurements (chest runs 8–12 cm over body).'
                    : '以上為標準成衣尺寸，可逐項微調（每次 ±0.5 cm）。此為成衣尺寸而非身圍，胸圍通常較身圍寬 8–12 cm。'}
                </div>
              </div>

              <div style={{ marginTop: 28, display: 'flex', justifyContent: 'center' }}>
                <div style={{ position: 'relative', width: '100%', maxWidth: 340 }}>
                  <img
                    src="/assets/measure-jacket.png"
                    alt={isEn ? 'Garment measurement points' : '成衣量度示意圖'}
                    style={{ display: 'block', width: '100%', height: 'auto' }}
                    draggable={false}
                  />
                  {FIT_ROWS.map((r, i) => {
                    const p = FIG_POINTS[i];
                    const on = activeRow === r.key;
                    return (
                      <button
                        key={r.key}
                        type="button"
                        aria-label={isEn ? r.en : r.zh}
                        onClick={() => setActiveRow((cur) => (cur === r.key ? null : r.key))}
                        style={{
                          position: 'absolute', left: `${p.x}%`, top: `${p.y}%`,
                          transform: 'translate(-50%, -50%)',
                          width: 30, height: 30, borderRadius: '50%', padding: 0, cursor: 'pointer',
                          background: on ? 'rgba(0, 0, 0, 0.25)' : 'transparent',
                          border: on ? '2px solid var(--gold, #1A1A1A)' : '2px solid transparent',
                          transition: 'background .15s ease, border-color .15s ease',
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="section" style={{ display: step === 3 ? undefined : 'none' }}>
              <div className="head">
                <div className="label">{isEn ? 'Lining · Cupro' : '內襯 · Cupro'} <span className="latin">colour</span></div>
                <div className="selected">{isEn ? LINING.find((l) => l.id === lining)?.en : LINING.find((l) => l.id === lining)?.zh}</div>
              </div>
              <div className="silhouette-picker">
                {LINING.map((l) => (
                  <button key={l.id} type="button" className={'sil' + (l.id === lining ? ' active' : '')} onClick={() => setLining(l.id)}>
                    <div className="n">{isEn ? l.en : l.zh}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      <div className="reserve-bar">
        <div className="inner">
          <div className="l">
            <div className="t">{t(fab.name, lang)}{t(currentSil.short, lang)} · {fmt(price.total, cur)}</div>
            <div className="d">
              {isEn ? `Step ${step + 1} of 4 · ${STEP_LABELS_EN[step]}` : `第 ${step + 1} / 4 步 · ${STEP_LABELS_ZH[step]}`}
            </div>
          </div>
          <div className="r" style={{ display: 'flex', gap: 12 }}>
            {step > 0 && (
              <button type="button" className="btn btn-ghost" onClick={() => setStep((step - 1) as 0 | 1 | 2 | 3)}>
                {isEn ? 'Back' : '上一步'}
              </button>
            )}
            {step < 3 ? (
              <button type="button" className="btn btn-primary" onClick={() => setStep((step + 1) as 0 | 1 | 2 | 3)}>
                {isEn ? 'Next' : '下一步'}
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={handleReserve}>
                {isEn ? 'Add to bag' : '加入訂製清單'}
              </button>
            )}
          </div>
        </div>
      </div>

      {toast && (
        <div style={{
          position: 'fixed', bottom: 88, left: '50%', transform: 'translateX(-50%)',
          background: '#0A0A0A', color: '#FFFFFF',
          borderRadius: 4, padding: '12px 24px',
          fontSize: 13,
          zIndex: 200,
        }}>
          {toast}
        </div>
      )}
    </>
  );
}
