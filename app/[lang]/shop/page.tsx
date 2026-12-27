import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { CuratedGrid } from './CuratedGrid';
import {
  SILHOUETTES,
  galleryImageSrc,
  fmt,
  t,
  type Lang,
} from '@/lib/catalog';
import { getFabrics } from '@/lib/fabrics';
import { getGalleries } from '@/lib/galleries';
import { isLang } from '@/lib/i18n';

import '@/styles/pages/shop.css';

export const dynamic = 'force-dynamic';

export default async function ShopPage({ params }: { params: { lang: string } }) {
  if (!isLang(params.lang)) notFound();
  const lang = params.lang as Lang;
  const isEn = lang === 'en';
  const cur = isEn ? 'USD' : 'HKD';
  const fabrics = (await getFabrics()).filter((f) => f.stock > 0);
  const galleries = await getGalleries();
  const CN_NUM = ['一', '二', '三'];

  return (
    <>
      <SiteHeader lang={lang} active="jackets" />

      <section className="shop-hero">
        <span className="kicker">
          {isEn ? 'all in season · 2026 a/w' : '本季全部 · 二〇二六 a/w'}
        </span>
        <h1>
          {isEn ? (
            <>All in season ·<br />nine styles<span className="small">Three archetypes, nine styles in this season.</span></>
          ) : (
            <>本季外套 ·<br />九款風格<span className="small">三種原型，九款風格。</span></>
          )}
        </h1>
      </section>

      <div className="archetypes">
        {SILHOUETTES.map((sil, i) => {
          const minPrice = sil.basePrice[cur];
          return (
            <Link key={sil.id} className="archetype" href={`/${lang}/jacket/${sil.slug}`}>
              <div className="hero" style={{ backgroundImage: `url(${galleryImageSrc((galleries[sil.id] && galleries[sil.id][0]) || sil.hero)})` }} />
              <div className="body">
                <div className="num">○ {isEn ? i + 1 : CN_NUM[i] || i + 1} · {sil.id}</div>
                <h2>{t(sil.name, lang)}</h2>
                <div className="latin">{sil.latin}</div>
                <p>{t(sil.tagline, lang)}</p>
                <div className="foot">
                  <div className="price">
                    <span className="from">{isEn ? 'from' : '起'}</span>
                    {fmt(minPrice, cur)}
                  </div>
                  <span className="cta">{isEn ? 'Configure →' : '進入訂製 →'}</span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="shop-section-head">
        <div>
          <span className="kicker">{isEn ? 'curated' : 'curated · 九款'}</span>
          <h2>{isEn ? 'Nine styles in season' : '本季 · 九款風格'}</h2>
        </div>
      </div>

      <CuratedGrid lang={lang} fabrics={fabrics} />

      <section className="shop-cta">
        <h2>{isEn ? 'Pick a jacket — or start from a cloth.' : '挑一件外套 · 或由一塊布料開始。'}</h2>
        <div className="actions">
          <Link className="btn btn-primary" href={`/${lang}/fabrics`}>
            {isEn ? 'Browse the cloth' : '瀏覽布料目錄'}
          </Link>
        </div>
      </section>

      <SiteFooter lang={lang} />
    </>
  );
}
