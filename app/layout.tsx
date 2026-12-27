import { headers } from 'next/headers';
import type { Metadata } from 'next';
import { SITE_ORIGIN } from '@/lib/seo';
import { AtelierEffects } from '@/components/AtelierEffects';
import { getDesignTokens, tokensToCSS } from '@/lib/design-tokens';
import '@/styles/globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: {
    default: '珍光 JINKO · 半訂製外套 · 日本工房手工縫製',
    template: '%s',
  },
  description: 'Semi-order tailored jackets — hand-finished in an atelier in Japan, shipped worldwide via DHL.',
  applicationName: 'JINKO',
  authors: [{ name: 'JINKO · 珍光半訂製有限公司' }],
  keywords: [
    'made in japan',
    'semi-order tailoring',
    'tailored jacket',
    'custom blazer',
    'standing collar',
    'm-65',
    'bomber',
    'Loro Piana',
    'made-to-measure',
    'Japan atelier',
    'jinko',
    '珍光',
  ],
  icons: { icon: '/assets/logo-mark.svg' },
  themeColor: '#FFFFFF',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = (await headers()).get('x-jinko-lang') || 'zh-Hant';
  const tokens = await getDesignTokens();
  const tokenCSS = tokensToCSS(tokens);
  return (
    <html lang={lang}>
      <head>
        <style dangerouslySetInnerHTML={{ __html: tokenCSS }} />
      </head>
      <body>
        {children}
        <AtelierEffects />
      </body>
    </html>
  );
}
