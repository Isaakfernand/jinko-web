'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { peerUrl, type Lang } from '@/lib/catalog';
import { useCartCount } from '@/lib/cart';

export function SiteHeader({ lang }: { lang: Lang }) {
  const path = usePathname() || `/${lang}`;
  const n = useCartCount();
  const en = lang === 'en';
  const nav = [
    { href: `/${lang}/shop`, label: en ? 'Jackets' : '外套', also: `/${lang}/jacket` },
    { href: `/${lang}/fabrics`, label: en ? 'Cloth' : '布料' },
    { href: `/${lang}/help`, label: en ? 'Help' : '說明' },
  ];
  return (
    <header className="head">
      <Link className="head-mark" href={`/${lang}`} aria-label={en ? 'Jinko, home' : '珍光，首頁'}>
        Jinko<span lang="zh-Hant">珍光</span>
      </Link>
      <nav aria-label={en ? 'Main' : '主選單'}>
        {nav.map((l) => (
          <Link key={l.href} href={l.href} aria-current={path.startsWith(l.href) || (l.also && path.startsWith(l.also)) ? 'page' : undefined}>
            {l.label}
          </Link>
        ))}
      </nav>
      <div className="head-end">
        <Link href={peerUrl(path, lang)} hrefLang={en ? 'zh-Hant' : 'en'} lang={en ? 'zh-Hant' : 'en'}>
          {en ? '中文' : 'English'}
        </Link>
        <Link href={`/${lang}/cart`} aria-current={path === `/${lang}/cart` ? 'page' : undefined}>
          {en ? 'Bag' : '購物袋'}{n > 0 ? ` (${n})` : ''}
        </Link>
      </div>
    </header>
  );
}
