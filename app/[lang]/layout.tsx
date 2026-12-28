import { notFound } from 'next/navigation';
import { isLang } from '@/lib/i18n';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';

import '@fontsource-variable/bodoni-moda/opsz.css';
import '@fontsource-variable/jost/wght.css';
import '@fontsource-variable/noto-serif-tc/wght.css';
import '@fontsource-variable/noto-sans-tc/wght.css';
import '@/styles/site.css';

export default function LangLayout({ children, params }: { children: React.ReactNode; params: { lang: string } }) {
  if (!isLang(params.lang)) notFound();
  return (
    <div className="site" data-lang={params.lang}>
      <SiteHeader lang={params.lang} />
      <main>{children}</main>
      <SiteFooter lang={params.lang} />
    </div>
  );
}
