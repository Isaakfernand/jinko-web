import { headers } from 'next/headers';
import type { Metadata, Viewport } from 'next';
import { SITE_ORIGIN } from '@/lib/seo';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: { default: 'JINKO 珍光', template: '%s' },
  applicationName: 'JINKO',
  icons: { icon: '/assets/logo-mark.svg' },
};

export const viewport: Viewport = { themeColor: '#ffffff' };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = (await headers()).get('x-jinko-lang') || 'zh-Hant';
  return (
    <html lang={lang}>
      <body>{children}</body>
    </html>
  );
}
