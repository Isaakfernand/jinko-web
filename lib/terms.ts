/* =============================================================
   JINKO · Commercial terms, in one place.
   Pages, bag, checkout and the order APIs all read from here, so
   what a customer is shown is always what the server charges.
   ============================================================= */
import type { Bilingual } from './catalog';

/** List prices are what the customer pays: no tax is added. */
export const TAX_RATE = 0;
export const DEPOSIT_RATE = 0.3;
export const EMAIL = 'cs@jinkocloths.jp';

export function settle(subtotal: number) {
  const tax = Math.round(subtotal * TAX_RATE);
  const total = subtotal + tax;
  const deposit = Math.round(total * DEPOSIT_RATE);
  return { subtotal, tax, total, deposit, balance: total - deposit };
}

/** Places where DHL delivery and import duty are included in the price. */
export const PLACES: { id: string; name: Bilingual; days: Bilingual }[] = [
  { id: 'hk', name: { zh: '香港', en: 'Hong Kong' }, days: { zh: '三日內', en: 'within 3 days' } },
  { id: 'mo', name: { zh: '澳門', en: 'Macau' }, days: { zh: '三日內', en: 'within 3 days' } },
  { id: 'jp', name: { zh: '日本', en: 'Japan' }, days: { zh: '二日內', en: 'within 2 days' } },
  { id: 'sg', name: { zh: '新加坡', en: 'Singapore' }, days: { zh: '四日內', en: 'within 4 days' } },
  { id: 'my', name: { zh: '馬來西亞', en: 'Malaysia' }, days: { zh: '四至五日', en: '4 to 5 days' } },
  { id: 'kr', name: { zh: '韓國', en: 'South Korea' }, days: { zh: '四日內', en: 'within 4 days' } },
];

export const LININGS: { id: string; name: Bilingual; hex: string }[] = [
  { id: 'navy-cupro', name: { zh: '深藍', en: 'Navy' }, hex: '#1f2c4a' },
  { id: 'charcoal-cupro', name: { zh: '炭灰', en: 'Charcoal' }, hex: '#46484b' },
  { id: 'olive-cupro', name: { zh: '橄欖', en: 'Olive' }, hex: '#565a37' },
  { id: 'burgundy-cupro', name: { zh: '酒紅', en: 'Burgundy' }, hex: '#5e1f2b' },
  { id: 'ecru-cupro', name: { zh: '本色', en: 'Ecru' }, hex: '#ddd3bd' },
];

export type FitKey = 'shoulder' | 'chest' | 'sleeve' | 'length' | 'hem' | 'waist';

/** Order matches points 1 to 5 on measure-jacket.png; waist is not drawn. */
export const FIT: { key: FitKey; name: Bilingual }[] = [
  { key: 'shoulder', name: { zh: '肩寬', en: 'Shoulder' } },
  { key: 'chest', name: { zh: '胸圍', en: 'Chest' } },
  { key: 'sleeve', name: { zh: '袖長', en: 'Sleeve' } },
  { key: 'length', name: { zh: '衣長', en: 'Length' } },
  { key: 'hem', name: { zh: '下擺', en: 'Hem' } },
  { key: 'waist', name: { zh: '腰圍', en: 'Waist' } },
];

/** Finished garment measurements in cm, by size. */
export const STANDARD: Record<number, Record<FitKey, number>> = {
  44: { chest: 88, waist: 76, shoulder: 42, sleeve: 60, length: 68, hem: 90 },
  46: { chest: 92, waist: 80, shoulder: 43.5, sleeve: 61, length: 69, hem: 94 },
  48: { chest: 96, waist: 84, shoulder: 45, sleeve: 62, length: 70, hem: 98 },
  50: { chest: 100, waist: 88, shoulder: 46.5, sleeve: 63, length: 71, hem: 102 },
  52: { chest: 104, waist: 92, shoulder: 48, sleeve: 64, length: 72, hem: 106 },
};
export const FIT_RANGE = 4;

/** Only the lines that differ from the standard size, e.g. "Sleeve +1 cm". */
export function fitChanges(size: number | undefined, fit: Record<string, number> | null | undefined, lang: 'zh' | 'en'): string[] {
  const std = size ? STANDARD[size] : undefined;
  if (!std || !fit) return [];
  return FIT.flatMap(({ key, name }) => {
    const d = Math.round(((fit[key] ?? std[key]) - std[key]) * 10) / 10;
    return d ? [`${name[lang]} ${d > 0 ? '+' : '\u2212'}${Math.abs(d)} cm`] : [];
  });
}

/** The window in which a jacket ordered today arrives: six to eight weeks. */
export function arrival(lang: 'zh' | 'en') {
  const at = (days: number) => new Date(Date.now() + days * 864e5);
  const fmt = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'zh-TW', { day: 'numeric', month: 'long', timeZone: 'Asia/Tokyo' });
  return { today: fmt.format(at(0)), window: lang === 'en' ? fmt.formatRange(at(42), at(56)).replace(/\s*\u2013\s*/, ' to ') : `${fmt.format(at(42))}至${fmt.format(at(56))}` };
}
