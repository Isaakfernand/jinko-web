import Link from 'next/link';
import type { Metadata } from 'next';
import { t, type Bilingual, type Lang } from '@/lib/catalog';
import { pageMetadata } from '@/lib/seo';
import { EMAIL, PLACES } from '@/lib/terms';

export function generateMetadata({ params }: { params: { lang: Lang } }): Metadata {
  return pageMetadata({ lang: params.lang, path: '/help', title: { zh: '訂購、尺碼、運送與保養', en: 'Ordering, sizing, delivery and care' } });
}

const b = (en: string, zh: string): Bilingual => ({ en, zh });

const TOPICS: { id: string; title: Bilingual; qa: [Bilingual, Bilingual][] }[] = [
  { id: 'ordering', title: b('Ordering', '訂購'), qa: [
    [b('How do I order?', '如何訂購？'), b('Choose a jacket, a cloth and a size, and pay 30% to start. Everything happens online; there is no shop to visit.', '選外套、選布料、選尺碼，付三成訂金即開始製作。全程網上完成，不設門市。')],
    [b('Can I feel the cloth first?', '可以先摸布料嗎？'), b('Yes. We post up to three swatches each season, free. Tick them on the Cloth page and email the request.', '可以。每季可免費索取最多三款布樣。於「布料」頁勾選後以電郵送出即可。')],
    [b('Can I use a cloth you do not show?', '可以用網站以外的布料嗎？'), b('Often. We can order from the Loro Piana, Drapers and Vitale Barberis books. It costs more and adds two to three weeks. Send us the mill’s reference number.', '多數可以。我們可向 Loro Piana、Drapers、Vitale Barberis 訂布，需另行收費，並多等兩至三週。請提供布料編號。')],
    [b('Can I cancel?', '可以取消嗎？'), b('Within 36 hours you get everything back. After that you can still cancel until we cut the cloth, usually on day seven, but we keep the deposit. Once it is cut we cannot cancel.', '三十六小時內取消，全額退款。之後至裁布前（通常為第七日）仍可取消，但訂金不退。裁布後不能取消。')],
  ] },
  { id: 'sizing', title: b('Sizing', '尺碼'), qa: [
    [b('Which size am I?', '我該選哪個尺碼？'), b('Measure around the fullest part of your chest and add 8 to 12 cm. Match that to the finished chest: 44 is 88 cm, 46 is 92, 48 is 96, 50 is 100 and 52 is 104.', '量度胸部最豐滿處一圈，加 8 至 12 公分，對照成衣胸圍：44 碼 88 公分、46 碼 92、48 碼 96、50 碼 100、52 碼 104。')],
    [b('I am between sizes.', '我介乎兩個尺碼之間。'), b('Pick the closer one and use “Adjust the fit” on the jacket page. Each measurement moves by up to 4 cm.', '選較接近的一個，再於外套頁使用「調整合身度」，每項最多可增減 4 公分。')],
    [b('Can you copy a jacket I own?', '可以照我現有的外套做嗎？'), b('Yes, and it is the most accurate way. Email us before you order. We measure it and send it back within two weeks.', '可以，這也是最準確的方法。下單前請先來信。我們量度後，兩週內寄回。')],
  ] },
  { id: 'delivery', title: b('Delivery', '運送'), qa: [
    [b('How long does it take?', '需要多久？'), b('Six to eight weeks from order to your door.', '由下單至送達，六至八週。')],
    [b('Where is delivery included?', '哪些地區包運費？'), b('', '')],
    [b('What about everywhere else?', '其他地區呢？'), b('We ship to mainland China, the US, Europe and Australia too, but delivery and duty are extra. Email us for a quote before you order.', '亦可寄往中國大陸、美國、歐洲與澳洲，運費及關稅另計。下單前請先來信報價。')],
    [b('What comes in the box?', '盒內有什麼？'), b('The jacket in a cotton garment bag inside a paulownia wood box, a 30 by 30 cm piece of your cloth for repairs, three spare buttons, a horsehair brush and a care card.', '外套連棉質防塵袋，置於桐木盒內；另附 30×30 公分同款布料供修補之用、備用鈕扣三顆、馬毛刷一支及保養卡。')],
  ] },
  { id: 'after', title: b('After you order', '下單之後'), qa: [
    [b('How do I pay the rest?', '如何支付餘款？'), b('When the jacket is finished we email you a payment link. Please pay within three working days and we ship it.', '外套完成後，我們以電郵寄上付款連結。請於三個工作日內付款，隨後寄出。')],
    [b('Where is my order?', '我的訂單到哪了？'), b('Email us your order number and we will tell you. Once it ships you get a DHL tracking number.', '來信附上訂單編號即可查詢。寄出後您會收到 DHL 追蹤編號。')],
    [b('It does not fit.', '不合身怎麼辦？'), b('Tell us within 14 days of delivery and send photographs from the front, side and back. We collect it, alter it once and return it free. That takes two to three weeks.', '送達後十四日內告訴我們，並附正面、側面、背面照片。我們取件、修改一次並寄回，費用全免，需時兩至三週。')],
    [b('It arrived with a fault.', '收到時有瑕疵怎麼辦？'), b('Choose a full refund or a new jacket at our cost.', '可選擇全額退款，或由我們免費重做。')],
  ] },
  { id: 'care', title: b('Alterations and care', '修改與保養'), qa: [
    [b('How often should I dry-clean it?', '多久乾洗一次？'), b('Once or twice a season. After wearing, brush it and hang it in the open for a day. That is usually enough.', '每季一至兩次。穿後以刷子順毛，通風掛一天，多半已足夠。')],
    [b('How do I store it?', '如何收納？'), b('Clean it first, even if it looks clean. Keep it in a cotton bag, never plastic, with cedar against moths.', '收納前先清潔，即使看來乾淨。放入棉質袋，切勿用膠袋，並以雪松木防蛀。')],
    [b('Can you repair it?', '可以修補嗎？'), b('Usually. Send us a photograph and we will quote before we start.', '多數可以。請傳照片，我們先報價才動工。')],
    [b('My size has changed.', '體型改變了。'), b('', '')],
  ] },
];

const ALTER: [Bilingual, string, string][] = [
  [b('Waist in or out', '腰身收窄或放寬'), 'US$ 60', 'HK$ 470'],
  [b('Sleeve length', '袖長'), 'US$ 40', 'HK$ 310'],
  [b('Shoulders', '肩線'), 'US$ 105', 'HK$ 820'],
  [b('Shorten the body', '縮短衣長'), 'US$ 40', 'HK$ 310'],
];

export default function Help({ params: { lang } }: { params: { lang: Lang } }) {
  const en = lang === 'en';
  return (
    <>
      <section className="page-top">
        <h1>{en ? 'Help' : '說明'}</h1>
        <nav className="jump" aria-label={en ? 'Topics' : '主題'}>{TOPICS.map((x) => <a key={x.id} href={`#${x.id}`}>{t(x.title, lang)}</a>)}</nav>
      </section>
      {TOPICS.map((x) => (
        <section key={x.id} id={x.id} className="topic">
          <h2>{t(x.title, lang)}</h2>
          <dl>
            {x.qa.map(([q, a]) => (
              <div key={q.en}>
                <dt>{t(q, lang)}</dt>
                <dd>
                  {a.en && t(a, lang)}
                  {q.en.startsWith('Where is delivery') && <>{en ? 'DHL delivery and import duty are included to:' : '以下地區已包括 DHL 運費及進口關稅：'}<ul>{PLACES.map((p) => <li key={p.id}><span>{t(p.name, lang)}</span><span>{t(p.days, lang)}</span></li>)}</ul></>}
                  {q.en.startsWith('My size') && <>{en ? 'We can alter it at any time:' : '隨時可以修改：'}<ul>{ALTER.map(([n, u, h]) => <li key={n.en}><span>{t(n, lang)}</span><span>{en ? u : h}</span></li>)}</ul></>}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
      <section className="topic">
        <h2>{en ? 'Something else' : '其他問題'}</h2>
        <p>{en ? 'Write to ' : '請寄信至 '}<a href={`mailto:${EMAIL}`}>{EMAIL}</a>{en ? '. We answer within 48 hours, in English, Chinese or Japanese. ' : '，四十八小時內回覆，中文、英文、日文皆可。'}<Link href={`/${lang}/terms`}>{en ? 'Read the full terms' : '閱讀完整條款'}</Link></p>
      </section>
    </>
  );
}
