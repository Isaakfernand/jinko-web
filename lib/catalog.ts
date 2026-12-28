/* =============================================================
   JINKO · Product catalogue (typed TS port of catalog.js)
   One source of truth for silhouettes, fabrics, sizes.
   Bilingual fields: { zh, en }. Do NOT split into two databases.
   ============================================================= */

export type Lang = 'zh' | 'en';
export type Currency = 'HKD' | 'USD';

/** Display currency by site language: English → US$, otherwise HK$. */
export function currencyFor(lang: Lang): Currency {
  return lang === 'en' ? 'USD' : 'HKD';
}

export interface Bilingual {
  zh: string;
  en: string;
}

export interface Silhouette {
  id: string;
  slug: string;
  name: Bilingual;
  basePrice: Record<Currency, number>;
  tagline: Bilingual;
  hero: string;
}

export interface Fabric {
  id: string;
  no: string;
  image: string;
  name: Bilingual;
  mill: string;
  origin: Bilingual;
  weight: number;
  composition: Bilingual;
  season: Bilingual;
  delta: Record<Currency, number>;
  tag: Bilingual;
}

export interface Size {
  num: number;
  eu: string;
  oversize?: boolean;
}

/* ---------- Three cuts ---------- */
export const SILHOUETTES: Silhouette[] = [
  {
    id: 'standing-collar',
    slug: 'standing-collar',
    name: { zh: '立領外套', en: 'Standing collar jacket' },
    basePrice: { HKD: 5480, USD: 705 },
    tagline: {
      zh: '軟身、不加襯墊，立領，附貼袋。可當西裝外套穿，也可配牛仔褲。',
      en: 'Soft and unstructured, with a standing collar and patch pockets. Wear it like a blazer, or over jeans.',
    },
    hero: 'model-standing-collar-1.jpg',
  },
  {
    id: 'm-65',
    slug: 'm-65',
    name: { zh: 'M-65 野戰外套', en: 'M-65 field jacket' },
    basePrice: { HKD: 4040, USD: 520 },
    tagline: {
      zh: '1965 年美軍野戰外套的四口袋版型，改用西裝布料裁製。',
      en: 'The four-pocket US Army field jacket of 1965, cut in suiting cloth.',
    },
    hero: 'model-standing-collar-2.jpg',
  },
  {
    id: 'bomber',
    slug: 'bomber',
    name: { zh: '飛行外套', en: 'Bomber jacket' },
    basePrice: { HKD: 4500, USD: 580 },
    tagline: {
      zh: '短身拉鏈外套，袖口與下擺收束。',
      en: 'A short zip jacket, gathered at the cuffs and hem.',
    },
    hero: 'worn-mandarin-jacket.png',
  },
];

/* ---------- Eight in-season fabrics ---------- */
export const FABRICS: Fabric[] = [
  {
    id: 'indigo-twill', no: '01', image: 'fabric-indigo-twill.jpg',
    name: { zh: '紺青窗格', en: 'Navy windowpane' },
    mill: 'Loro Piana', origin: { zh: '義大利', en: 'Italy' },
    weight: 280, composition: { zh: '100 % 純羊毛', en: '100 % wool' },
    season: { zh: '三季', en: 'Three seasons' },
    delta: { HKD: 0, USD: 0 },
    tag: { zh: '本季最受', en: 'Most ordered' },
  },
  {
    id: 'charcoal-flannel', no: '02', image: 'fabric-charcoal-flannel.jpg',
    name: { zh: '炭灰法蘭絨', en: 'Charcoal flannel' },
    mill: 'Loro Piana', origin: { zh: '義大利', en: 'Italy' },
    weight: 320, composition: { zh: '100 % 純羊毛', en: '100 % wool' },
    season: { zh: '冬季', en: 'Winter' },
    delta: { HKD: 580, USD: 75 },
    tag: { zh: '', en: '' },
  },
  {
    id: 'ink-worsted', no: '03', image: 'fabric-ink-worsted.jpg',
    name: { zh: '墨黑精紡', en: 'Ink worsted' },
    mill: 'Drapers', origin: { zh: '英國', en: 'England' },
    weight: 260, composition: { zh: '100 % 純羊毛', en: '100 % wool' },
    season: { zh: '三季', en: 'Three seasons' },
    delta: { HKD: 0, USD: 0 },
    tag: { zh: '', en: '' },
  },
  {
    id: 'navy-hopsack', no: '04', image: 'fabric-navy-hopsack.jpg',
    name: { zh: '深藍粗紋', en: 'Navy hopsack' },
    mill: 'VBC', origin: { zh: '義大利', en: 'Italy' },
    weight: 240, composition: { zh: '100 % 純羊毛', en: '100 % wool' },
    season: { zh: '春夏', en: 'Spring/Summer' },
    delta: { HKD: -310, USD: -40 },
    tag: { zh: '輕量', en: 'Lightweight' },
  },
  {
    id: 'stone-wool', no: '05', image: 'fabric-stone-wool.jpg',
    name: { zh: '石色精紡', en: 'Stone worsted' },
    mill: 'VBC', origin: { zh: '義大利', en: 'Italy' },
    weight: 260, composition: { zh: '100 % 純羊毛', en: '100 % wool' },
    season: { zh: '三季', en: 'Three seasons' },
    delta: { HKD: 0, USD: 0 },
    tag: { zh: '', en: '' },
  },
  {
    id: 'bengara-wool', no: '06', image: 'fabric-bengara-wool.jpg',
    name: { zh: '弁柄朱', en: 'Bengara red' },
    mill: 'Loro Piana', origin: { zh: '義大利', en: 'Italy' },
    weight: 290, composition: { zh: '100 % 純羊毛', en: '100 % wool' },
    season: { zh: '秋冬', en: 'Autumn/Winter' },
    delta: { HKD: 440, USD: 56 },
    tag: { zh: '限量', en: 'Limited' },
  },
  {
    id: 'indigo-hopsack', no: '07', image: 'fabric-indigo-hopsack.jpg',
    name: { zh: '藍粗紋', en: 'Indigo hopsack' },
    mill: 'Vitale Barberis', origin: { zh: '義大利', en: 'Italy' },
    weight: 250, composition: { zh: '100 % 純羊毛', en: '100 % wool' },
    season: { zh: '三季', en: 'Three seasons' },
    delta: { HKD: 0, USD: 0 },
    tag: { zh: '', en: '' },
  },
  {
    id: 'natural-linen', no: '08', image: 'fabric-natural-linen.jpg',
    name: { zh: '本色亞麻', en: 'Natural linen' },
    mill: 'Solbiati', origin: { zh: '義大利', en: 'Italy' },
    weight: 240, composition: { zh: '100 % 亞麻', en: '100 % linen' },
    season: { zh: '夏季', en: 'Summer' },
    delta: { HKD: 300, USD: 38 },
    tag: { zh: '夏季', en: 'Summer' },
  },
];

/* ---------- Sizes ---------- */
export const SIZES: Size[] = [
  { num: 44, eu: 'XS' }, { num: 46, eu: 'S' }, { num: 48, eu: 'M' },
  { num: 50, eu: 'L' }, { num: 52, eu: 'XL' },
  { num: 54, eu: 'XXL', oversize: true },
  { num: 56, eu: '3XL', oversize: true },
];

/* ---------- helpers ---------- */
export const silById = (id: string) => SILHOUETTES.find((s) => s.id === id);
export const silBySlug = (slug: string) => SILHOUETTES.find((s) => s.slug === slug);
export const fabById = (id: string) => FABRICS.find((f) => f.id === id);

export interface PriceBreakdown {
  base: number;
  fabricDelta: number;
  total: number;
  deposit: number;
  balance: number;
  currency: Currency;
}

/**
 * Computes price for a silhouette + fabric combination, including the
 * 30/70 split for display purposes. NOTE: deposit/balance fields are
 * for UI display only. No money moves through this function — payment
 * capture is deliberately out of scope for the current build pass.
 */
/** Minimal fabric shape needed for pricing (the dynamic store provides this). */
export interface PriceableFabric {
  id: string;
  delta: { HKD: number; USD: number };
}

/** A fabric as the customer-facing components consume it (catalog fields + stock). */
export type FabricView = Fabric & { stock: number };

export function computePrice({
  silhouette,
  fabric,
  currency = 'HKD',
  fabrics,
}: {
  silhouette: string;
  fabric: string;
  currency?: Currency;
  /** Dynamic fabric list; when omitted, falls back to the static catalog. */
  fabrics?: PriceableFabric[];
}): PriceBreakdown {
  const sil = silById(silhouette);
  const base = sil ? sil.basePrice[currency] || 0 : 0;
  let fd = 0;
  if (fabrics) {
    const fab = fabrics.find((f) => f.id === fabric);
    fd = fab ? (currency === 'USD' ? fab.delta.USD : fab.delta.HKD) || 0 : 0;
  } else {
    const fab = fabById(fabric);
    fd = fab ? fab.delta[currency] || 0 : 0;
  }
  const total = base + fd;
  const deposit = Math.round(total * 0.30);
  return { base, fabricDelta: fd, total, deposit, balance: total - deposit, currency };
}

export function fmt(n: number, currency: Currency = 'HKD'): string {
  if (currency === 'HKD') return 'HK$ ' + n.toLocaleString();
  if (currency === 'USD') return 'US$ ' + n.toLocaleString();
  return n.toLocaleString();
}

/** Returns the public asset URL for an image filename. */
export function assetPath(image: string): string {
  return `/assets/${image}`;
}

/**
 * Resolve a gallery image reference to a URL.
 * - Absolute paths (uploaded photos, e.g. "/api/uploads/x.jpg") pass through.
 * - Bare filenames are treated as static assets in /public/assets.
 */
export function galleryImageSrc(image: string): string {
  if (!image) return '';
  return image.startsWith('/') || image.startsWith('http') ? image : `/assets/${image}`;
}

/** Pick the right side of a bilingual field by current locale. */
export function t(field: Bilingual, lang: Lang): string {
  return field[lang] || field.zh;
}

/** Sister locale URL — preserves path, swaps the lang segment. */
export function peerUrl(pathname: string, currentLang: Lang): string {
  const other: Lang = currentLang === 'zh' ? 'en' : 'zh';
  // Replace the leading /<lang>/ or /<lang> with /<other>/
  const rest = pathname.replace(/^\/(zh|en)(\/|$)/, '/');
  return `/${other}${rest === '/' ? '' : rest}`;
}
