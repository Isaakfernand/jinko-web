'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, ShoppingBag, User } from 'lucide-react';
import { peerUrl, type Lang } from '@/lib/catalog';
import { strings } from '@/lib/i18n';
import { useCartCount } from '@/lib/cart';

type NavKey = 'jackets' | 'fabrics' | 'about' | null;

interface Props {
  lang: Lang;
  active?: NavKey;
}

/**
 * Shared header — three-item nav, brand mark, language switch,
 * search/account/cart icons. The language switcher always links to
 * the peer URL in the other locale (per spec, never just the homepage).
 */
export function SiteHeader({ lang, active }: Props) {
  const pathname = usePathname();
  const t = strings(lang);
  const cartCount = useCartCount();
  const peer = peerUrl(pathname || `/${lang}`, lang);

  const navLink = (key: NavKey, href: string, label: string) => (
    <Link
      href={href}
      className={active === key ? 'active' : ''}
      aria-current={active === key ? 'page' : undefined}
    >
      {label}
    </Link>
  );

  return (
    <>
      <header className="site-header">
        <nav className="nav">
          {navLink('jackets', `/${lang}/shop`, t.nav.jackets)}
          {navLink('fabrics', `/${lang}/fabrics`, t.nav.fabrics)}
          {navLink('about', `/${lang}/about`, t.nav.about)}
        </nav>
        <div className="brand">
          <Link href={`/${lang}`} style={{ color: 'inherit', textDecoration: 'none' }}>
            珍光
          </Link>
        </div>
        <div className="right">
          <div className="lang" aria-label="locale switcher">
            {lang === 'en' ? (
              <>
                <Link href={peer}>中</Link>
                <span className="sep">/</span>
                <span className="active">EN</span>
              </>
            ) : (
              <>
                <span className="active">中</span>
                <span className="sep">/</span>
                <Link href={peer}>EN</Link>
              </>
            )}
          </div>
          <button className="icon-btn" aria-label={t.nav.search} type="button">
            <Search size={18} />
          </button>
          <Link className="icon-btn" href={`/${lang}/account`} aria-label={t.nav.account}>
            <User size={18} />
          </Link>
          <Link className="icon-btn" href={`/${lang}/cart`} aria-label={t.nav.cart}>
            <ShoppingBag size={18} />
            {cartCount > 0 && <span className="num">{cartCount}</span>}
          </Link>
        </div>
      </header>
    </>
  );
}
