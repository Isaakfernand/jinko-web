import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { ContactForm } from './ContactForm';
import { isLang } from '@/lib/i18n';
import { type Lang } from '@/lib/catalog';

export default function ContactPage({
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
              {isEn ? 'contact · 聯絡我們' : '聯絡我們 · contact'}
            </span>
            <h1>
              {isEn ? (
                <>
                  From the atelier ·<br />answered in person
                </>
              ) : (
                <>
                  由工房·<br />親自回覆
                </>
              )}
              <span className="small">
                {isEn
                  ? 'every message lands with a tailor on duty in japan — answered within 48 hours, in english, chinese, or japanese.'
                  : 'every message lands on a tailor’s desk in our japan atelier — answered within 48 hours, in chinese, english or japanese.'}
              </span>
            </h1>
            <p className="lede">
              {isEn
                ? 'Jinko has no call centre. Every email lands in a shared inbox at the atelier; whichever tailor is on duty, or the founder, replies in turn. Average response time is forty-eight hours, slightly longer over weekends.'
                : '珍光不設客服中心。所有訊息直接寄至工房的共用信箱，由當班的職人或店主擇一回覆 — 平均回覆時間四十八小時內，週末稍長。'}
            </p>
            <p className="lede">
              {isEn
                ? 'For urgent matters — orders in production, shipping, alterations in transit — prefix the subject line with "URGENT · 急" and we’ll bump it to the top.'
                : '急件（已下單、運送、版型修改）請於信件主旨前加註「急 · URGENT」字樣，我們會優先處理。'}
            </p>
          </div>
        </section>

        <section className="rough-body">
          <div className="container">
            <div className="rough-contact-grid">
              <div className="channel">
                <div className="label">
                  {isEn ? '○ 01 · email' : '○ 一 · 電子郵件'}
                </div>
                <h3>atelier@jinkocloths.jp</h3>
                <p>
                  {isEn
                    ? 'The main line for orders, measurements, fabric questions, and shipping. English, Chinese, and Japanese all welcome.'
                    : '所有訂購、量身、布料、運送相關問題的主要聯絡方式。中文、英文、日文皆可。'}
                </p>
                <p>
                  {isEn
                    ? "If you've already placed an order, please include your six-digit order number (e.g. J-258104) — it cuts our reply time roughly in half."
                    : '已下單的客人請附上訂單編號（六位數，如 J-258104）— 可大幅縮短回覆時間。'}
                </p>
                <span className="v">→ atelier@jinkocloths.jp</span>
              </div>
              <div className="channel">
                <div className="label">
                  {isEn ? '○ 02 · telephone' : '○ 二 · 工房電話'}
                </div>
                <h3>+81 3 5773 0420</h3>
                <p>
                  {isEn
                    ? 'Japan time, weekdays 10:00–18:00, answered in person. Japanese and Mandarin only.'
                    : '日本時間平日上午十點至下午六點，職人接聽。中文、日文。'}
                </p>
                <p>
                  {isEn
                    ? 'Outside business hours, please use email — the atelier does not run a voicemail line and missed calls are not returned.'
                    : '非營業時間請改以電郵聯絡 — 工房不設語音信箱，未接來電不會回撥。'}
                </p>
                <span className="v">→ +81 3 5773 0420</span>
              </div>
              <div className="channel">
                <div className="label">
                  {isEn ? '○ 03 · atelier' : '○ 三 · 工房地址'}
                </div>
                <h3>
                  {isEn ? (
                    <>
                      Japan
                    </>
                  ) : (
                    <>
                      日本
                    </>
                  )}
                </h3>
                <p>
                  {isEn
                    ? 'For returns, jackets sent in for pattern copying, and garments coming back for alteration, please email us first — we send the return address with your order confirmation.'
                    : '退件、寄回舊外套（用於版型複製）、寄回需修改的外套，請先來信，我們會隨確認信附上寄件地址。'}
                </p>
                <p>
                  {isEn
                    ? "We don't accept walk-ins. If you happen to be in Japan and would like to see the workshop, email ahead — we host short tours on Tuesday and Thursday afternoons."
                    : '工房不接受未預約的訪客 — 若您剛好在日本且想看裁製過程，請先以電郵預約，我們會安排職人帶看（週二、週四下午）。'}
                </p>
                <span className="v">→ cs@jinkocloths.jp</span>
              </div>
              <div className="channel">
                <div className="label">
                  {isEn ? '○ 04 · press' : '○ 四 · 媒體・合作'}
                </div>
                <h3>press@jinkocloths.jp</h3>
                <p>
                  {isEn
                    ? 'Press interviews, partnerships, bulk corporate orders, stockist or gallery inquiries — please write to this address.'
                    : '採訪、合作、企業大宗訂購、藝廊與選物店洽談，請寄此信箱。'}
                </p>
                <p>
                  {isEn
                    ? "We don't take co-brand commissions, but we welcome interviews with independent press and design publications. Reply times are slightly longer here (within a week)."
                    : '我們不接受品牌聯名委託，但歡迎獨立媒體、設計刊物的訪問。回覆時間較一般信箱稍長（一週內）。'}
                </p>
                <span className="v">→ press@jinkocloths.jp</span>
              </div>
            </div>

            <ContactForm lang={lang} />
          </div>
        </section>

        <section className="rough-cta">
          <div className="container">
            <h2>
              {isEn ? (
                <>
                  Or skip the question ·<br />and try a combination
                </>
              ) : (
                <>
                  不急著問問題 ·<br />直接開始試組合
                </>
              )}
            </h2>
            <p>
              {isEn
                ? 'Most questions are answered just by playing with the configurator — pick a cloth, try a silhouette, see what makes you stop.'
                : '大部分問題在配置器裡就能找到答案 — 點選布料、試版型，看看哪一塊布讓您停下來。'}
            </p>
            <div className="actions">
              <Link className="btn btn-primary" href={`/${lang}/shop`}>
                {isEn ? 'Begin order' : '立即訂製'}{' '}
                <span className="l">begin</span>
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
