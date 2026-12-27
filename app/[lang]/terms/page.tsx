import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { isLang } from '@/lib/i18n';
import { type Lang } from '@/lib/catalog';

export default function TermsPage({ params }: { params: { lang: string } }) {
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
              {isEn ? 'terms & privacy · 條款與隱私' : '條款與隱私 · terms & privacy'}
            </span>
            <h1>
              {isEn ? (
                <>
                  Plain language ·<br />eight short clauses
                </>
              ) : (
                <>
                  白話寫成 ·<br />條款八則
                </>
              )}
              <span className="small">
                {isEn
                  ? "no legal traps, no fine print fishing for permissions you didn't grant."
                  : "eight clauses, written in plain language — no legal traps, no fine print fishing for permissions you didn't grant."}
              </span>
            </h1>
            <p className="lede">
              {isEn
                ? 'Jinko is a small atelier, not a corporation. Our terms are written in plain English — each clause, one at a time: ordering, cancellation, returns, privacy, disputes.'
                : '珍光是小工房，不是大公司。我們以白話寫條款，一條一條說清楚 — 訂購、退換、隱私、爭議，比細字法律文件好懂。'}
            </p>
            <p className="lede">
              {isEn
                ? "Please read before ordering. Placing an order is taken as agreement to all eight clauses. If anything reads strangely, ask us on the contact page — we'll answer in the same plain register."
                : '下單前請讀完。下單即視為同意全部條款。若有疑問，於聯絡頁提出，我們以白話回覆。'}
            </p>
          </div>
        </section>

        <section className="rough-body">
          <div className="container">
            <div className="rough-grid">
              <div className="label">
                {isEn ? (
                  <>
                    ○ 01<br />order placed
                  </>
                ) : (
                  <>
                    ○ 一<br />訂購成立
                  </>
                )}
              </div>
              <div>
                <h3>
                  {isEn
                    ? '30 % deposit makes the order'
                    : '付款百分之三十・訂單成立'}
                </h3>
                <p>
                  {isEn
                    ? "Once you've chosen cloth, silhouette, and size in the configurator, a 30 % deposit puts the order in the queue. Within three days you receive a confirmation email with the production schedule, projected ship date, and the date the balance is due."
                    : '於配置器完成布料、版型、尺寸選擇後，支付百分之三十訂金 — 訂單即成立。我們會於三日內寄出確認信，內含完整裁製時程、預計寄出日、剩餘款項到期日。'}
                </p>
                <p>
                  {isEn
                    ? 'If no confirmation arrives within three days, check spam first, then email atelier@jinkocloths.jp. Until the deposit clears, the order is not considered placed.'
                    : '若三日內未收到確認信，請查垃圾信箱 — 仍未見，請聯絡 atelier@jinkocloths.jp。訂金未到帳前，訂單不視為成立。'}
                </p>
              </div>
            </div>

            <div className="rough-grid">
              <div className="label">
                {isEn ? (
                  <>
                    ○ 02<br />cancellation
                  </>
                ) : (
                  <>
                    ○ 二<br />取消
                  </>
                )}
              </div>
              <div>
                <h3>
                  {isEn
                    ? 'Full refund within thirty-six hours'
                    : '三十六小時內全額退'}
                </h3>
                <p>
                  {isEn
                    ? 'Within thirty-six hours of placing an order, email atelier@jinkocloths.jp to cancel — full deposit refunded within five business days, same route.'
                    : '下單後三十六小時內，可寄信至 atelier@jinkocloths.jp 全額取消，訂金五個工作日內原路退回。'}
                </p>
                <p>
                  {isEn
                    ? 'Between thirty-six hours and the start of cutting (usually day seven), you can still cancel, but the deposit is forfeit — the cloth has been reserved and the atelier scheduled.'
                    : '三十六小時後至布料剪裁開始前（通常為下單後第七日），可取消但訂金不退 — 我們已預留布料、排程裁製。'}
                </p>
                <p>
                  {isEn
                    ? 'Once cutting begins, cancellation is no longer possible: the cloth has been altered.'
                    : '布料剪裁開始後，無法取消 — 布已動刀，不可逆。'}
                </p>
              </div>
            </div>

            <div className="rough-grid">
              <div className="label">
                {isEn ? (
                  <>
                    ○ 03<br />returns
                  </>
                ) : (
                  <>
                    ○ 三<br />退換
                  </>
                )}
              </div>
              <div>
                <h3>
                  {isEn ? 'Alterable, not returnable' : '不合身可改・不可換'}
                </h3>
                <p>
                  {isEn
                    ? 'Semi-order garments are cut to your measurements and cloth choice. Each jacket is one of one, so the seven-day return window common to ready-to-wear does not apply.'
                    : '半訂製外套依您的尺寸與布料偏好裁製，每一件唯一無二，不適用一般成衣的七日鑑賞期退換。'}
                </p>
                <p>
                  {isEn
                    ? 'If something is off on arrival — shoulder, sleeve, length, waist, neck — reach the atelier within fourteen days. We alter once at no charge, including return DHL.'
                    : '若到府後肩、袖、衣長、腰、領圍任何一處不合，於十四日內聯絡工房，免費修改一次（含來回 DHL 運費）。'}
                </p>
                <p>
                  {isEn
                    ? "If there is an obvious defect — open seam, uneven dye, button falls off — we'll either refund in full or remake at our cost. Your call."
                    : '若顯有瑕疵 — 縫線開、布料染色不勻、紐釦掉落 — 全額退款或免費重製，由您選擇。'}
                </p>
              </div>
            </div>

            <div className="rough-grid">
              <div className="label">
                {isEn ? (
                  <>
                    ○ 04<br />balance
                  </>
                ) : (
                  <>
                    ○ 四<br />剩餘款項
                  </>
                )}
              </div>
              <div>
                <h3>
                  {isEn
                    ? 'Due three days before dispatch'
                    : '寄出前三日結清'}
                </h3>
                <p>
                  {isEn
                    ? 'When the jacket is finished, inspected, and ready to leave, you receive an email with the dispatch date and a payment link for the remaining 70 %. Please settle within three business days.'
                    : '外套完成、檢查通過、即將寄出時，工房會發信告知預計寄出日，並附剩餘百分之七十款項的付款連結。請於寄出前三個工作日內結清。'}
                </p>
                <p>
                  {isEn
                    ? 'If the balance is not settled, dispatch is delayed. After one week, a storage fee (US$ 8 per week) applies.'
                    : '逾期未結清，包裹延後寄出 — 每延一週，加收倉儲費 HK$ 50。'}
                </p>
              </div>
            </div>

            <div className="rough-grid">
              <div className="label">
                {isEn ? (
                  <>
                    ○ 05<br />personal data
                  </>
                ) : (
                  <>
                    ○ 五<br />個人資料
                  </>
                )}
              </div>
              <div>
                <h3>
                  {isEn ? 'Only what tailoring needs' : '只蒐集裁製必要資訊'}
                </h3>
                <p>
                  {isEn
                    ? 'We collect: name, email, shipping address, phone, body measurements (seven to seventeen points), and payment information (handled by Stripe; no card data is stored by the atelier).'
                    : '我們只蒐集：姓名、電郵、收件地址、電話、量身尺寸（七至十七項）、付款資訊（由 Stripe 處理，工房不留存）。'}
                </p>
                <p>
                  {isEn
                    ? 'We do not collect: national ID, date of birth (unless you volunteer it), browsing behaviour, device fingerprints, third-party tracking pixels.'
                    : '不蒐集：身分證字號、生日（除非您主動填寫）、瀏覽行為、裝置資訊、第三方追蹤。'}
                </p>
                <p>
                  {isEn
                    ? 'Your measurements live on an internal atelier database and are used only to inform future orders and alterations. Request deletion at any time by email.'
                    : '量身尺寸保存於工房內部資料庫，僅用於下次訂購、修改參考。可隨時寄信刪除。'}
                </p>
              </div>
            </div>

            <div className="rough-grid">
              <div className="label">
                {isEn ? (
                  <>
                    ○ 06<br />third parties
                  </>
                ) : (
                  <>
                    ○ 六<br />第三方
                  </>
                )}
              </div>
              <div>
                <h3>{isEn ? 'Three vendors · no others' : '三家・無他'}</h3>
                <p>
                  {isEn
                    ? 'We share necessary data with three third parties only:'
                    : '我們僅與下列三家第三方共享必要資料：'}
                </p>
                <ul>
                  {isEn ? (
                    <>
                      <li>Stripe — payment processing (name, card, amount)</li>
                      <li>
                        DHL Express — international shipping (name, address,
                        phone)
                      </li>
                      <li>
                        Mailchimp — order-related email (email, name, order ID)
                      </li>
                    </>
                  ) : (
                    <>
                      <li>Stripe — 付款處理（姓名、卡號、金額）</li>
                      <li>DHL Express — 國際派送（姓名、地址、電話）</li>
                      <li>Mailchimp — 寄送訂單通知信（電郵、姓名、訂單編號）</li>
                    </>
                  )}
                </ul>
                <p>
                  {isEn
                    ? 'We do not sell data, do not share with ad platforms, do not pass to partner brands.'
                    : '不販售資料、不共享於廣告平台、不轉介於合作品牌。'}
                </p>
              </div>
            </div>

            <div className="rough-grid">
              <div className="label">
                {isEn ? (
                  <>
                    ○ 07<br />intellectual property
                  </>
                ) : (
                  <>
                    ○ 七<br />智慧財產
                  </>
                )}
              </div>
              <div>
                <h3>
                  {isEn
                    ? 'Cloth belongs to the mill · patterns to the atelier'
                    : '布料屬廠商・版型屬工房'}
                </h3>
                <p>
                  {isEn
                    ? 'Cloth photographs and specifications on this site are licensed from the original mills (Loro Piana, Drapers, Vitale Barberis, etc.) — not for commercial download.'
                    : '本站布料圖片、規格資訊，授權自原廠（Loro Piana、Drapers、Vitale Barberis 等）— 不可下載商用。'}
                </p>
                <p>
                  {isEn
                    ? 'Our three archetype patterns (Standing Collar, M-65, Bomber) are original to the atelier and registered under the Japanese Design Act. Not for reproduction.'
                    : '三種原型外套版型（立領、M-65、Bomber）— 屬工房原創設計，已於日本意匠法登記，不可仿製。'}
                </p>
                <p>
                  {isEn
                    ? 'The "JINKO 珍光" wordmark, seal, and lining label are registered trademarks. Not for use on unlicensed goods.'
                    : '「珍光 JINKO」字樣、印章、外套內襯標籤設計 — 屬註冊商標，不可使用於非授權商品。'}
                </p>
              </div>
            </div>

            <div className="rough-grid">
              <div className="label">
                {isEn ? (
                  <>
                    ○ 08<br />disputes
                  </>
                ) : (
                  <>
                    ○ 八<br />爭議
                  </>
                )}
              </div>
              <div>
                <h3>
                  {isEn
                    ? 'Conversation first · law last'
                    : '先溝通・再法律'}
                </h3>
                <p>
                  {isEn
                    ? 'If a dispute arises, please write to atelier@jinkocloths.jp first. We reply within seven days with a written response and a proposed resolution.'
                    : '若有爭議，請先聯絡 atelier@jinkocloths.jp — 工房會於七日內提出書面回覆與解決方案。'}
                </p>
                <p>
                  {isEn
                    ? 'If we cannot agree within seven days, the matter is settled under Japanese law, with the Saitama District Court as the court of first instance. Customers in Hong Kong may alternatively bring action in the courts of Hong Kong; the atelier consents to that jurisdiction.'
                    : '七日內無法達成共識，依日本國法律，由埼玉地方裁判所為第一審管轄法院。香港顧客可選擇於香港法院提起訴訟，工房同意接受該管轄。'}
                </p>
                <p>
                  {isEn
                    ? 'As of these terms, the atelier has been operating for two years and has had no customer complaint escalate to litigation.'
                    : '截至此條款訂立日，工房成立兩年，未發生過進入訴訟的客訴。'}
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
                  Still have a question ·<br />write to us about it
                </>
              ) : (
                <>
                  讀完還有疑問 ·<br />寫信問清楚
                </>
              )}
            </h2>
            <p>
              {isEn
                ? 'Terms are meant to be clear to both sides — not to trap you. If anything reads strangely, feels unfair, or just needs confirmation, write to us.'
                : '條款是寫給雙方看的 — 不是用來困住您的。任何一條看不懂、覺得不公平、或想再確認 — 都可以寫信問。'}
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
