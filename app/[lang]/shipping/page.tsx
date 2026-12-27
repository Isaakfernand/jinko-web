import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { isLang } from '@/lib/i18n';
import { type Lang } from '@/lib/catalog';

export default function ShippingPage({
  params,
}: {
  params: { lang: string };
}) {
  if (!isLang(params.lang)) notFound();
  const lang = params.lang as Lang;
  const isEn = lang === 'en';

  return (
    <>
      <SiteHeader lang={lang} active="about" />

      <main>
        <section className="rough-hero">
          <div className="container">
            <span className="kicker">
              {isEn
                ? 'shipping & duties · 運送資訊'
                : '運送資訊 · shipping & duties'}
            </span>
            <h1>
              {isEn ? (
                <>
                  From Japan ·<br />to your door
                </>
              ) : (
                <>
                  從日本工房·<br />到您門口
                </>
              )}
              <span className="small">
                DHL express · door to door · three to five business days
              </span>
            </h1>
            <p className="lede">
              {isEn
                ? 'Every jacket leaves our atelier in Japan on DHL Express — no middlemen, no transit warehouses. Shipping, customs handling, and import duties are included in the list price.'
                : '所有外套以 DHL 國際快遞自日本工房直送 — 無經銷商、無轉運倉。運費、報關手續、進口稅金，皆已含於外套標價中。'}
            </p>
          </div>
        </section>

        <section className="rough-body">
          <div className="container">
            <div className="rough-grid">
              <div className="label">
                {isEn ? (
                  <>
                    ○ 01<br />destinations
                  </>
                ) : (
                  <>
                    ○ 一<br />運送地區
                  </>
                )}
              </div>
              <div>
                <h3>
                  {isEn
                    ? 'Seven markets included · all others by quote'
                    : '七地直送・其餘地區單獨報價'}
                </h3>
                <p>
                  {isEn
                    ? 'To these seven markets, shipping is direct DHL and already included in the price:'
                    : '下列地區 DHL 直送，運費含於外套標價中，無需另計：'}
                </p>
                <ul>
                  {isEn ? (
                    <>
                      <li>Japan · within 2 days</li>
                      <li>Hong Kong · within 3 days</li>
                      <li>Hong Kong · within 3 days</li>
                      <li>Macau · within 3 days</li>
                      <li>Singapore · within 4 days</li>
                      <li>Malaysia · 4–5 days</li>
                      <li>South Korea · within 4 days</li>
                    </>
                  ) : (
                    <>
                      <li>香港 · 三日內</li>
                      <li>日本本土 · 二日內</li>
                      <li>香港 · 三日內</li>
                      <li>澳門 · 三日內</li>
                      <li>新加坡 · 四日內</li>
                      <li>馬來西亞 · 四至五日</li>
                      <li>韓國 · 四日內</li>
                    </>
                  )}
                </ul>
                <p>
                  {isEn
                    ? 'For all other destinations (mainland China, US, EU, Australia, etc.), please contact the atelier before ordering for a personalised shipping quote.'
                    : '其餘地區（含中國大陸、歐美、澳洲）請於下單前聯絡工房，我們會單獨報價。'}
                </p>
              </div>
            </div>

            <div className="rough-grid">
              <div className="label">
                {isEn ? (
                  <>
                    ○ 02<br />duties & taxes
                  </>
                ) : (
                  <>
                    ○ 二<br />運費・稅金
                  </>
                )}
              </div>
              <div>
                <h3>
                  {isEn ? 'The list price is what you pay' : '標價已含一切'}
                </h3>
                <p>
                  {isEn
                    ? 'The US$ / HK$ / SGD price shown on each jacket is a delivered-to-your-door price, including:'
                    : '外套頁面所示之 HK$ / US$ 標價，皆為「到府價」 — 包含：'}
                </p>
                <ul>
                  {isEn ? (
                    <>
                      <li>The garment itself</li>
                      <li>DHL Express international shipping</li>
                      <li>Local customs brokerage</li>
                      <li>Local import duty and sales tax</li>
                    </>
                  ) : (
                    <>
                      <li>商品本體</li>
                      <li>DHL 國際快遞運費</li>
                      <li>當地進口報關手續費</li>
                      <li>當地進口關稅與消費稅</li>
                    </>
                  )}
                </ul>
                <p>
                  {isEn
                    ? 'DHL will never present you with an additional invoice on delivery. If they do, send a photo to the atelier — we refund the full amount.'
                    : '您不會在收件時被 DHL 額外收取任何費用。若有，請拍照聯絡工房，我們全額退還。'}
                </p>
              </div>
            </div>

            <div className="rough-grid">
              <div className="label">
                {isEn ? (
                  <>
                    ○ 03<br />tracking
                  </>
                ) : (
                  <>
                    ○ 三<br />追蹤・通知
                  </>
                )}
              </div>
              <div>
                <h3>
                  {isEn
                    ? "You're notified at every step"
                    : '每一階段皆有通知'}
                </h3>
                <p>
                  {isEn
                    ? "As tailoring enters its final week, you'll receive an email with the projected dispatch date. On the day we ship, you receive a DHL tracking number by email and SMS."
                    : '裁製進入最後一週時，工房會發信告知預計寄出日。寄出當日，您會收到 DHL 追蹤單號（簡訊 + 電郵）。'}
                </p>
                <p>
                  {isEn
                    ? 'DHL calls on the morning of delivery to arrange a window. We recommend listing the order placer as recipient — customs in some markets requires the last four digits of an ID for clearance.'
                    : '派送當日 DHL 會以電話聯繫您指定收件時段。建議收件人為下單者本人 — 海關通關偶需身分證後四碼比對。'}
                </p>
              </div>
            </div>

            <div className="rough-grid">
              <div className="label">
                {isEn ? (
                  <>
                    ○ 04<br />packaging
                  </>
                ) : (
                  <>
                    ○ 四<br />包裝
                  </>
                )}
              </div>
              <div>
                <h3>
                  {isEn
                    ? 'Paulownia box · garment bag · spares'
                    : '木匣・防塵袋・補丁'}
                </h3>
                <p>
                  {isEn
                    ? 'Each jacket is wrapped in acid-free tissue, slipped into a breathable cotton garment bag, and laid into a paulownia wood box stamped with the Jinko mark. The box is meant to stay with the jacket for off-season storage.'
                    : '每件外套以無酸薄紙包覆，置於透氣防塵袋中，再放入印有「珍光」字樣的桐木匣。木匣可長期收納外套（夏季退役時用）。'}
                </p>
                <p>
                  {isEn
                    ? 'Tucked into the box, every order also includes:'
                    : '同一木匣內附：'}
                </p>
                <ul>
                  {isEn ? (
                    <>
                      <li>Matching cloth offcut · 30 × 30 cm</li>
                      <li>Spare buttons · 3</li>
                      <li>Horsehair brush · 1</li>
                      <li>Care guide card · English / Chinese / Japanese</li>
                    </>
                  ) : (
                    <>
                      <li>同布料補丁布 · 30×30 公分</li>
                      <li>備用釦 · 三顆</li>
                      <li>馬鬃刷 · 一支</li>
                      <li>保養指南卡 · 中英對照</li>
                    </>
                  )}
                </ul>
              </div>
            </div>

            <div className="rough-grid">
              <div className="label">
                {isEn ? (
                  <>
                    ○ 05<br />missed delivery
                  </>
                ) : (
                  <>
                    ○ 五<br />無法收件
                  </>
                )}
              </div>
              <div>
                <h3>
                  {isEn
                    ? 'Three attempts · then to pickup'
                    : '三次派送・改寄取貨點'}
                </h3>
                <p>
                  {isEn
                    ? 'DHL attempts delivery three times. After that, the parcel is held at the nearest DHL service point for seven days for pickup with your tracking number. If unclaimed, the parcel returns to the atelier and a redelivery fee (around US$ 40) applies.'
                    : 'DHL 會嘗試派送三次。三次未果，包裹保留於最近的 DHL 取貨點七日，可憑單號自取。逾期未取，包裹退回工房，重新寄出之運費由顧客負擔（約 HK$ 300）。'}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="rough-cta">
          <div className="container">
            <h2>
              {isEn ? (
                <>
                  Shipping question ·<br />write to the atelier
                </>
              ) : (
                <>
                  有運送相關問題 ·<br />聯絡工房
                </>
              )}
            </h2>
            <p>
              {isEn
                ? 'For quotes outside the seven core markets, corporate orders, or expedited service, please contact us directly.'
                : '非直送地區的報價、企業大宗訂購、緊急加急服務，皆於聯絡頁提出。'}
            </p>
            <div className="actions">
              <Link className="btn btn-primary" href={`/${lang}/contact`}>
                {isEn ? 'Contact the atelier' : '聯絡工房'}{' '}
                <span className="l">contact</span>
              </Link>
              <Link className="btn btn-ghost" href={`/${lang}/faq`}>
                {isEn ? 'Read the FAQ →' : '常見問題 →'}
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter lang={lang} />
    </>
  );
}
