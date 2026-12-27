import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { FabricLibrary } from './FabricLibrary';
import { type Lang } from '@/lib/catalog';
import { getFabrics } from '@/lib/fabrics';
import { isLang } from '@/lib/i18n';

import '@/styles/pages/fabrics.css';

export const dynamic = 'force-dynamic';

export default async function FabricsPage({ params }: { params: { lang: string } }) {
  if (!isLang(params.lang)) notFound();
  const lang = params.lang as Lang;
  const isEn = lang === 'en';
  const fabrics = (await getFabrics()).filter((f) => f.stock > 0);
  const inStockCount = fabrics.length;

  return (
    <>
      <SiteHeader lang={lang} active="fabrics" />

      <section className="fl-hero">
        <div className="l">
          <span className="kicker">
            {isEn ? 'fabric library' : '布料目錄 · fabric library'}
          </span>
          <h1>
            {isEn ? (
              <>
                This season ·<br />eight cloths
                <span className="small">
                  Loro Piana, Drapers, VBC, Solbiati — sourced direct from the mills. Every cloth is traceable.
                </span>
              </>
            ) : (
              <>
                本季 ·<br />八款布料
                <span className="small">
                  義大利 Loro Piana、Drapers、VBC、Solbiati — 由本工房自原廠採購，每塊布料皆可追溯。
                </span>
              </>
            )}
          </h1>
        </div>
        <div className="r">
          <p>
            {isEn
              ? "Every jacket begins with a cloth. Eight in this season — Italian wools, English worsteds, and one lightweight linen for summer."
              : '每件外套始於一塊布。本季工房精選八款 — 義大利的細密、英國的厚實、亞麻的輕盈。'}
          </p>
          <p>
            {isEn ? (
              <>Choose up to <strong>three swatches</strong> (10×10 cm) below — we ship them free.</>
            ) : (
              <>於下方挑選 <strong>最多三塊</strong> 布樣（10×10 公分），免費寄至府上。</>
            )}
          </p>
        </div>
      </section>

      <div className="fl-stats">
        <div className="stat"><div className="v">{String(inStockCount).padStart(2, '0')}</div><div className="l">cloths in season</div></div>
        <div className="stat"><div className="v">04</div><div className="l">mills</div></div>
        <div className="stat"><div className="v">240–320</div><div className="l">g/m² weight range</div></div>
        <div className="stat"><div className="v">03</div><div className="l">free swatches</div></div>
      </div>

      <FabricLibrary lang={lang} fabrics={fabrics} />

      <section className="fl-custom">
        <div className="l">
          <h2>
            {isEn ? (
              <>Beyond the season ·<br />three thousand cloths to order</>
            ) : (
              <>本季之外 ·<br />三千款代購</>
            )}
          </h2>
          <p>
            {isEn
              ? 'If your cloth is not in this season, we can order from the full mill catalogues.'
              : '若您心儀的布料不在本季之列 — 我們可由原廠目錄代購。'}
          </p>
          <Link className="btn btn-secondary" href={`/${lang}/contact`}>
            {isEn ? 'Request a cloth' : '提出代購需求'} <span className="l">request</span>
          </Link>
        </div>
        <div className="r">
          <div className="item">
            <div className="k">{isEn ? 'Min. cut' : '最低裁量'}</div>
            <div className="v">2.8 m</div>
            <div className="d">{isEn ? 'Extra cloth ships with the jacket.' : '多餘布料寄至府上。'}</div>
          </div>
          <div className="item">
            <div className="k">{isEn ? 'Lead time' : '交期延長'}</div>
            <div className="v">2–3 wks</div>
            <div className="d">{isEn ? 'Mill to atelier before cutting.' : '原廠寄送後再啟動裁製。'}</div>
          </div>
          <div className="item">
            <div className="k">{isEn ? 'Catalogues' : '廠商目錄'}</div>
            <div className="v">{isEn ? '~3,000' : '三千款'}</div>
            <div className="d">Loro Piana, Drapers, VBC, Holland &amp; Sherry, Solbiati.</div>
          </div>
          <div className="item">
            <div className="k">{isEn ? 'Markup' : '最低代購額'}</div>
            <div className="v">+ 30 %</div>
            <div className="d">{isEn ? 'Mill freight, customs, atelier cutting time.' : '含原廠運費、報關、工房裁料工時。'}</div>
          </div>
        </div>
      </section>

      <SiteFooter lang={lang} />
    </>
  );
}
