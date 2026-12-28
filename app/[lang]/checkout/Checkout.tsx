'use client';

/* With Stripe configured, /api/checkout returns a hosted payment page and the
   webhook finalizes the order. Without it, /api/orders reserves the cloth and
   no card is charged; the page says so plainly. */
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { BagLines, BagSum, resolveBag } from '@/components/BagLines';
import { fmt, t, type Lang } from '@/lib/catalog';
import { useCart, useMounted } from '@/lib/cart';
import type { FabricRecord } from '@/lib/fabrics';
import { EMAIL, PLACES } from '@/lib/terms';

const STRIPE_ON = Boolean(process.env.NEXT_PUBLIC_JINKO_STRIPE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);

type Done = { paid: boolean; orderId?: string };

export function Checkout({ lang, fabrics }: { lang: Lang; fabrics: FabricRecord[] }) {
  const en = lang === 'en';
  const items = useCart((s) => s.items);
  const clear = useCart((s) => s.clear);
  const mounted = useMounted();
  const [place, setPlace] = useState('hk');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState<Done | null>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get('success')) { setDone({ paid: true }); clear(); }
    if (q.get('canceled')) setError(en ? 'Payment was cancelled and nothing was charged. Your bag is still here.' : '付款已取消，未有扣款。您的購物袋仍然保留。');
    if (q.size) window.history.replaceState({}, '', window.location.pathname);
  }, [clear, en]);
  useEffect(() => { if (error) errorRef.current?.focus(); }, [error]);

  if (done) {
    return (
      <section className="page-top">
        <h1>{done.paid ? (en ? 'Deposit received' : '已收到訂金') : (en ? 'Cloth reserved' : '布料已預留')}</h1>
        <p>{done.paid
          ? (en ? 'Your cloth is set aside and a confirmation is on its way to your inbox. We will email you when the jacket is finished.' : '布料已為您留起，確認信即將寄達。外套完成後，我們會來信通知。')
          : (en ? `Your order number is ${done.orderId}. No card was charged. We will email you to arrange the deposit.` : `訂單編號 ${done.orderId}。未有扣款，我們會來信安排訂金。`)}</p>
        <p><Link href={`/${lang}/help#after`}>{en ? 'What happens next' : '接下來的流程'}</Link></p>
      </section>
    );
  }
  if (!mounted) return <section className="page-top"><h1>{en ? 'Checkout' : '結帳'}</h1></section>;
  const bag = resolveBag(items, fabrics, lang);
  if (!items.length || bag.blocked) {
    return (
      <section className="page-top">
        <h1>{items.length ? (en ? 'A cloth in your bag has sold out' : '購物袋內有布料已售完') : (en ? 'Your bag is empty' : '購物袋是空的')}</h1>
        <p><Link className="btn" href={`/${lang}/${items.length ? 'cart' : 'shop'}`}>{items.length ? (en ? 'Back to your bag' : '返回購物袋') : (en ? 'Choose a jacket' : '選一件外套')}</Link></p>
      </section>
    );
  }

  const elsewhere = place === 'other';
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true); setError('');
    try {
      const res = await fetch(STRIPE_ON ? '/api/checkout' : '/api/orders', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          items: items.map(({ silhouette, fabric, size, lining, measurements }) => ({ silhouette, fabric, size, lining, measurements })),
          contact: { email: f.email, name: f.name, phone: f.phone },
          shipping: { region: place, recipient: f.name, postal: f.postal, city: f.city, address1: f.address1, address2: f.address2, notes: f.notes },
          currency: bag.cur, lang,
        }),
      });
      const data = await res.json();
      if (res.ok && data.url) { window.location.href = data.url; return; }
      if (res.ok && data.ok) { setDone({ paid: false, orderId: data.orderId }); clear(); window.scrollTo(0, 0); return; }
      throw new Error(data.error);
    } catch (err) {
      const why = err instanceof Error && err.message ? err.message : '';
      setError(en ? `Your order did not go through and nothing was charged. ${why}` : `訂單未能送出，未有扣款。${why}`);
    }
    setBusy(false);
  };
  const field = (name: string, label: string, ac: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="field"><span>{label}</span><input name={name} autoComplete={ac} required {...extra} /></label>
  );
  const optional = en ? ' (optional)' : '（選填）';

  return (
    <>
      <section className="page-top"><h1>{en ? 'Checkout' : '結帳'}</h1></section>
      <div className="bag">
        <form className="pay" onSubmit={submit}>
          {error && <p className="warn" role="alert" tabIndex={-1} ref={errorRef}>{error}</p>}
          <label className="field"><span>{en ? 'Deliver to' : '寄送地區'}</span>
            <select value={place} onChange={(e) => setPlace(e.target.value)}>
              {PLACES.map((p) => <option key={p.id} value={p.id}>{t(p.name, lang)}</option>)}
              <option value="other">{en ? 'Somewhere else' : '其他地區'}</option>
            </select>
          </label>
          {elsewhere ? (
            <p>{en ? 'We ship there, but delivery and duty are not included in the price. ' : '我們可以寄送，但運費與關稅不包括在標價內。'}
              <a href={`mailto:${EMAIL}?subject=${encodeURIComponent(en ? 'Delivery quote' : '運費報價')}`}>{en ? 'Email us for a quote' : '來信索取報價'}</a>{en ? ' before you order. Your bag stays as it is.' : '後再下單，購物袋會保留。'}</p>
          ) : (
            <>
              {field('name', en ? 'Full name' : '姓名', 'name')}
              {field('email', en ? 'Email' : '電郵', 'email', { type: 'email' })}
              {field('phone', en ? 'Phone, for DHL' : '電話（供 DHL 聯絡）', 'tel', { type: 'tel' })}
              {field('address1', en ? 'Address' : '地址', 'address-line1')}
              {field('address2', (en ? 'Flat, floor, building' : '樓層、室號、大廈') + optional, 'address-line2', { required: false })}
              {field('city', en ? 'City or district' : '城市或地區', 'address-level2')}
              {field('postal', (en ? 'Postcode' : '郵遞區號') + (place === 'hk' || place === 'mo' ? optional : ''), 'postal-code', { required: place !== 'hk' && place !== 'mo' })}
              {field('notes', (en ? 'Anything we should know' : '備註') + optional, 'off', { required: false })}
              <label className="tick"><input type="checkbox" required />
                <span>{en ? 'I have checked the cloth, cut and size, and I agree to the ' : '我已核對布料、版型與尺碼，並同意'}<Link href={`/${lang}/terms`} target="_blank">{en ? 'terms' : '條款'}</Link>{en ? '.' : '。'}</span></label>
              <button className="btn" type="submit" disabled={busy}>
                {busy ? (en ? 'One moment' : '請稍候') : STRIPE_ON ? (en ? `Pay ${fmt(bag.sum.deposit, bag.cur)}` : `支付 ${fmt(bag.sum.deposit, bag.cur)}`) : (en ? 'Reserve my cloth' : '預留布料')}
              </button>
              <p className="hint">{STRIPE_ON
                ? (en ? 'You pay on Stripe’s page. We never see your card number.' : '付款於 Stripe 頁面進行，我們不會看到您的卡號。')
                : (en ? 'No card is charged now. We will email you to arrange the 30% deposit.' : '現在不會扣款。我們會來信安排三成訂金。')}</p>
            </>
          )}
        </form>
        <aside><BagLines lang={lang} bag={bag} /><BagSum lang={lang} bag={bag} /></aside>
      </div>
    </>
  );
}
