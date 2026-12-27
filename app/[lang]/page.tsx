import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { pageMetadata, SITE_ORIGIN } from '@/lib/seo';
import { getFabrics } from '@/lib/fabrics';
import {
  assetPath,
  computePrice,
  fmt,
  silById,
  t,
  type Lang,
} from '@/lib/catalog';
import { isLang } from '@/lib/i18n';

import '@/styles/pages/homepage.css';

export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
  if (!isLang(params.lang)) return {};
  return pageMetadata({
    lang: params.lang,
    path: '',
    title: {
      zh: '半訂製外套 · 日本工房手工縫製',
      en: 'Semi-order tailored jackets, made in an atelier in Japan',
    },
    description: {
      zh: '三種原型外套 — 立領紳士外套、M-65 野戰、Bomber 飛行。義大利布料，日本工房手工縫製，六至八週送達府上。',
      en: 'Three jacket archetypes — Standing Collar, M-65 field, Bomber. Italian cloth, hand-finished in Japan, 6–8 weeks to your door.',
    },
  });
}

export default async function HomePage({ params }: { params: { lang: string } }) {
  if (!isLang(params.lang)) notFound();
  const lang = params.lang as Lang;
  const isEn = lang === 'en';
  const cur = isEn ? 'USD' : 'HKD';
  const fabrics = (await getFabrics()).filter((f) => f.stock > 0);
  const defaultSil = silById('standing-collar');
  const homePicks = fabrics.slice(0, 4);

  return (
    <>
      <SiteHeader lang={lang} active="jackets" />

      {/* Organization + WebSite JSON-LD on the home page only */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify({
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Organization',
              '@id': `${SITE_ORIGIN}/#organization`,
              name: 'JINKO',
              alternateName: '珍光',
              url: SITE_ORIGIN,
              logo: `${SITE_ORIGIN}/assets/logo-mark.svg`,
              foundingDate: '2024',
              address: { '@type': 'PostalAddress', addressCountry: 'JP' },
              contactPoint: [{ '@type': 'ContactPoint', email: 'cs@jinkocloths.jp', contactType: 'customer service', availableLanguage: ['en', 'zh-Hant', 'ja'] }],
            },
            {
              '@type': 'WebSite',
              '@id': `${SITE_ORIGIN}/#website`,
              url: SITE_ORIGIN,
              name: 'JINKO · 珍光',
              publisher: { '@id': `${SITE_ORIGIN}/#organization` },
              inLanguage: ['en', 'zh-Hant'],
            },
          ],
        }) }}
      />

      <section className="hero">
        <div className="container">
          <div className="hero-grid">
            <div className="hero-text">
              <span className="kicker">{isEn ? 'autumn / winter 2026' : 'autumn / winter 二〇二六'}</span>
              <h1>
                珍光
                <span className="small">{isEn ? 'A jacket that’s yours alone.' : '只屬於你的一件外套'}</span>
              </h1>
              <p className="lead">
                {isEn
                  ? 'Semi-order tailoring. 30 % to begin, the balance settles before shipping, six to eight weeks later.'
                  : '半訂製外套。預付百分之三十確認訂單，日本工房手工縫製，六至八週後送達府上。'}
              </p>
              <div className="cta-row">
                <Link className="btn btn-primary" href={`/${lang}/shop`}>
                  {isEn ? 'Begin' : '開始訂製'} <span className="l">semi-order</span>
                </Link>
                <Link className="btn btn-ghost" href={`/${lang}/fabrics`}>
                  {isEn ? 'Browse fabrics →' : '瀏覽布料 →'}
                </Link>
              </div>
            </div>
            {/* id=heroImg enables the parallax tilt in AtelierEffects */}
            <div id="heroImg" className="hero-image" style={{ backgroundImage: `url(${assetPath('model-standing-collar-1.jpg')})` }}>
              <div className="badge">
                <div className="t">{isEn ? 'Olive Cashmere Jacket' : '橄欖羊絨外套'}</div>
                <div className="d">LORO PIANA WOOL</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="collection reveal">
        <div className="container">
          <div className="head">
            <h2>{isEn ? 'This season · autumn / winter 2026' : '本季選 · autumn / winter 二〇二六'}</h2>
            <Link className="btn btn-ghost" href={`/${lang}/shop`}>{isEn ? 'View all →' : '查看全部 →'}</Link>
          </div>
          {/* gold-rule ornament between heading and cards */}
          <div className="gold-rule" aria-hidden="true">〇</div>
          {/* stagger-grid activates the cascading card entrance in effects.css */}
          <div className="grid stagger-grid">
            {homePicks.map((f) => {
              const price = computePrice({ silhouette: 'standing-collar', fabric: f.id, currency: cur, fabrics }).total;
              return (
                <Link key={f.id} className="card" href={`/${lang}/jacket/${defaultSil?.slug || 'standing-collar'}`}>
                  {/* img-reveal: blur-to-sharp as card enters viewport */}
                  <div className="img img-reveal">
                    <div className="img-inner" style={{ backgroundImage: `url(${f.image})` }} />
                  </div>
                  <div className="name">{t(f.name, lang)}</div>
                  <div className="meta">{f.mill}{f.weight ? ` · ${f.weight} g` : ''}</div>
                  <div className="price"><span className="from">{isEn ? 'from' : '起'}</span>{fmt(price, cur)}</div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="fabric-strip reveal">
        <div className="container">
          <div className="head">
            <span className="kanji">{isEn ? 'cloth' : '布料'}</span>
            <div className="title">
              <span className="kicker">{isEn ? 'fabric library' : '本季布料'}</span>
              <span className="line">Loro Piana, Drapers, VBC, Solbiati</span>
            </div>
          </div>
          <div className="rail">
            {fabrics.filter((f) => f.stock > 0).map((f) => (
              <Link key={f.id} className="swatch" href={`/${lang}/fabrics#${f.id}`}>
                <div className="sw" style={{ backgroundImage: `url(${f.image})` }} />
                <div className="lbl"><span>{t(f.name, lang)}</span><span className="num">ㄖ {f.no}</span></div>
              </Link>
            ))}
          </div>
          <Link className="btn btn-ghost more" href={`/${lang}/fabrics`}>{isEn ? 'See all fabrics →' : '查看全部布料 →'}</Link>
        </div>
      </section>

      <SiteFooter lang={lang} />
    </>
  );
}
