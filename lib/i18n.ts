import type { Lang } from './catalog';

export const LANGS: readonly Lang[] = ['zh', 'en'] as const;

export function isLang(value: string): value is Lang {
  return value === 'zh' || value === 'en';
}
