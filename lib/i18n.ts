/* =============================================================
   JINKO · UI string translations
   All UI chrome strings (nav, buttons, labels) live here. Product
   data lives in catalog.ts with its own {zh, en} fields.
   ============================================================= */

import type { Lang } from './catalog';

export const LANGS: readonly Lang[] = ['zh', 'en'] as const;

export function isLang(value: string): value is Lang {
  return value === 'zh' || value === 'en';
}

export interface Strings {
  nav: { jackets: string; fabrics: string; about: string; account: string; cart: string; search: string };
  subBar: string[];
  cta: { begin: string; browseFabrics: string; checkout: string; viewAll: string; addToCart: string; continueShopping: string };
  cart: {
    title: string;
    subtitle: string;
    crumbs: { choose: string; confirm: string; checkout: string };
    summary: string;
    subtotal: string;
    shipping: string;
    shippingFree: string;
    tax: string;
    total: string;
    todayPay: string;
    deposit: string;
    balance: string;
    balanceNote: string;
    proceedToCheckout: string;
    emptyTitle: string;
    emptyBody: string;
    shopBtn: string;
    fabricsBtn: string;
  };
  footer: {
    tag: string;
    desc: string;
    shop: string;
    service: string;
    about: string;
    legal: string;
    columns: {
      shop: { label: string; href: string }[];
      service: { label: string; href: string }[];
      about: { label: string; href: string }[];
    };
  };
}

const ZH: Strings = {
  nav: { jackets: '外套', fabrics: '布料', about: '關於', account: '帳戶', cart: '購物袋', search: '搜尋' },
  subBar: ['義大利・英國名布', '日本工房裁製', '半訂製', '滿 HK$ 5,000 免運'],
  cta: { begin: '立即訂製', browseFabrics: '瀏覽布料', checkout: '前往結帳', viewAll: '查看全部', addToCart: '加入購物袋', continueShopping: '繼續挑選外套' },
  cart: {
    title: '購物袋',
    subtitle: '確認布料、版型、尺寸無誤後，前往結帳支付 30 % 訂金 — 職人即開始備料。',
    crumbs: { choose: '選布', confirm: '確認', checkout: '結帳' },
    summary: '明細',
    subtotal: '外套小計',
    shipping: '運費',
    shippingFree: '免費',
    tax: '稅金 · 5 %',
    total: '合計',
    todayPay: '今日支付 · 30 %',
    deposit: 'deposit',
    balance: '餘款 · 寄出前結清',
    balanceNote: '職人收到訂金後三個工作日內開始備料。預計六至八週完成 — 寄出前 email 通知您結清餘款。',
    proceedToCheckout: '前往結帳 · 支付訂金',
    emptyTitle: '購物袋暫無外套',
    emptyBody: '由布料或外套開始挑選 — 您的版型已存於工房，下次訂購可省下量身步驟。',
    shopBtn: '瀏覽外套',
    fabricsBtn: '瀏覽布料',
  },
  footer: {
    tag: 'jinko · semi-order tailoring',
    desc: '由您選定布料與版型 — 餘下交予職人之手。日本工房手工縫製，自二〇二四年起。',
    shop: '選購',
    service: '服務',
    about: '關於',
    legal: '© 2026 JINKO · 珍光半訂製有限公司',
    columns: {
      shop: [
        { label: '全部外套', href: '/shop' },
        { label: 'standing collar · 紳士外套', href: '/jacket/standing-collar' },
        { label: 'm-65 · 野戰外套', href: '/jacket/m-65' },
        { label: 'bomber · 飛行外套', href: '/jacket/bomber' },
        { label: '布料目錄', href: '/fabrics' },
      ],
      service: [
        { label: '訂製流程', href: '/process' },
        { label: '修改保養', href: '/alterations' },
        { label: '常見問題', href: '/faq' },
      ],
      about: [
        { label: '關於珍光', href: '/about' },
        { label: '運送資訊', href: '/shipping' },
        { label: '聯絡我們', href: '/contact' },
        { label: '條款與隱私', href: '/terms' },
      ],
    },
  },
};

const EN: Strings = {
  nav: { jackets: 'Jackets', fabrics: 'Fabrics', about: 'About', account: 'Account', cart: 'Cart', search: 'Search' },
  subBar: ['Italian & English cloth', 'tailored in a Japan atelier', 'semi-order', 'free shipping over HK$ 5,000'],
  cta: { begin: 'Begin order', browseFabrics: 'Browse fabrics', checkout: 'Checkout', viewAll: 'View all', addToCart: 'Add to bag', continueShopping: 'Continue shopping' },
  cart: {
    title: 'Cart',
    subtitle: 'Confirm your cloth, cut and size, then continue to checkout to pay 30 % to begin — your tailor will start preparing the cloth.',
    crumbs: { choose: 'Choose', confirm: 'Confirm', checkout: 'Checkout' },
    summary: 'Order summary',
    subtotal: 'Subtotal',
    shipping: 'Shipping',
    shippingFree: 'Free',
    tax: 'Tax · 5 %',
    total: 'Total',
    todayPay: 'Pay today · 30 %',
    deposit: 'deposit',
    balance: 'Balance · before shipping',
    balanceNote: 'Your tailor begins preparing the cloth within three business days of deposit. We email you when the balance is due, roughly six to eight weeks later.',
    proceedToCheckout: 'Continue to checkout · pay deposit',
    emptyTitle: 'Your bag is empty',
    emptyBody: 'Start with a cloth or a silhouette — your measurements are saved with us, so the next order skips the measuring step.',
    shopBtn: 'Browse jackets',
    fabricsBtn: 'Browse fabrics',
  },
  footer: {
    tag: 'jinko · semi-order tailoring',
    desc: 'You choose the cloth and the cut — the rest is in the hands of our tailors. Hand-made in our atelier in Japan since 2024.',
    shop: 'Shop',
    service: 'Service',
    about: 'About',
    legal: '© 2026 JINKO · Jinko Tailoring Co., Ltd.',
    columns: {
      shop: [
        { label: 'All jackets', href: '/shop' },
        { label: 'standing collar · gentleman jacket', href: '/jacket/standing-collar' },
        { label: 'm-65 · field jacket', href: '/jacket/m-65' },
        { label: 'bomber · flight jacket', href: '/jacket/bomber' },
        { label: 'Fabric library', href: '/fabrics' },
      ],
      service: [
        { label: 'How it works', href: '/process' },
        { label: 'Care & alterations', href: '/alterations' },
        { label: 'FAQ', href: '/faq' },
      ],
      about: [
        { label: 'About Jinko', href: '/about' },
        { label: 'Shipping & duties', href: '/shipping' },
        { label: 'Contact', href: '/contact' },
        { label: 'Terms & privacy', href: '/terms' },
      ],
    },
  },
};

export function strings(lang: Lang): Strings {
  return lang === 'en' ? EN : ZH;
}
