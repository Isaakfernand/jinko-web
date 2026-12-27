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
  short: Bilingual;
  latin: string;
  basePrice: Record<Currency, number>;
  tagline: Bilingual;
  hero: string;
  tag: Bilingual;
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

export interface Combo {
  id: string;
  silhouette: string;
  fabric: string;
  image: string;
  name: Bilingual;
}

/* ---------- Three archetypes ---------- */
export const SILHOUETTES: Silhouette[] = [
  {
    id: 'standing-collar',
    slug: 'standing-collar',
    name: { zh: '立領紳士外套', en: 'Standing collar gentleman jacket' },
    short: { zh: '紳士外套', en: 'Gentleman jacket' },
    latin: 'italian sport jacket · unstructured',
    basePrice: { HKD: 5480, USD: 705 },
    tagline: {
      zh: '不結構化義式紳士外套 — 軟肩、缺角領、貼袋。',
      en: 'An unstructured Italian sport jacket — natural shoulder, notch lapel, patch pockets.',
    },
    hero: 'model-standing-collar-1.jpg',
    tag: { zh: '本季最受歡迎', en: 'Most ordered' },
  },
  {
    id: 'm-65',
    slug: 'm-65',
    name: { zh: 'M-65 野戰外套', en: 'M-65 field jacket' },
    short: { zh: '野戰外套', en: 'Field jacket' },
    latin: 'four-pocket field jacket',
    basePrice: { HKD: 4040, USD: 520 },
    tagline: {
      zh: '源於 1960 年代美軍野戰夾克 — 四口袋、立領、可拆內襯。',
      en: 'After the 1965 US-Army field jacket — four pockets, standcollar, detachable liner.',
    },
    hero: 'model-detail-1.jpg',
    tag: { zh: '本季新作', en: 'New this season' },
  },
  {
    id: 'bomber',
    slug: 'bomber',
    name: { zh: '飛行外套', en: 'Bomber flight jacket' },
    short: { zh: '飛行外套', en: 'Flight jacket' },
    latin: 'ma-1 silhouette · ribbed cuffs',
    basePrice: { HKD: 4500, USD: 580 },
    tagline: {
      zh: 'MA-1 飛行夾克版型 — 羅紋袖口與下擺、雙拉鏈門襟。',
      en: 'Cut to the MA-1 silhouette — ribbed cuffs and hem, double-zip placket.',
    },
    hero: 'craft-detail.jpg',
    tag: { zh: '', en: '' },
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

/* ---------- Curated combinations ---------- */
export const COMBOS: Combo[] = [
  { id: 'navy-windowpane',     silhouette: 'standing-collar', fabric: 'indigo-twill',     image: 'model-portrait-1.jpg',     name: { zh: '紺青窗格外套',   en: 'Navy Windowpane Jacket' } },
  { id: 'olive-cashmere',      silhouette: 'standing-collar', fabric: 'bengara-wool',     image: 'finished-olive.jpg',       name: { zh: '橄欖羊絨外套',   en: 'Olive Cashmere Jacket' } },
  { id: 'charcoal-flannel',    silhouette: 'standing-collar', fabric: 'charcoal-flannel', image: 'craft-detail.jpg',         name: { zh: '炭灰法蘭絨外套', en: 'Charcoal Flannel Jacket' } },
  { id: 'olive-field',         silhouette: 'm-65',     fabric: 'stone-wool',       image: 'model-detail-1.jpg',       name: { zh: '橄色野戰外套',   en: 'Olive Field Jacket' } },
  { id: 'ink-field',           silhouette: 'm-65',     fabric: 'ink-worsted',      image: 'hero-atelier.jpg',         name: { zh: '墨黑野戰外套',   en: 'Ink Field Jacket' } },
  { id: 'natural-field',       silhouette: 'm-65',     fabric: 'natural-linen',    image: 'model-portrait-2.jpg',     name: { zh: '本色亞麻野戰',   en: 'Natural Linen Field' } },
  { id: 'black-bomber',        silhouette: 'bomber',   fabric: 'ink-worsted',      image: 'worn-mandarin-jacket.png', name: { zh: '黑色飛行外套',   en: 'Black Bomber Jacket' } },
  { id: 'indigo-bomber',       silhouette: 'bomber',   fabric: 'indigo-twill',     image: 'model-standing-collar-2.jpg',     name: { zh: '紺青飛行外套',   en: 'Indigo Bomber Jacket' } },
  { id: 'navy-hopsack-bomber', silhouette: 'bomber',   fabric: 'navy-hopsack',     image: 'model-portrait-2.jpg',     name: { zh: '深藍粗紋飛行',   en: 'Navy Hopsack Bomber' } },
];

/* ---------- helpers ---------- */
export const silById = (id: string) => SILHOUETTES.find((s) => s.id === id);
export const silBySlug = (slug: string) => SILHOUETTES.find((s) => s.slug === slug);
export const fabById = (id: string) => FABRICS.find((f) => f.id === id);
export const comboById = (id: string) => COMBOS.find((c) => c.id === id);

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
/* ---------- Catalog overrides (admin-editable, stored in KV) ---------- */

/** Per-fabric admin overrides: a swatch photo and/or a price adjustment. */
export interface FabricOverride {
  /** Absolute URL (e.g. /api/uploads/<name>) replacing the default swatch. */
  photo?: string;
  deltaHKD?: number;
  deltaUSD?: number;
}
export type FabricOverrides = Record<string, FabricOverride>;

/** Fabric price adjustment, preferring an admin override when present. */
export function fabricDelta(
  fabricId: string,
  currency: Currency,
  overrides?: FabricOverrides
): number {
  const ov = overrides?.[fabricId];
  if (ov) {
    const v = currency === 'USD' ? ov.deltaUSD : ov.deltaHKD;
    if (typeof v === 'number') return v;
  }
  const fab = fabById(fabricId);
  return fab ? fab.delta[currency] || 0 : 0;
}

/** Fabric swatch image URL, preferring an admin-uploaded photo when present. */
export function fabricImage(fabricId: string, overrides?: FabricOverrides): string {
  const ov = overrides?.[fabricId];
  if (ov?.photo) return ov.photo;
  const fab = fabById(fabricId);
  return fab ? assetPath(fab.image) : '';
}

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
