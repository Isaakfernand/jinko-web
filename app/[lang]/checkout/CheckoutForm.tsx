'use client';

/**
 * Checkout — collects contact + shipping.
 *
 * If Stripe is configured (NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY set), the
 * "pay deposit" button POSTs to /api/checkout, which returns a hosted
 * Stripe Checkout URL we redirect to; the order is finalized by the
 * webhook after the deposit clears. Otherwise it falls back to
 * /api/orders, which reserves stock without payment.
 */

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  assetPath,
  computePrice,
  fabById,
  fmt,
  silById,
  t,
  type Lang,
} from '@/lib/catalog';
import { useCart } from '@/lib/cart';
import { useMeasure, filledCount } from '@/lib/measurements';
import type { FabricRecord } from '@/lib/fabrics';

const STRIPE_ON = Boolean(
  process.env.NEXT_PUBLIC_JINKO_STRIPE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
);

interface OrderResult {
  ok: boolean;
  /** true when a Stripe deposit was paid (vs. a no-payment reservation). */
  paid?: boolean;
  orderId?: string;
  error?: string;
}

type Region = 'jp' | 'hk' | 'other';

const REGIONS: { value: Region; zh: string; en: string }[] = [
  { value: 'hk', zh: '香港', en: 'Hong Kong' },
  { value: 'jp', zh: '日本', en: 'Japan' },
  { value: 'other', zh: '其他', en: 'Other' },
];

const TAX_RATE = 0.05;

export function CheckoutForm({ lang, fabrics }: { lang: Lang; fabrics: FabricRecord[] }) {
  const items = useCart((s) => s.items);
  const seed = useCart((s) => s.seedIfEmpty);
  const clearCart = useCart((s) => s.clear);
  const measureMethod = useMeasure((s) => s.method);
  const measureBody = useMeasure((s) => s.body);
  const measureJacket = useMeasure((s) => s.jacket);
  const measureValues = measureMethod === 'jacket' ? measureJacket : measureBody;
  const measureCount = filledCount(measureValues);
  const cur = lang === 'en' ? 'USD' : 'HKD';
  const [region, setRegion] = useState<Region>('hk');
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<OrderResult | null>(null);
  const [form, setForm] = useState({
    email: '', name: '', phone: '',
    recipient: '', postal: '', city: '',
    address1: '', address2: '', notes: '',
  });

  useEffect(() => { seed(); }, [seed]);

  // If an order fails, the error banner is at the top of the form — scroll to
  // it so a failure is never invisible (which reads as "the button did nothing").
  useEffect(() => {
    if (result && !result.ok && typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [result]);

  const isEn = lang === 'en';
  // Price each line in the ACTIVE currency (recomputed from the catalog), not
  // the value stored at add-time — otherwise a HKD-added item shows its HKD
  // number with a US$ label (and mismatches what the server actually charges).
  const priceOf = (it: { silhouette: string; fabric: string }) =>
    computePrice({ silhouette: it.silhouette, fabric: it.fabric, currency: cur, fabrics }).total;
  const subtotal = items.reduce((s, i) => s + priceOf(i), 0);
  const tax = Math.round(subtotal * TAX_RATE);
  const total = subtotal + tax;
  const deposit = Math.round(total * 0.3);

  const setField = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const requiredFilled =
    form.email.trim() && form.name.trim() && form.phone.trim() &&
    form.recipient.trim() && form.postal.trim() && form.city.trim() &&
    form.address1.trim();

  // What's still stopping the pay button — shown as a hint so a disabled
  // button is never a silent mystery.
  const missing: string[] = [];
  if (!form.email.trim()) missing.push(isEn ? 'email' : '電郵');
  if (!form.name.trim()) missing.push(isEn ? 'name' : '姓名');
  if (!form.phone.trim()) missing.push(isEn ? 'phone' : '電話');
  if (!form.recipient.trim()) missing.push(isEn ? 'recipient' : '收件人');
  if (!form.postal.trim()) missing.push(isEn ? 'postal code' : '郵遞區號');
  if (!form.city.trim()) missing.push(isEn ? 'city' : '縣市');
  if (!form.address1.trim()) missing.push(isEn ? 'address' : '地址');
  if (!agreed) missing.push(isEn ? 'agree to the terms' : '同意條款');
  const notReady = !agreed || !requiredFilled || items.length === 0;

  const submitOrder = async () => {
    setSubmitting(true);
    setResult(null);
    try {
      const res = await fetch(STRIPE_ON ? '/api/checkout' : '/api/orders', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          items: items.map((i) => ({
            silhouette: i.silhouette,
            fabric: i.fabric,
            size: i.size,
          })),
          contact: { email: form.email, name: form.name, phone: form.phone },
          shipping: {
            region,
            recipient: form.recipient,
            postal: form.postal,
            city: form.city,
            address1: form.address1,
            address2: form.address2,
            notes: form.notes,
          },
          currency: cur,
          lang,
          measurements: measureCount > 0 ? { method: measureMethod, values: measureValues } : undefined,
        }),
      });
      const data = await res.json();
      if (STRIPE_ON) {
        if (res.ok && data.url) {
          window.location.href = data.url; // → Stripe hosted checkout
          return;
        }
        setResult({ ok: false, error: data.error || `request failed (${res.status})` });
      } else if (res.ok && data.ok) {
        setResult({ ok: true, orderId: data.orderId });
        clearCart();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setResult({ ok: false, error: data.error || `request failed (${res.status})` });
      }
    } catch (err) {
      setResult({ ok: false, error: err instanceof Error ? err.message : 'network error' });
    } finally {
      setSubmitting(false);
    }
  };

  // Handle the return from Stripe hosted checkout.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const q = new URLSearchParams(window.location.search);
    if (q.get('success')) {
      setResult({ ok: true, paid: true });
      clearCart();
      window.history.replaceState({}, '', window.location.pathname);
    } else if (q.get('canceled')) {
      setResult({
        ok: false,
        error: isEn
          ? 'Payment canceled — your cloth was not reserved.'
          : '付款已取消 — 尚未為您預留布料。',
      });
      window.history.replaceState({}, '', window.location.pathname);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="checkout-wrap">
      <div className="checkout-head">
        <div className="inner">
          <div className="l">
            <span className="kicker">{isEn ? 'step two of two · checkout' : 'step two of two · 結帳'}</span>
            <h1>{isEn ? 'Checkout' : '結帳'}</h1>
            <div className="sub">
              {isEn
                ? '30 % to begin the order; the balance settles before your jacket ships.'
                : '支付 30 % 訂金，職人即開始備料 — 餘款於成衣寄出前結清'}
            </div>
          </div>
          <div className="r">
            <span className="crumb">{isEn ? 'Select' : '選擇'}</span><span className="sep">·</span>
            <span className="crumb active">{isEn ? 'Checkout' : '結帳'}</span>
          </div>
        </div>
      </div>

      <div className="checkout-body">
        <div className="checkout-main">

          {result?.ok && (
            <div style={{
              padding: 24,
              background: 'var(--indigo-100)',
              border: '1px solid var(--indigo-700)',
              marginBottom: 24,
              fontFamily: 'var(--font-body)',
            }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--indigo-900)', marginBottom: 8 }}>
                {result.paid
                  ? (isEn ? 'Deposit received' : '已收到訂金')
                  : (isEn ? 'Order placed' : '訂單已建立')}
              </div>
              <p style={{ margin: '0 0 8px' }}>
                {result.paid
                  ? (isEn
                    ? 'Your 30 % deposit is paid and your cloth is reserved — a confirmation is on its way to your inbox. The balance settles before your jacket ships.'
                    : '您的 30 % 訂金已付款，布料已為您預留 — 確認信即將寄達。餘款於成衣寄出前結清。')
                  : (isEn
                    ? <>Reference: <strong>{result.orderId}</strong>. Cloth has been reserved at the atelier — we will email you to complete payment.</>
                    : <>訂單編號：<strong>{result.orderId}</strong>。布料已於工房預留，工房將以 email 與您完成付款。</>)}
              </p>
              {!result.paid && (
                <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-500)' }}>
                  {isEn
                    ? 'Note: online payment is not enabled in this build — stock is reserved, but no card was charged.'
                    : '備註：本版本尚未啟用線上付款 — 布料已預留，但未實際扣款。'}
                </p>
              )}
            </div>
          )}

          {result && !result.ok && (
            <div style={{
              padding: 16,
              background: '#F4F4F4',
              border: '1px solid #000000',
              marginBottom: 24,
              color: '#000000',
              fontFamily: 'var(--font-body)',
            }}>
              {isEn ? 'Could not place order: ' : '無法建立訂單：'}{result.error}
            </div>
          )}

          <div className="section">
            <div className="head">
              <div><div className="num">○ {isEn ? '1' : '一'}</div><h2>{isEn ? 'Contact' : '聯絡方式'}</h2><div className="sub">contact</div></div>
            </div>
            <div className="field-row full"><div className="field">
              <label>email · {isEn ? 'email' : '電子郵件'}</label>
              <input type="email" value={form.email} onChange={setField('email')} placeholder="you@email.com" required />
            </div></div>
            <div className="field-row">
              <div className="field">
                <label>{isEn ? 'name' : '姓名 · name'}</label>
                <input value={form.name} onChange={setField('name')} required />
              </div>
              <div className="field">
                <label>{isEn ? 'phone' : '電話 · phone'}</label>
                <input value={form.phone} onChange={setField('phone')} required />
              </div>
            </div>
          </div>

          <div className="section">
            <div className="head">
              <div><div className="num">○ {isEn ? '2' : '二'}</div><h2>{isEn ? 'Shipping address' : '寄送地址'}</h2><div className="sub">shipping</div></div>
            </div>
            <div className="region-tabs">
              {REGIONS.map((r) => (
                <button
                  type="button"
                  key={r.value}
                  className={region === r.value ? 'active' : ''}
                  onClick={() => setRegion(r.value)}
                >
                  {isEn ? r.en : r.zh} <span className="l">{r.value}</span>
                </button>
              ))}
            </div>
            <div className="field-row full"><div className="field">
              <label>{isEn ? 'recipient' : '收件人 · recipient'}</label>
              <input value={form.recipient} onChange={setField('recipient')} required />
            </div></div>
            <div className="field-row">
              <div className="field">
                <label>{isEn ? 'postal' : '郵遞區號'}</label>
                <input value={form.postal} onChange={setField('postal')} required />
              </div>
              <div className="field">
                <label>{isEn ? 'city' : '縣市'}</label>
                <input value={form.city} onChange={setField('city')} required />
              </div>
            </div>
            <div className="field-row full"><div className="field">
              <label>{isEn ? 'address line 1' : '地址'}</label>
              <input value={form.address1} onChange={setField('address1')} required />
            </div></div>
            <div className="field-row full"><div className="field">
              <label>{isEn ? 'address line 2 (optional)' : '樓層／室號 (optional)'}</label>
              <input value={form.address2} onChange={setField('address2')} />
            </div></div>
            <div className="field-row full"><div className="field">
              <label>{isEn ? 'notes (optional)' : '備註 (optional)'}</label>
              <input value={form.notes} onChange={setField('notes')} />
            </div></div>
          </div>

          <div className="section">
            <div className="head">
              <div><div className="num">○ {isEn ? '3' : '三'}</div><h2>{isEn ? 'Payment' : '付款方式'}</h2><div className="sub">payment</div></div>
            </div>
            <div style={{
              border: '1px dashed var(--line-strong)',
              background: 'var(--natural-200)',
              padding: '32px',
              fontFamily: 'var(--font-body)',
              color: 'var(--ink-700)',
            }}>
              <p style={{ marginTop: 0, fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--indigo-900)' }}>
                {STRIPE_ON
                  ? (isEn ? 'Secure deposit via Stripe' : '以 Stripe 安全支付訂金')
                  : (isEn ? 'Payment is not yet wired.' : '線上付款功能尚未啟用。')}
              </p>
              <p style={{ margin: 0 }}>
                {STRIPE_ON
                  ? (isEn
                    ? "When you continue, you'll be taken to Stripe's secure checkout to pay the 30 % deposit. Your cloth is reserved once payment clears."
                    : '點擊後將前往 Stripe 安全結帳頁面支付 30 % 訂金。付款完成後即為您預留布料。')
                  : (isEn
                    ? 'Submitting this form reserves your cloth at the atelier. We will email you to complete the 30 % deposit.'
                    : '送出此表單後，工房將為您預留布料，並以 email 完成 30 % 訂金付款。')}
              </p>
            </div>
          </div>

          <div className="consent">
            <button
              type="button"
              className={'box' + (agreed ? ' checked' : '')}
              onClick={() => setAgreed((a) => !a)}
              aria-pressed={agreed}
              aria-label="agree"
            />
            <label onClick={() => setAgreed((a) => !a)}>
              {isEn
                ? <>I have read and agree to the <a>Order Terms</a> and confirm the cloth, cut and size above.</>
                : <>我已閱讀並同意 <a>訂製服務條款</a>，並確認上方選擇之布料、版型、尺寸無誤。</>}
            </label>
          </div>

          <button
            type="button"
            className="btn btn-primary pay-now"
            disabled={notReady || submitting || result?.ok}
            onClick={submitOrder}
            style={{ opacity: notReady && !submitting && !result?.ok ? 0.45 : undefined }}
          >
            {submitting
              ? (STRIPE_ON
                ? (isEn ? 'Redirecting to payment…' : '前往付款中…')
                : (isEn ? 'Reserving cloth…' : '預留布料中…'))
              : result?.ok
                ? (result.paid
                  ? (isEn ? 'Deposit received' : '已收到訂金')
                  : (isEn ? 'Order placed' : '訂單已建立'))
                : STRIPE_ON
                  ? (isEn ? `Pay deposit · ${fmt(deposit, cur)}` : `支付訂金 · ${fmt(deposit, cur)}`)
                  : (isEn
                    ? `Reserve cloth · deposit ${fmt(deposit, cur)}`
                    : `預留布料 · 訂金 ${fmt(deposit, cur)}`)}
            <span className="l">{STRIPE_ON ? 'pay' : 'reserve'}</span>
          </button>

          {notReady && !submitting && !result?.ok && missing.length > 0 && (
            <p style={{ marginTop: 12, fontSize: 12.5, lineHeight: 1.6, color: 'var(--ink-500)', fontFamily: 'var(--font-body)' }}>
              {isEn ? 'Still needed before you can pay: ' : '還需填寫才能付款：'}
              {missing.join(isEn ? ', ' : '、')}
            </p>
          )}
        </div>

        <aside className="checkout-side">
          <div className="summary-card">
            <h3>{isEn ? 'Order summary' : '訂單明細'}</h3>
            <div className="sub">order summary</div>
            {items.length === 0 ? (
              <p style={{ padding: '24px 0', color: 'var(--ink-500)' }}>
                {isEn
                  ? <>Your bag is empty. <Link href={`/${lang}/shop`}>Browse jackets →</Link></>
                  : <>購物袋為空。<Link href={`/${lang}/shop`}>瀏覽外套 →</Link></>}
              </p>
            ) : (
              items.map((it) => {
                // Never hide a line — it must stay in sync with the subtotal,
                // which counts every item. Resolve from the live fabric store
                // first (so admin-uploaded swatches and correct photos show),
                // then the static catalog, then raw ids as a last resort.
                const sil = silById(it.silhouette);
                const liveFab = fabrics.find((f) => f.id === it.fabric);
                const catFab = fabById(it.fabric);
                const fabName = liveFab ? t(liveFab.name, lang) : catFab ? t(catFab.name, lang) : it.fabric;
                const fabMill = liveFab?.mill ?? catFab?.mill ?? '';
                const fabWeight = liveFab?.weight ?? catFab?.weight ?? 0;
                const silShort = sil ? t(sil.short, lang) : it.silhouette;
                const metaBits = [
                  sil ? sil.id : it.silhouette,
                  fabMill,
                  fabWeight ? `${fabWeight} g/m²` : '',
                ].filter(Boolean).join(' · ');
                // liveFab.image is already a full URL (/assets/… or /api/uploads/…);
                // the static catalog stores a bare filename, so wrap it in assetPath.
                const fabImage = liveFab ? liveFab.image : catFab ? assetPath(catFab.image) : '';
                return (
                  <div key={it.id} className="line-item">
                    <div className="swatch" style={{ backgroundImage: `url(${fabImage})` }} aria-label={fabName} />
                    <div className="info">
                      <div className="name">{fabName} {silShort}</div>
                      <div className="meta">{metaBits}</div>
                      <div className="price">{fmt(priceOf(it), cur)}</div>
                    </div>
                  </div>
                );
              })
            )}

            <div className="totals">
              <div className="row"><span className="key">{isEn ? 'Subtotal' : '外套小計'}</span><span className="val">{fmt(subtotal, cur)}</span></div>
              <div className="row"><span className="key">{isEn ? 'Shipping' : '運費'}</span><span className="val">{isEn ? 'Free' : '免費'}</span></div>
              <div className="row"><span className="key">{isEn ? 'Tax · 5 %' : '稅金 · 5 %'}</span><span className="val">{fmt(tax, cur)}</span></div>
              <div className="row total"><span className="key">{isEn ? 'Total' : '合計'}</span><span className="val">{fmt(total, cur)}</span></div>
            </div>

            <div className="deposit-block">
              <div className="top">
                <span className="lbl">{isEn ? 'Deposit today' : '今日支付'}</span>
                <span className="pct">30 %</span>
              </div>
              <div className="due">{fmt(deposit, cur)}</div>
              <div className="help">
                {isEn
                  ? 'Charged now to begin your order — the balance settles before your jacket ships.'
                  : '今日支付以開始訂單，餘款於成衣寄出前結清。'}
              </div>
              <div className="balance">
                <span>{isEn ? 'Balance · before ship' : '餘款 · 寄出前'}</span>
                <span className="v">{fmt(total - deposit, cur)}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
