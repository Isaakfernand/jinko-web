import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { isLang } from '@/lib/i18n';
import { type Lang } from '@/lib/catalog';

export default function AlterationsPage({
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
                ? 'alterations & care · 修改保養'
                : '修改保養 · alterations & care'}
            </span>
            <h1>
              {isEn ? (
                <>
                  One jacket ·<br />worn for a decade
                </>
              ) : (
                <>
                  一件外套·<br />陪您十年
                </>
              )}
              <span className="small">
                a jacket made well should last a decade — here is how we keep it
                that way
              </span>
            </h1>
            <p className="lede">
              {isEn
                ? 'Jackets are made to be worn, and wear is inevitable. Our alterations and care programme is built around the idea of wearing one well, for a long time.'
                : '外套是要穿上身的，磨損是必然。珍光的修改與保養政策，是把它穿得久、穿得好的這件事，做到底。'}
            </p>
          </div>
        </section>

        <section className="rough-body">
          <div className="container">
            <div className="rough-grid">
              <div className="label">
                {isEn ? (
                  <>
                    ○ 01<br />first alteration
                  </>
                ) : (
                  <>
                    ○ 一<br />初次修改
                  </>
                )}
              </div>
              <div>
                <h3>{isEn ? 'One free alteration' : '免費修改一次'}</h3>
                <p>
                  {isEn
                    ? 'Within fourteen days of delivery, if anything is off — shoulder line, sleeve length, body length, waist, neck — the atelier arranges DHL pickup, alters, and ships back, all at no charge. Turnaround is two to three weeks.'
                    : '外套寄達後十四日內，若肩線、袖長、衣長、腰身、領圍任何一處不合，工房會以 DHL 收件、修改、回寄 — 全程免費。修改週期約二至三週。'}
                </p>
                <p>
                  {isEn
                    ? "Please attach front, side, and back photos to your order page along with a short note. We'll reply whether a return is needed, or whether a local tailor can take care of it."
                    : '請於試穿後拍攝正面、側面、背面三張照片，連同說明上傳訂單頁，工房會回覆您是否需寄回，或可現場拆改。'}
                </p>
              </div>
            </div>

            <div className="rough-grid">
              <div className="label">
                {isEn ? (
                  <>
                    ○ 02<br />long-term alterations
                  </>
                ) : (
                  <>
                    ○ 二<br />長期修改
                  </>
                )}
              </div>
              <div>
                <h3>
                  {isEn ? 'Bodies change · we follow' : '體型改變・我們也跟著改'}
                </h3>
                <p>
                  {isEn
                    ? 'A weight change of five kilograms either way and your jacket no longer fits. From the second year onwards, we offer major alterations at cost:'
                    : '體重增減超過五公斤，外套自然不合身。第二年起，我們以成本價提供主要修改：'}
                </p>
                <ul>
                  {isEn ? (
                    <>
                      <li>Waist out or in · US$ 60</li>
                      <li>Sleeve length (original cuff retained) · US$ 40</li>
                      <li>Shoulder reset · US$ 105</li>
                      <li>Body shortened · US$ 40</li>
                    </>
                  ) : (
                    <>
                      <li>腰身放大或收窄 · HK$ 470</li>
                      <li>袖長調整（保留原始袖口扣）· HK$ 310</li>
                      <li>肩線重新處理 · HK$ 820</li>
                      <li>衣長截短 · HK$ 310</li>
                    </>
                  )}
                </ul>
                <p>
                  {isEn
                    ? 'Non-structural repairs — loose stitching, replacement buttons, lining, pocket bag — are free for life.'
                    : '非結構性的修補（脫線、釦子、襯裡、口袋內襯）— 第一年內免費；之後依工時計費，多數低於 HK$ 200。'}
                </p>
              </div>
            </div>

            <div className="rough-grid">
              <div className="label">
                {isEn ? (
                  <>
                    ○ 03<br />everyday care
                  </>
                ) : (
                  <>
                    ○ 三<br />日常保養
                  </>
                )}
              </div>
              <div>
                <h3>{isEn ? "Don't over-dry-clean" : '不要太常乾洗'}</h3>
                <p>
                  {isEn
                    ? 'A wool jacket needs dry-cleaning once or twice a season — no more. After wearing, brush the nap with a horsehair brush and air it on a wide wooden hanger for twenty-four hours. That is enough most of the time.'
                    : '羊毛外套每季乾洗一至兩次即可。穿著後以馬鬃刷順毛、晾於通風處二十四小時，多數時候已足夠。'}
                </p>
                <p>
                  {isEn
                    ? 'Frequent dry-cleaning makes the wool brittle and stiffens the canvas. Our rule of thumb: one cleaning for every ten wears.'
                    : '過度乾洗會讓羊毛纖維脆化、襯裡變硬。我們建議：穿十次乾洗一次。'}
                </p>
                <ul>
                  {isEn ? (
                    <>
                      <li>Horsehair brush · after each wear</li>
                      <li>Air dry · twenty-four hours</li>
                      <li>Wide wooden hanger</li>
                      <li>Dry clean · once or twice per season</li>
                    </>
                  ) : (
                    <>
                      <li>馬鬃刷順毛 · 每次穿後</li>
                      <li>晾於通風處 · 二十四小時</li>
                      <li>掛於寬肩衣架 · 木製</li>
                      <li>乾洗 · 每季一至兩次</li>
                    </>
                  )}
                </ul>
              </div>
            </div>

            <div className="rough-grid">
              <div className="label">
                {isEn ? (
                  <>
                    ○ 04<br />seasonal storage
                  </>
                ) : (
                  <>
                    ○ 四<br />季節收納
                  </>
                )}
              </div>
              <div>
                <h3>{isEn ? 'Putting winter away' : '春末・夏初的收法'}</h3>
                <p>
                  {isEn
                    ? 'Heavy wool jackets retire at the end of April. Before storing, dry-clean once — even if the garment looks clean. Perspiration and skin oils oxidise into the cloth over the warm months and become impossible to remove.'
                    : '冬季外套於四月底、五月初退役。收納前須完整乾洗一次（即使看起來乾淨 — 汗漬與皮脂會在儲藏期間氧化變色）。'}
                </p>
                <p>
                  {isEn
                    ? 'Store in a breathable garment bag (never plastic) with cedar blocks or lavender to deter moths. Air it out for an hour every two months.'
                    : '外套收於透氣防塵袋（非塑膠袋），袋中放入薰衣草或樟腦防蛀。每兩個月取出通風一次。'}
                </p>
              </div>
            </div>

            <div className="rough-grid">
              <div className="label">
                {isEn ? (
                  <>
                    ○ 05<br />accidents
                  </>
                ) : (
                  <>
                    ○ 五<br />意外損傷
                  </>
                )}
              </div>
              <div>
                <h3>{isEn ? 'Holes, burns, stains' : '有破洞・燒洞・染色'}</h3>
                <p>
                  {isEn
                    ? "A small hole in wool is usually mendable. Send us a photo — every jacket leaves the atelier with a piece of the original cloth (around 30 × 30 cm) tucked into its box, kept for repairs exactly like this. Reweaving is usually cheaper than you'd guess."
                    : '羊毛外套的破洞，多數可補。請拍照寄至工房，我們會評估是否能以同布補丁（每件外套出廠時，工房會留一小段同布料供日後補丁）或重織修復。'}
                </p>
                <p>
                  {isEn
                    ? 'If damage is beyond repair, we provide an honest assessment and salvage the metal hardware for use on a future commission.'
                    : '若損傷無法修復，我們會給您工房估價，並協助回收金屬釦件至下一件外套上。'}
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
                  Need a repair ·<br />write to the atelier
                </>
              ) : (
                <>
                  需要送修 ·<br />請聯絡工房
                </>
              )}
            </h2>
            <p>
              {isEn
                ? 'Submit a request from your order page, or email the atelier directly. We reply within forty-eight hours with estimated turnaround and cost.'
                : '於訂單頁提交修改申請，或直接寄信給工房 — 我們會在四十八小時內回覆您是否需寄回、預估時程與費用。'}
            </p>
            <div className="actions">
              <Link className="btn btn-primary" href={`/${lang}/contact`}>
                {isEn ? 'Submit a request' : '提交修改申請'}{' '}
                <span className="l">request</span>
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
