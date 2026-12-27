import { notFound } from 'next/navigation';
import { isLang, LANGS } from '@/lib/i18n';
import type { Lang } from '@/lib/catalog';

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export default function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { lang: string };
}) {
  if (!isLang(params.lang)) notFound();
  // The body lang attribute is set on the <html> root in app/layout.tsx;
  // we render only the locale-scoped page content here. Real <html lang>
  // attribute switching is handled by middleware in a later pass.
  return <>{children}</>;
}

export type LangParams = { params: { lang: Lang } };
