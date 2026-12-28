/* One campaign image per jacket. These are AI-generated, so every place that
   shows one also shows CAMPAIGN_NOTE. Replace the files with photographs of
   finished jackets when there are some, then drop the note. */
import type { Lang } from './catalog';

const IMAGES: Record<string, string> = {
  'standing-collar': '/assets/campaign-standing-collar.jpg',
  'm-65': '/assets/campaign-m-65.jpg',
  bomber: '/assets/campaign-bomber.jpg',
};

export const campaignImage = (silhouetteId: string): string => IMAGES[silhouetteId];

const NOTE = {
  en: 'Images are AI-generated to show the cut. Yours is made in the cloth you choose.',
  zh: '圖片由 AI 生成，僅示範版型。您的外套以所選布料製作。',
} as const;

export const campaignNote = (lang: Lang): string => NOTE[lang];
