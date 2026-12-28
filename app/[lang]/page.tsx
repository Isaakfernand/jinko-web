import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { OrderLabel } from '@/components/OrderLabel';
import { SILHOUETTES, computePrice, fmt, galleryImageSrc, t, type Lang } from '@/lib/catalog';
import { getFabrics } from '@/lib/fabrics';
import { getGalleries } from '@/lib/galleries';
import { SITE_ORIGIN, pageMetadata } from '@/lib/seo';
import { EMAIL, arrival, settle } from '@/lib/terms';

export const dynamic = 'force-dynamic';

export function generateMetadata({ params }: { params: { lang: Lang } }): Metadata {
  return pageMetadata({
    lang: params.lang,
    path: '',
    title: { zh: '日本製作的訂製外套', en: 'Jackets made to order in Japan' },
  });
}

export default async function Home({ params: { lang } }: { params: { lang: Lang } }) {
  const en = lang === 'en';
  const cur = en ? 'USD' : 'HKD';
  const [all, galleries] = await Promise.all([getFabrics(), getGalleries()]);
  const fabrics = all.filter((f) => f.stock > 0);
  const when = arrival(lang);
  const cuts = SILHOUETTES.map((s) => ({
    id: s.id, slug: s.slug, name: t(s.name, lang), tagline: t(s.tagline, lang),
    image: galleryImageSrc(galleries[s.id]?.[0] || s.hero),
    // The hero already shows the first photograph, so use the second here.
    second: galleryImageSrc(galleries[s.id]?.[1] || galleries[s.id]?.[0] || s.hero),
    from: Math.min(...fabrics.map((f) => computePrice({ silhouette: s.id, fabric: f.id, currency: cur, fabrics }).total)),
  }));
  // The sharpest portrait in the gallery; falls back to the bundled one.
  const lead = galleryImageSrc(galleries['standing-collar']?.find((p) => p.includes('mqi6appz')) || 'model-standing-collar-1.jpg');
  const least = fabrics.length ? settle(Math.min(...cuts.map((c) => c.from))) : null;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        '@context': 'https://schema.org', '@type': 'Organization', name: 'JINKO', alternateName: '珍光', url: SITE_ORIGIN,
        logo: `${SITE_ORIGIN}/assets/logo-mark.svg`, email: EMAIL, address: { '@type': 'PostalAddress', addressCountry: 'JP' },
      }) }} />

      <section className="hero">
        <div className="hero-text">
          <h1>{en ? 'One jacket, made for you.' : <>一件外套，<br />只為您而做。</>}</h1>
          <p>{en ? 'Jackets made to order in Japan, from Italian mill cloth.' : '選用義大利名廠布料，於日本接單製作。'}</p>
          <p><a className="btn" href="#order">{en ? 'Begin an order' : '開始訂製'}</a></p>
        </div>
        <div className="hero-photo"><Image src={lead} alt={en ? 'A standing collar jacket, worn over a navy sweater' : '立領外套，內搭深藍毛衣'} fill priority sizes="(max-width: 860px) 100vw, 52vw" /></div>
      </section>

      {fabrics.length > 0
        ? <OrderLabel lang={lang} cuts={cuts} fabrics={fabrics} window={when.window} />
        : <section className="page-top"><h1>{en ? 'This season’s cloth has sold out.' : '本季布料已售完。'}</h1><p>{en ? 'New cloth is on its way. Email us and we will tell you when it arrives.' : '新布料即將到貨，來信即可收到通知。'} <a href={`mailto:${EMAIL}`}>{EMAIL}</a></p></section>}

      <section className="cuts" aria-label={en ? 'Jackets' : '外套'}>
        {cuts.map((c) => (
          <Link key={c.id} href={`/${lang}/jacket/${c.slug}`} className="cut">
            <div className="cut-photo"><Image src={c.second} alt="" fill sizes="(max-width: 860px) 100vw, 33vw" /></div>
            <h2>{c.name}</h2>
            <p>{c.tagline}</p>
            {fabrics.length > 0 && <p className="price">{en ? `From ${fmt(c.from, cur)}` : `${fmt(c.from, cur)} 起`}</p>}
          </Link>
        ))}
      </section>

      <section className="weeks">
        <h2>{en ? 'If you order today' : '如果今天下單'}</h2>
        <ol className="tape">
          <li>
            <b>{when.today}</b>
            <span>{en ? `You pay 30%${least ? `, from ${fmt(least.deposit, cur)}` : ''}. Your cloth is set aside.` : `付三成訂金${least ? `，${fmt(least.deposit, cur)} 起` : ''}，布料為您留起。`}</span>
          </li>
          <li>
            <b>{en ? 'One week in' : '一週後'}</b>
            <span>{en ? 'We cut your cloth. After this the order cannot be cancelled.' : '開始裁布，此後不能取消。'}</span>
          </li>
          <li>
            <b>{en ? 'When it is finished' : '完成時'}</b>
            <span>{en ? 'You get a link to pay the rest, and we ship by DHL.' : '收到付款連結，結清餘款後由 DHL 寄出。'}</span>
          </li>
          <li>
            <b>{when.window}</b>
            <span>{en ? 'It arrives. You have 14 days to ask for a free alteration.' : '外套送達。十四日內可免費修改一次。'}</span>
          </li>
        </ol>
      </section>

      {fabrics.length > 0 && (
        <section className="cloths" aria-label={en ? 'Cloth' : '布料'}>
          {fabrics.slice(0, 6).map((f) => (
            <Link key={f.id} href={`/${lang}/fabrics#${f.id}`} className="cloth">
              <div><Image src={f.image} alt="" fill sizes="(max-width: 860px) 100vw, 45vw" /></div>
              <span><b>{t(f.name, lang)}</b> {f.mill}{f.weight ? (en ? `, ${f.weight} g` : `，${f.weight} 克`) : ''}</span>
            </Link>
          ))}
        </section>
      )}

      <section className="plain">
        <h2>{en ? 'The fit is our responsibility.' : '合身，是我們的責任。'}</h2>
        <div>
          <p>{en
            ? 'Choose a size, then change the shoulder, chest, sleeve, length, hem or waist by half a centimetre at a time. If you own a jacket that already fits, post it to us and we will copy its measurements and send it back.'
            : '選定尺碼後，肩寬、胸圍、袖長、衣長、下擺與腰圍，每項都可以半公分為單位調整。若您已有一件合身的外套，可寄給我們量度，量完寄回。'}</p>
          <p>{en
            ? 'If something is still off when it arrives, tell us within 14 days. We collect it, alter it once and return it, and you pay nothing.'
            : '收到後若仍有不合之處，十四日內告訴我們。我們上門取件、修改一次並寄回，費用全免。'}</p>
          <p><Link href={`/${lang}/help#sizing`}>{en ? 'How sizing works' : '尺碼說明'}</Link></p>
        </div>
      </section>
    </>
  );
}
