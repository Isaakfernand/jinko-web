'use client';

import Link from 'next/link';
import { type Lang } from '@/lib/catalog';

/**
 * The contact form is a client island so we can keep
 * the surrounding page as a server component. The submit
 * is intentionally not wired to a backend — it mirrors
 * the static source (alert + preventDefault).
 */
export function ContactForm({ lang }: { lang: Lang }) {
  const isEn = lang === 'en';

  return (
    <form
      className="rough-form"
      onSubmit={(e) => {
        e.preventDefault();
        alert(
          isEn
            ? 'Sent — we will reply within 48 hours.'
            : '已送出 — 我們會在四十八小時內回覆。',
        );
      }}
    >
      <div className="row">
        <label htmlFor="cname">{isEn ? 'Name' : '姓名'}</label>
        <input
          id="cname"
          type="text"
          placeholder={isEn ? 'Your name' : '您的姓名'}
          required
        />
      </div>
      <div className="row">
        <label htmlFor="cemail">{isEn ? 'Email' : '電郵'}</label>
        <input id="cemail" type="email" placeholder="name@example.com" required />
      </div>
      <div className="row">
        <label htmlFor="ctype">{isEn ? 'Category' : '類別'}</label>
        <select id="ctype" defaultValue="">
          {isEn ? (
            <>
              <option value="">Order question</option>
              <option>Measurement / pattern</option>
              <option>Fabric / sourcing</option>
              <option>Shipping / returns</option>
              <option>Alteration / care</option>
              <option>Press / partnership</option>
              <option>Other</option>
            </>
          ) : (
            <>
              <option value="">訂購相關</option>
              <option>量身・版型</option>
              <option>布料・代購</option>
              <option>運送・退換</option>
              <option>修改・保養</option>
              <option>媒體・合作</option>
              <option>其他</option>
            </>
          )}
        </select>
      </div>
      <div className="row">
        <label htmlFor="corder">
          {isEn ? 'Order number (if any)' : '訂單編號（如有）'}
        </label>
        <input id="corder" type="text" placeholder="J-258104" />
      </div>
      <div className="row">
        <label htmlFor="cmsg">{isEn ? 'Your message' : '您的訊息'}</label>
        <textarea
          id="cmsg"
          rows={6}
          placeholder={
            isEn
              ? 'As much detail as you can — it helps the tailor reply directly.'
              : '請說明您的問題，越詳細越好 — 工房好直接回覆。'
          }
          required
        />
      </div>
      <div className="actions">
        <button type="submit" className="btn btn-primary">
          {isEn ? 'Send' : '寄出'} <span className="l">send</span>
        </button>
        <Link href={`/${lang}/faq`} className="btn btn-ghost">
          {isEn ? 'Or read the FAQ →' : '先看常見問題 →'}
        </Link>
      </div>
    </form>
  );
}
