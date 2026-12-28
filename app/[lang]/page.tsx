import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { pageMetadata, SITE_ORIGIN } from '@/lib/seo';
import { getFabrics } from '@/lib/fabrics';
import { getGalleries } from '@/lib/galleries';
import {
  assetPath,
  computePrice,
  fmt,
  galleryImageSrc,
  SILHOUETTES,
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
  const [allFabrics, galleries] = await Promise.all([getFabrics(), getGalleries()]);
  const fabrics = allFabrics.filter((f) => f.stock > 0);
  const cloths = fabrics.slice(0, 4);

  /* Lowest in-season price per archetype (base + cheapest cloth), with its
     30 % deposit — so the page can say what it costs to begin, in money. */
  const priceFor = (silId: string) => {
    const all = fabrics.map((f) => computePrice({ silhouette: silId, fabric: f.id, currency: cur, fabrics }));
    if (all.length === 0) return computePrice({ silhouette: silId, fabric: '', currency: cur, fabrics });
    return all.reduce((lo, p) => (p.total < lo.total ? p : lo));
  };
  const archetypes = SILHOUETTES.map((sil) => ({
    sil,
    price: priceFor(sil.id),
    image: galleryImageSrc((galleries[sil.id] && galleries[sil.id][0]) || sil.hero),
  }));
  const lowest = archetypes.reduce((lo, a) => (a.price.total < lo.price.total ? a : lo));

  const ritual = [
    { g: '選', t: isEn ? 'Choose' : '選定', d: isEn ? 'One of three jackets, and a cloth from this season’s library.' : '三種原型擇一，再由本季布料中選定。' },
    { g: '量', t: isEn ? 'Measure' : '量身', d: isEn ? 'Pick a size, then adjust each line by half a centimetre.' : '選定尺碼，各部位可再以半公分微調。' },
    { g: '訂', t: isEn ? 'Reserve' : '預訂', d: isEn ? 'Thirty per cent confirms the order.' : '預付百分之三十，訂單即告確認。' },
    { g: '裁', t: isEn ? 'Tailor' : '裁製', d: isEn ? 'Six to eight weeks of making in Japan.' : '日本工房製作，六至八週。' },
    { g: '送', t: isEn ? 'Deliver' : '送達', d: isEn ? 'The balance settles, and DHL brings it to your door.' : '結清餘款後，由 DHL 送達府上。' },
  ];

  const assurances = [
    {
      k: isEn ? 'fit' : '合身',
      t: isEn ? 'One free alteration' : '免費修改一次',
      d: isEn
        ? 'Within fourteen days of delivery, if the shoulder, sleeve, length or waist is off, the atelier collects, alters and returns it at no charge.'
        : '收件後十四日內，肩線、袖長、衣長或腰身若有不合，工房安排取件、修改並寄回，全程免費。',
      href: `/${lang}/alterations`,
      l: isEn ? 'Alterations & care →' : '修改與保養 →',
    },
    {
      k: isEn ? 'delivery' : '運送',
      t: isEn ? 'Duties and DHL included' : '運費與關稅已含',
      d: isEn
        ? 'To seven markets the listed price is the delivered price. Other destinations are quoted before you order.'
        : '七個直送地區，標示價格即為送達價格。其餘地區於下單前另行報價。',
      href: `/${lang}/shipping`,
      l: isEn ? 'Shipping & duties →' : '運送與關稅 →',
    },
    {
      k: isEn ? 'repairs' : '修補',
      t: isEn ? 'Spare cloth in every box' : '每件附原布一方',
      d: isEn
        ? 'A piece of the original cloth travels with each jacket. Loose stitching, buttons and lining are repaired free for life.'
        : '每件外套隨附原布一方，以備日後修補。脫線、鈕扣與內裡之修補，終身免費。',
      href: `/${lang}/alterations`,
      l: isEn ? 'How repairs work →' : '修補方式 →',
    },
    {
      k: isEn ? 'questions' : '詢問',
      t: isEn ? 'A reply within 48 hours' : '四十八小時內回覆',
      d: isEn
        ? 'Write to the atelier in English, Chinese or Japanese before or after you order.'
        : '下單前後，均可以中文、英文或日文致函工房。',
      href: `/${lang}/contact`,
      l: isEn ? 'Contact the atelier →' : '聯絡工房 →',
    },
  ];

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

      {/* ---------- Hero ---------- */}
      <section className="hp-hero">
        <div className="hp-hero__text">
          <span className="kicker">{isEn ? '珍光 · jinko — autumn / winter 2026' : '珍光 · jinko — autumn / winter 二〇二六'}</span>
          <h1>{isEn ? <>A jacket that is<br />yours alone.</> : <>只屬於您的<br />一件外套</>}</h1>
          <p className="lead">
            {isEn
              ? 'Semi-order tailoring. Choose the cut and the cloth, and it is made for you in Japan in six to eight weeks.'
              : '半訂製外套。選定版型與布料，於日本工房為您製作，六至八週送達。'}
          </p>
          <div className="hp-hero__cta">
            <Link className="btn btn-primary" href={`/${lang}/shop`}>
              {isEn ? 'Begin your jacket' : '開始訂製'} <span className="l">{isEn ? `from ${fmt(lowest.price.deposit, cur)}` : `${fmt(lowest.price.deposit, cur)} 起`}</span>
            </Link>
            <Link className="btn btn-ghost" href={`/${lang}/process`}>
              {isEn ? 'How it works →' : '訂製流程 →'}
            </Link>
          </div>
          <dl className="hp-facts">
            <div>
              <dt>{isEn ? 'to begin' : '訂金'}</dt>
              <dd>30 %</dd>
              <span>{isEn ? `from ${fmt(lowest.price.deposit, cur)} today` : `今日 ${fmt(lowest.price.deposit, cur)} 起`}</span>
            </div>
            <div>
              <dt>{isEn ? 'making' : '製作'}</dt>
              <dd>{isEn ? '6–8 weeks' : '六至八週'}</dd>
              <span>{isEn ? 'hand-finished in Japan' : '日本工房手工完成'}</span>
            </div>
            <div>
              <dt>{isEn ? 'fit' : '合身'}</dt>
              <dd>{isEn ? '1 alteration' : '修改一次'}</dd>
              <span>{isEn ? 'free within 14 days' : '十四日內免費'}</span>
            </div>
          </dl>
        </div>
        {/* id=heroImg enables the parallax tilt in AtelierEffects */}
        <div className="hp-hero__media">
          <div id="heroImg" className="hp-hero__img" style={{ backgroundImage: `url(${assetPath('model-standing-collar-1.jpg')})` }} role="img" aria-label={isEn ? 'Standing collar jacket, worn' : '立領紳士外套穿著照'} />
          <div className="hp-hero__cap">
            <span>{isEn ? 'Standing collar gentleman jacket' : '立領紳士外套'}</span>
            <span className="mono">No. 01</span>
          </div>
        </div>
      </section>

      {/* ---------- Three archetypes ---------- */}
      <section className="hp-arch reveal">
        <div className="container">
          <div className="hp-head">
            <span className="kicker">{isEn ? 'three jackets' : '三種原型'}</span>
            <h2>{isEn ? 'Begin with the cut.' : '先選版型'}</h2>
            <Link className="btn btn-ghost" href={`/${lang}/shop`}>{isEn ? 'View all jackets →' : '查看全部外套 →'}</Link>
          </div>
          <div className="hp-arch__grid stagger-grid">
            {archetypes.map(({ sil, price, image }, i) => (
              <Link key={sil.id} className="hp-arch__card" href={`/${lang}/jacket/${sil.slug}`}>
                <div className="hp-arch__img img-reveal">
                  <div className="inner" style={{ backgroundImage: `url(${image})` }} />
                  {t(sil.tag, lang) ? <span className="tag">{t(sil.tag, lang)}</span> : null}
                </div>
                <div className="hp-arch__meta">
                  <span className="num">○ {i + 1}</span>
                  <span className="latin">{sil.latin}</span>
                </div>
                <h3>{t(sil.name, lang)}</h3>
                <p>{t(sil.tagline, lang)}</p>
                <div className="hp-arch__price">
                  <span className="total"><em>{isEn ? 'from' : '起'}</em>{fmt(price.total, cur)}</span>
                  <span className="dep">{isEn ? `reserve for ${fmt(price.deposit, cur)}` : `訂金 ${fmt(price.deposit, cur)}`}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- The ritual ---------- */}
      <section className="hp-ritual reveal">
        <div className="container">
          <div className="hp-head hp-head--center">
            <span className="kicker">{isEn ? 'how it works' : '訂製流程'}</span>
            <h2>{isEn ? 'Five steps, one jacket.' : '五個步驟，一件外套'}</h2>
          </div>
          <ol className="hp-ritual__row">
            {ritual.map((r, i) => (
              <li key={r.g}>
                <span className="num">0{i + 1}</span>
                <span className="glyph" aria-hidden="true">{r.g}</span>
                <span className="title">{r.t}</span>
                <span className="desc">{r.d}</span>
              </li>
            ))}
          </ol>
          <div className="hp-ritual__foot">
            <Link className="btn btn-secondary" href={`/${lang}/process`}>{isEn ? 'Read the full process' : '查看完整流程'}</Link>
          </div>
        </div>
      </section>

      {/* ---------- Cloth ---------- */}
      {cloths.length > 0 && (
        <section className="hp-cloth reveal">
          <div className="container">
            <div className="hp-head">
              <span className="kicker">{isEn ? 'this season’s cloth' : '本季布料'}</span>
              <h2>{isEn ? 'Then the cloth.' : '再選布料'}</h2>
              <Link className="btn btn-ghost" href={`/${lang}/fabrics`}>{isEn ? 'See the fabric library →' : '查看全部布料 →'}</Link>
            </div>
            <div className={`hp-cloth__grid hp-cloth__grid--${Math.min(cloths.length, 4)} stagger-grid`}>
              {cloths.map((f) => (
                <Link key={f.id} className="hp-cloth__card" href={`/${lang}/fabrics#${f.id}`}>
                  <div className="hp-cloth__sw img-reveal">
                    <div className="inner" style={{ backgroundImage: `url(${f.image})` }} />
                  </div>
                  <div className="hp-cloth__row">
                    <h3>{t(f.name, lang)}</h3>
                    <span className="no">No. {f.no}</span>
                  </div>
                  <div className="hp-cloth__spec">
                    {f.mill}{f.weight ? ` · ${f.weight} g` : ''}{t(f.composition, lang) ? ` · ${t(f.composition, lang)}` : ''}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------- Atelier ---------- */}
      <section className="hp-atelier reveal">
        <div className="hp-atelier__photo" style={{ backgroundImage: `url(${assetPath('atelier-toile.png')})` }} role="img" aria-label={isEn ? 'A jacket at the basting stage on a tailor’s form' : '人台上假縫階段的外套'} />
        <div className="hp-atelier__body">
          <span className="kicker">{isEn ? 'the atelier · japan' : '工房 · 日本'}</span>
          <h2>{isEn ? <>You choose the cloth and the cut. <span>The rest is in our hands.</span></> : <>布料與版型由您選定 <span>其餘交給工房</span></>}</h2>
          <p>
            {isEn
              ? 'Each jacket is made to your order and hand-finished in our atelier in Japan. Work begins when your deposit is received.'
              : '每一件外套皆依訂單製作，於日本工房手工完成。收到訂金後即開始製作。'}
          </p>
          <dl className="hp-atelier__facts">
            <div><dt>{isEn ? 'made' : '製作'}</dt><dd>{isEn ? 'To order' : '接單製作'}</dd></div>
            <div><dt>{isEn ? 'time' : '時間'}</dt><dd>{isEn ? '6–8 weeks' : '六至八週'}</dd></div>
            <div><dt>{isEn ? 'packed' : '包裝'}</dt><dd>{isEn ? 'Paulownia box' : '桐木盒'}</dd></div>
          </dl>
          <Link className="hp-atelier__link" href={`/${lang}/about`}>{isEn ? 'About Jinko →' : '關於珍光 →'}</Link>
        </div>
      </section>

      {/* ---------- Assurances ---------- */}
      <section className="hp-assure reveal">
        <div className="container">
          <div className="hp-head">
            <span className="kicker">{isEn ? 'before you order' : '下單之前'}</span>
            <h2>{isEn ? 'What is settled in advance.' : '事先說明的事'}</h2>
          </div>
          <div className="hp-assure__grid">
            {assurances.map((a) => (
              <Link key={a.t} className="hp-assure__item" href={a.href}>
                <span className="k">{a.k}</span>
                <h3>{a.t}</h3>
                <p>{a.d}</p>
                <span className="more">{a.l}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Closing call ---------- */}
      <section className="hp-close">
        <div className="container">
          <span className="seal" aria-hidden="true">珍光</span>
          <h2>{isEn ? `Thirty per cent to begin — from ${fmt(lowest.price.deposit, cur)}.` : `預付百分之三十 — ${fmt(lowest.price.deposit, cur)} 起`}</h2>
          <p>{isEn ? 'The balance settles before shipping, six to eight weeks later.' : '餘款於六至八週後、成衣寄出前結清。'}</p>
          <div className="hp-close__cta">
            <Link className="btn btn-pale" href={`/${lang}/shop`}>{isEn ? 'Begin your jacket' : '開始訂製'}</Link>
            <Link className="ghost" href={`/${lang}/contact`}>{isEn ? 'Ask the atelier first' : '先向工房詢問'}</Link>
          </div>
        </div>
      </section>

      <SiteFooter lang={lang} />
    </>
  );
}
