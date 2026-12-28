import Link from 'next/link';
import type { Metadata } from 'next';
import type { Lang } from '@/lib/catalog';
import { pageMetadata } from '@/lib/seo';
import { EMAIL } from '@/lib/terms';

export function generateMetadata({ params }: { params: { lang: Lang } }): Metadata {
  return pageMetadata({ lang: params.lang, path: '/contact', title: { zh: '聯絡', en: 'Contact' } });
}

export default function Contact({ params: { lang } }: { params: { lang: Lang } }) {
  const en = lang === 'en';
  return (
    <section className="page-top contact">
      <h1>{en ? 'Write to us' : '來信'}</h1>
      <p className="big"><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
      <p>{en ? 'We answer within 48 hours, a little longer at weekends. English, Chinese and Japanese are all fine. If you have already ordered, include your order number.' : '四十八小時內回覆，週末稍長。中文、英文、日文皆可。如已下單，請附訂單編號。'}</p>
      <p>{en ? 'Please email before you post anything to us, so we can give you the right address.' : '寄送任何物品前請先來信，我們會提供收件地址。'}</p>
      <p><Link href={`/${lang}/help`}>{en ? 'Or look in Help first' : '或先看說明'}</Link></p>
    </section>
  );
}
