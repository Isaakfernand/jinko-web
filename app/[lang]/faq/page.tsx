import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { isLang } from '@/lib/i18n';
import { type Lang } from '@/lib/catalog';

interface QA {
  label: string;
  q: string;
  a: string;
}

export default function FaqPage({ params }: { params: { lang: string } }) {
  if (!isLang(params.lang)) notFound();
  const lang = params.lang as Lang;
  const isEn = lang === 'en';

  const faqs: QA[] = isEn
    ? [
        {
          label: 'order · 01',
          q: "I've never ordered semi-order before. Where do I start?",
          a: 'On any jacket page, pick one of the three archetypes, a cloth for this season, and your size — adjusting any measurement as you go. If you want to feel the cloth first, request three swatches (free) before committing. Everything is online; there is no shop to visit.',
        },
        {
          label: 'order · 02',
          q: 'Can I just order swatches without a jacket?',
          a: 'Yes. Each customer is entitled to three free swatches per season (10 × 10 cm), drawn from the full set of fourteen. Use the "send swatches" button at the bottom-right of the configurator; they arrive within five business days.',
        },
        {
          label: 'order · 03',
          q: 'Can I cancel after placing an order?',
          a: 'Within thirty-six hours of ordering, yes — a full refund. Once the cloth has been cut (usually seven days after pattern sign-off) cancellation is no longer possible: the cloth has been altered irreversibly.',
        },
        {
          label: 'measure · 01',
          q: 'Can I send you a jacket I already own?',
          a: "Yes, and it's the most accurate method. Send it to the atelier (in Japan — address on your confirmation). We take seventeen measurements off the garment and use it as the pattern base. Your jacket comes back within two weeks, untouched.",
        },
        {
          label: 'measure · 02',
          q: 'What if I measured wrong on the first try?',
          a: 'Within fourteen days of delivery, anything off — shoulder, sleeve, length, waist, neck — is altered free of charge, including return DHL. Turnaround is two to three weeks.',
        },
        {
          label: 'fabric · 01',
          q: 'When does the seasonal fabric change?',
          a: 'Twice a year — April for spring/summer, October for autumn/winter. Existing customers receive an email two weeks before the new season goes live. Orders already in production are unaffected.',
        },
        {
          label: 'fabric · 02',
          q: "Can I request a cloth that isn't in the current season?",
          a: 'Yes, with a surcharge. We can order from the full Loro Piana, Drapers, and Vitale Barberis catalogues (about three thousand cloths). Lead time extends by two to three weeks; minimum cut is 2.8 m and any remainder ships to you. Send the mill reference number from the contact page.',
        },
        {
          label: 'shipping · 01',
          q: 'How long from order to delivery?',
          a: 'Six to eight weeks on average. Three to four weeks of cutting and sewing, one week of in-house quality checks, three to five days of DHL Express. The full schedule is in the confirmation email you receive three days after ordering.',
        },
        {
          label: 'shipping · 02',
          q: 'Do you ship to Hong Kong, Southeast Asia, North America?',
          a: 'Yes. Japan, Hong Kong, Singapore, Malaysia, Macau, and Korea are served direct by DHL with shipping included in the list price. For other regions (mainland China, US, EU, Australia), email us before ordering for a quote.',
        },
        {
          label: 'care · 01',
          q: 'How often should a wool jacket be dry-cleaned?',
          a: 'Once or twice a season is plenty. Over-cleaning makes fibres brittle. After each wear, brush the nap with a horsehair brush and air for twenty-four hours; that is usually enough. See the alterations & care page for more.',
        },
        {
          label: 'care · 02',
          q: "There's a small hole. Can it be mended?",
          a: "Usually yes. Every jacket ships with a 30 × 30 cm offcut of the original cloth, tucked into the box for exactly this. Email a photo and we'll assess and quote — most repairs come in under US$ 60.",
        },
      ]
    : [
        {
          label: '訂購 · 一',
          q: '第一次訂製，要從哪裡開始？',
          a: '在任何一個外套頁，挑一款原型、一塊本季布料與尺寸，每項可微調。想先確認手感，可免費索取三塊布樣，再決定是否下單。整個過程完全線上，不需到店。',
        },
        {
          label: '訂購 · 二',
          q: '可以一次只買布樣嗎？',
          a: '可以。每位顧客每季可寄三塊免費布樣（10×10 公分），含本季全部十四款。配置器右下角的「寄送布樣」按鈕進入，五個工作日內到達。',
        },
        {
          label: '訂購 · 三',
          q: '下單後可以取消嗎？',
          a: '下單後三十六小時內可全額退款。一旦布料剪裁開始（通常在版型確認後第七日），即無法取消 — 因為布已動刀，不可逆。',
        },
        {
          label: '量身 · 一',
          q: '可以寄一件合身的舊外套讓你們複製版型嗎？',
          a: '可以。這是最準的方法。請寄至工房（日本・地址附於下單後的確認信），我們在外套上量取十七項尺寸，作為版型基礎。舊外套於兩週內以原狀寄回。',
        },
        {
          label: '量身 · 二',
          q: '第一次量錯了怎麼辦？',
          a: '外套寄達後十四日內，肩、袖、衣長、腰、領圍任何一處不合，免費修改一次（含來回 DHL 運費）。修改週期約二至三週。',
        },
        {
          label: '布料 · 一',
          q: '本季的布料什麼時候會換？',
          a: '每年四月（春夏）與十月（秋冬）各換一次。新一季布料上線前兩週會發信通知舊客戶。已下單但未進入裁製的布料，不受換季影響。',
        },
        {
          label: '布料 · 二',
          q: '可以指定本季以外的布料嗎？',
          a: '可以，需另計。我們可代購 Loro Piana、Drapers、Vitale Barberis 等廠商的當季全目錄（約三千款）。代購週期延長二至三週，最低裁量為 2.8 公尺，多餘布料寄至您手上。請於聯絡頁提出，附上您要的款號。',
        },
        {
          label: '運送 · 一',
          q: '從下單到收到，需要多久？',
          a: '平均六至八週。版型確認後三至四週裁製、一週工房內檢查、三至五日 DHL 送達。完整時程於下單後第三日的確認信中告知。',
        },
        {
          label: '運送 · 二',
          q: '有寄到香港、東南亞嗎？',
          a: '有。日本、香港、新加坡、馬來西亞、澳門、韓國 DHL 直送，運費已含於外套標價中。其他地區請於聯絡頁提出，工房會單獨報價。',
        },
        {
          label: '保養 · 一',
          q: '羊毛外套要多久乾洗一次？',
          a: '每季一至兩次即可。過度乾洗會讓纖維脆化。穿後以馬鬃刷順毛、晾於通風處二十四小時，多半已足夠。詳見「修改保養」頁。',
        },
        {
          label: '保養 · 二',
          q: '外套有小破洞，可以補嗎？',
          a: '可以。每件外套出廠時，工房會保留一段同布料（約 30×30 公分），供日後補丁使用。請拍照聯絡工房，我們評估後告知是否寄回修補。修補費用視損傷程度而定，多數情況低於 HK$ 500。',
        },
      ];

  return (
    <>
      <SiteHeader lang={lang} active="about" />

      <main>
        <section className="rough-hero">
          <div className="container">
            <span className="kicker">
              {isEn
                ? 'frequently asked · 常見問題'
                : '常見問題 · frequently asked'}
            </span>
            <h1>
              {isEn ? (
                <>
                  Questions we hear ·<br />most often
                </>
              ) : (
                <>
                  客人最常·<br />問我們的
                </>
              )}
              <span className="small">
                {isEn
                  ? 'answered straight — five categories, plain language'
                  : 'questions we hear most often — answered straight'}
              </span>
            </h1>
            <p className="lede">
              {isEn
                ? 'Five categories — ordering, measuring, fabric, shipping, care — and the questions we field every month. For anything else, write to the atelier; we reply within forty-eight hours.'
                : '這頁收錄訂購、量身、布料、運送、保養五大類別中，每月最常被問到的問題。其餘問題請直接聯絡工房 — 我們在四十八小時內回覆。'}
            </p>
          </div>
        </section>

        <section className="rough-body">
          <div className="container">
            <div className="rough-faq">
              {faqs.map((item, i) => (
                <details key={i}>
                  <summary>
                    <span className="label">{item.label}</span>
                    <span>{item.q}</span>
                    <span className="plus">+</span>
                  </summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="rough-cta">
          <div className="container">
            <h2>
              {isEn ? (
                <>
                  Don&apos;t see your question ·<br />write to us directly
                </>
              ) : (
                <>
                  沒看到您的問題 ·<br />直接寫信給我們
                </>
              )}
            </h2>
            <p>
              {isEn
                ? 'Every message lands with a tailor on duty at the atelier. We reply within forty-eight hours, in English, Chinese, or Japanese.'
                : '所有訊息由工房親自回覆，平均回覆時間四十八小時內。中、英、日文皆可。'}
            </p>
            <div className="actions">
              <Link className="btn btn-primary" href={`/${lang}/contact`}>
                {isEn ? 'Contact the atelier' : '聯絡工房'}{' '}
                <span className="l">contact</span>
              </Link>
              <Link className="btn btn-ghost" href={`/${lang}`}>
                {isEn ? 'Back to home →' : '回首頁 →'}
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter lang={lang} />
    </>
  );
}
