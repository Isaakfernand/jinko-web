/* =============================================================
   JINKO · Design Tokens (admin-editable, stored in KV)
   Lets the admin panel override CSS typography + key copy.
   Stored at key `jinko:design-tokens`.
   ============================================================= */
import { kv } from '@vercel/kv';

const KEY = 'jinko:design-tokens';

export interface DesignTokens {
  /* Quote (about page pull) */
  quoteFontSize:    number;
  quoteLineHeight:  number;
  quoteFontWeight:  number;
  quoteMaxWidth:    number;

  /* Hero h1 */
  heroFontSize:     number;
  heroLineHeight:   number;
  heroLetterSpacing:number;

  /* Body */
  bodyFontSize:     number;
  bodyLineHeight:   number;

  /* Brand colour */
  goldColor:        string;

  /* Editable text content (About page). Use \n for line breaks and
     **wrap** a phrase in double asterisks to gold-underline it. */
  heroTextZh:  string;
  heroTextEn:  string;
  quoteTextZh: string;
  quoteTextEn: string;
  bodyTextZh:  string;
  bodyTextEn:  string;
}

export const TOKEN_DEFAULTS: DesignTokens = {
  quoteFontSize:     44,
  quoteLineHeight:   1.25,
  quoteFontWeight:   400,
  quoteMaxWidth:     22,
  heroFontSize:      88,
  heroLineHeight:    1.0,
  heroLetterSpacing: -2,
  bodyFontSize:      16,
  bodyLineHeight:    1.65,
  goldColor:         '#C49A3C',
  heroTextZh:  '好外套 ·\n不該是奢侈品',
  heroTextEn:  'Good fabric\nshouldn’t be\na luxury',
  quoteTextZh: '「我們想讓每個人都能擁有一件\n**只屬於你的外套。**」',
  quoteTextEn: '“We want everyone to have\na jacket that’s **yours alone**.”',
  bodyTextZh:  '珍光做一件事 — 將義大利、英國頂級的布料，以合理的價錢，送到您的衣櫃裡。',
  bodyTextEn:  'Jinko does one thing — take top-tier Italian and English cloth, and put it in your closet for what it actually costs to make.',
};

function kvReady(): boolean {
  return Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
}

export async function getDesignTokens(): Promise<DesignTokens> {
  if (!kvReady()) return TOKEN_DEFAULTS;
  try {
    const stored = await kv.get<Partial<DesignTokens>>(KEY);
    return { ...TOKEN_DEFAULTS, ...(stored || {}) };
  } catch {
    return TOKEN_DEFAULTS;
  }
}

export async function setDesignTokens(patch: Partial<DesignTokens>): Promise<DesignTokens> {
  const current = await getDesignTokens();
  const next = { ...current, ...patch };
  await kv.set(KEY, next);
  return next;
}

/** Convert tokens → inline CSS variable overrides string */
export function tokensToCSS(t: DesignTokens): string {
  return `
    :root {
      --dt-quote-size:     ${t.quoteFontSize}px;
      --dt-quote-lh:       ${t.quoteLineHeight};
      --dt-quote-weight:   ${t.quoteFontWeight};
      --dt-quote-width:    ${t.quoteMaxWidth}ch;
      --dt-hero-size:      ${t.heroFontSize}px;
      --dt-hero-lh:        ${t.heroLineHeight};
      --dt-hero-ls:        ${t.heroLetterSpacing / 100}em;
      --dt-body-size:      ${t.bodyFontSize}px;
      --dt-body-lh:        ${t.bodyLineHeight};
      --gold:              ${t.goldColor};
      --gold-dim:          ${t.goldColor}2e;
      --gold-glow:         ${t.goldColor}47;
    }
    .about-pull blockquote {
      font-size:      var(--dt-quote-size);
      line-height:    var(--dt-quote-lh);
      font-weight:    var(--dt-quote-weight);
      max-width:      var(--dt-quote-width);
    }
    .about-hero h1 {
      font-size:      var(--dt-hero-size);
      line-height:    var(--dt-hero-lh);
      letter-spacing: var(--dt-hero-ls);
    }
    body {
      font-size:   var(--dt-body-size);
      line-height: var(--dt-body-lh);
    }
  `.replace(/\s+/g, ' ').trim();
}
