import type { Metadata } from 'next';
import type { Lang } from '@/lib/catalog';
import { pageMetadata } from '@/lib/seo';
import { EMAIL } from '@/lib/terms';

export function generateMetadata({ params }: { params: { lang: Lang } }): Metadata {
  return pageMetadata({ lang: params.lang, path: '/terms', title: { zh: '條款與隱私', en: 'Terms and privacy' } });
}

const EN: [string, string[]][] = [
  ['Placing an order', ['Your order is placed when your 30% deposit clears. Within three days we email you a confirmation with the making schedule, the expected dispatch date and the date the balance is due. If it does not arrive, check your spam folder and then write to us.']],
  ['Cancelling', ['Within 36 hours of ordering, email us and we refund the whole deposit within five working days, to the card you paid with.', 'After 36 hours and until we start cutting, usually on day seven, you can still cancel but we keep the deposit, because the cloth has been reserved and the work scheduled.', 'Once the cloth is cut we cannot cancel the order.']],
  ['Alterations, faults and returns', ['Each jacket is made to your measurements and choice of cloth, so we do not accept returns for a change of mind.', 'If the fit is off, tell us within 14 days of delivery. We alter it once free of charge, including DHL both ways.', 'If the jacket is faulty, for example an open seam or uneven dye, you choose between a full refund and a remake at our cost.']],
  ['Paying the balance', ['When your jacket is finished and checked we email you the dispatch date and a payment link for the remaining 70%. Please pay within three working days.', 'If the balance is unpaid we delay dispatch. After one week a storage fee of US$ 8 per week applies.']],
  ['Your data', ['We collect your name, email, delivery address, phone number, garment measurements and payment details. Stripe handles the payment; we do not store card data.', 'We use your measurements only for your orders and alterations. Write to us at any time and we will delete them.']],
  ['Who we share it with', ['Stripe, to take payment. DHL Express, to deliver. Resend, to send order emails. We do not sell your data or share it with advertisers.']],
  ['Photographs and names', ['Please do not reuse the photographs, patterns or the Jinko 珍光 name commercially without asking. Mill names belong to the mills.']],
  ['If we disagree', ['Write to us first. We reply within seven days with a proposed solution.', 'If we still cannot agree, Japanese law applies and the Saitama District Court hears the case first. Customers in Hong Kong may choose the Hong Kong courts instead.']],
];
const ZH: [string, string[]][] = [
  ['訂單成立', ['三成訂金到帳後，訂單即成立。我們於三日內寄出確認信，列明製作時程、預計寄出日及餘款到期日。如未收到，請先查看垃圾郵件，再來信查詢。']],
  ['取消', ['下單後三十六小時內來信取消，訂金於五個工作日內全數退回原付款卡。', '三十六小時後至開始裁布前（通常為第七日），仍可取消，但訂金不退，因布料已預留、工序已排定。', '裁布後不能取消。']],
  ['修改、瑕疵與退貨', ['每件外套依您的尺寸與所選布料製作，恕不接受因改變主意而退貨。', '如不合身，請於送達後十四日內告知。我們免費修改一次，包括來回 DHL 運費。', '如有瑕疵，例如縫線鬆開或染色不均，可選擇全額退款或免費重做。']],
  ['支付餘款', ['外套完成並檢查後，我們以電郵通知寄出日期，並附其餘七成的付款連結。請於三個工作日內付款。', '餘款未付，寄出日期順延。逾一週，每週收取倉存費 HK$ 50。']],
  ['您的資料', ['我們收集姓名、電郵、收件地址、電話、成衣尺寸及付款資料。付款由 Stripe 處理，我們不儲存卡資料。', '尺寸僅用於您的訂單與修改。可隨時來信要求刪除。']],
  ['資料分享對象', ['Stripe（收款）、DHL Express（運送）、Resend（寄送訂單電郵）。我們不出售您的資料，也不與廣告商分享。']],
  ['圖片與名稱', ['未經同意，請勿將本站照片、版型或「珍光 Jinko」名稱作商業用途。織造廠名稱屬各廠所有。']],
  ['如有爭議', ['請先來信。我們於七日內回覆並提出解決方案。', '如仍未能達成共識，適用日本法律，以埼玉地方裁判所為第一審法院。香港顧客亦可選擇香港法院。']],
];

export default function Terms({ params: { lang } }: { params: { lang: Lang } }) {
  const en = lang === 'en';
  return (
    <>
      <section className="page-top">
        <h1>{en ? 'Terms and privacy' : '條款與隱私'}</h1>
        <p>{en ? 'Please read these before you order. Questions go to ' : '下單前請先閱讀。如有疑問，請寄信至 '}<a href={`mailto:${EMAIL}`}>{EMAIL}</a>{en ? '.' : '。'}</p>
      </section>
      {(en ? EN : ZH).map(([h, ps]) => <section key={h} className="topic"><h2>{h}</h2><div>{ps.map((p) => <p key={p}>{p}</p>)}</div></section>)}
    </>
  );
}
