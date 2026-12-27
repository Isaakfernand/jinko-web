import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { isLang } from '@/lib/i18n';
import { type Lang } from '@/lib/catalog';
import { getDesignTokens } from '@/lib/design-tokens';
import { renderRichText } from '@/lib/richText';

import '@/styles/pages/about.css';

export const dynamic = 'force-dynamic';

export default async function AboutPage({ params }: { params: { lang: string } }) {
  if (!isLang(params.lang)) notFound();
  const lang = params.lang as Lang;
  const isEn = lang === 'en';
  const tokens = await getDesignTokens();

  return (
    <>
      <SiteHeader lang={lang} active="about" />

      <main>
        <section className="about-hero">
          <div className="container">
            <span className="kicker">
              {isEn ? 'about jinko' : '關於珍光 · about jinko'}
            </span>
            <h1>
              {renderRichText(isEn ? tokens.heroTextEn : tokens.heroTextZh)}
              <span className="small">
                {isEn
                  ? 'We make Italian and English mill cloth wearable at a fair price.'
                  : 'Good clothes should not be a luxury'}
              </span>
            </h1>
            <p className="lede">
              {renderRichText(isEn ? tokens.bodyTextEn : tokens.bodyTextZh)}
            </p>
            <p className="lede">
              {isEn
                ? "We've always believed a jacket is seventy percent fabric, thirty percent tailoring. The fabric, only a handful of mills in the world can weave. The tailoring, takes time and a pair of trained hands. Everything else — the brand, the boutique, the campaign — you don't feel any of it once the jacket is on."
                : '我們始終相信：一件外套的好壞，七成在於布料，三成在於裁工。前者，世上只有那幾家織造廠能做；後者，靠的是時間與雙手。剩下的層層加價 — 品牌、門市、廣告 — 從來不是您穿上身會感覺到的部分。'}
            </p>
          </div>
        </section>

        <section className="about-pull">
          <div className="container">
            <blockquote>
              {renderRichText(isEn ? tokens.quoteTextEn : tokens.quoteTextZh)}
            </blockquote>
            <cite>
              {isEn ? '— Founder · 2026' : '— 創立者 · 二〇二六年'}
            </cite>
          </div>
        </section>

        <section className="about-principles">
          <div className="container">
            <div className="head">
              <span className="kicker">
                {isEn ? 'two principles' : '兩條原則 · two principles'}
              </span>
              <h2>
                {isEn ? (
                  <>
                    How we keep<br />the price honest
                  </>
                ) : (
                  <>
                    我們如何<br />把價錢做下來
                  </>
                )}
              </h2>
            </div>
            <div className="grid">
              <div className="item">
                <div className="num">{isEn ? '○ 01' : '○ 一'}</div>
                <div className="glyph">無</div>
                <h3>{isEn ? 'No stores, no stock' : '不設門市・無存貨'}</h3>
                <p>
                  {isEn
                    ? "No Ginza window. No Xinyi flagship. Every order is placed online and only cut once you've confirmed it. No rent, no end-of-season markdowns we have to bake into the next collection."
                    : '所有訂單於線上完成，每件外套確認後才開始裁製。沒有租金、沒有過季存貨需要打折處理。'}
                </p>
              </div>
              <div className="item">
                <div className="num">{isEn ? '○ 02' : '○ 二'}</div>
                <div className="glyph">直</div>
                <h3>
                  {isEn ? 'Atelier to your door' : '從工房直送您手上'}
                </h3>
                <p>
                  {isEn
                    ? 'Sewn in our Japan atelier, shipped DHL direct. No distributors, no department-store cut. Fewer than five pairs of hands ever touch your jacket — from loom to your front door.'
                    : '工房縫好之後，DHL 直接送達。沒有經銷商、沒有百貨抽成。一件外套經手的人，從織造到您門口，少於五位。'}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="about-pricing">
          <div className="container">
            <div className="head">
              <span className="kicker">
                {isEn ? 'same cloth, two prices' : '同一塊布 · same cloth, two prices'}
              </span>
              <h2>
                {isEn ? (
                  <>The same Loro Piana wool, two ways</>
                ) : (
                  <>
                    同樣的 Loro Piana <br />
                    <div>羊毛 280 克</div>
                  </>
                )}
              </h2>
              <p>
                {isEn
                  ? "Estimated breakdown — the same Loro Piana navy windowpane wool, this season's cloth, sold through two channels. We're not knocking anyone's craft; we just want you to see where the money goes."
                  : '下表為公開資訊估算 — 同一塊本季 Loro Piana 紺青窗格羊毛布料，由不同通路出品，到顧客手上的最終價差。我們不諱言其他品牌的工藝，只是想讓您看清楚錢花在哪裡。'}
              </p>
            </div>
            <div className="compare">
              <div className="col theirs">
                <div className="label">
                  {isEn ? 'traditional luxury' : '傳統精品 · traditional luxury'}
                </div>
                <div className="name">
                  {isEn ? 'Italian RTW house' : '義式精品成衣'}
                </div>
                <div className="row">
                  <span>{isEn ? 'Cloth cost' : '布料成本'}</span>
                  <span className="v">{isEn ? 'US$ 195' : 'HK$ 1,520'}</span>
                </div>
                <div className="row">
                  <span>{isEn ? 'Tailoring labour' : '裁製工資'}</span>
                  <span className="v">{isEn ? 'US$ 250' : 'HK$ 1,950'}</span>
                </div>
                <div className="row">
                  <span>
                    {isEn ? 'Brand · retail · marketing' : '品牌・門市・廣告'}
                  </span>
                  <span className="v">{isEn ? 'US$ 1,180' : 'HK$ 9,200'}</span>
                </div>
                <div className="row">
                  <span>{isEn ? 'Department-store cut' : '百貨抽成'}</span>
                  <span className="v">{isEn ? 'US$ 685' : 'HK$ 5,340'}</span>
                </div>
                <div className="total">
                  <span>{isEn ? 'You pay' : '顧客付出'}</span>
                  <span>{isEn ? 'US$ 2,310' : 'HK$ 18,020'}</span>
                </div>
              </div>
              <div className="col">
                <div className="label">{isEn ? 'jinko' : '珍光 · jinko'}</div>
                <div className="name">
                  {isEn ? 'Jinko semi-order' : '珍光半訂製'}
                </div>
                <div className="row">
                  <span>{isEn ? 'Cloth cost' : '布料成本'}</span>
                  <span className="v">{isEn ? 'US$ 195' : 'HK$ 1,520'}</span>
                </div>
                <div className="row">
                  <span>{isEn ? 'Tailoring labour' : '裁製工資'}</span>
                  <span className="v">{isEn ? 'US$ 360' : 'HK$ 2,810'}</span>
                </div>
                <div className="row">
                  <span>{isEn ? 'Online operations' : '線上營運'}</span>
                  <span className="v">{isEn ? 'US$ 200' : 'HK$ 1,560'}</span>
                </div>
                <div className="row">
                  <span>{isEn ? 'Honest margin' : '合理利潤'}</span>
                  <span className="v">{isEn ? 'US$ 140' : 'HK$ 1,090'}</span>
                </div>
                <div className="total">
                  <span>{isEn ? 'You pay' : '顧客付出'}</span>
                  <span>{isEn ? 'US$ 895' : 'HK$ 6,980'}</span>
                </div>
              </div>
            </div>
            <div className="footnote">
              {isEn
                ? 'Estimated from public market data · not a specific brand'
                : '數字為公開市調估算 · 不代表特定品牌'}
            </div>
          </div>
        </section>

        <section className="about-end">
          <div className="container">
            <h2>
              {isEn ? (
                <>
                  You pick the route ·<br />we&apos;ll handle the rest
                </>
              ) : (
                <>
                  由您選定路數 ·<br />餘下交予職人
                </>
              )}
            </h2>
            <p>
              {isEn
                ? 'Three silhouettes, fourteen cloths this season. Six to eight weeks from confirmation to your door. Thirty percent deposit, balance before shipping.'
                : '三種原型外套、多款本季布料。從選布到送達，四至八週。預付百分之三十，餘款於寄出前結清。'}
            </p>
            <div className="cta-row">
              <Link className="btn btn-primary" href={`/${lang}/shop`}>
                {isEn ? 'begin order' : '立即訂製'}{' '}
                {!isEn && <span className="l">begin</span>}
              </Link>
              <Link className="btn btn-ghost" href={`/${lang}`}>
                {isEn ? 'back home →' : '回首頁 →'}
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter lang={lang} />
    </>
  );
}
