import Link from 'next/link';
import type { Lang } from '@/lib/catalog';
import { strings } from '@/lib/i18n';

interface Props {
  lang: Lang;
}

export function SiteFooter({ lang }: Props) {
  const t = strings(lang);
  const f = t.footer;
  const prefix = `/${lang}`;
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div className="brand-block">
          <div className="kanji">珍光</div>
          <div className="tag">{f.tag}</div>
          <div className="desc">{f.desc}</div>
        </div>
        <div className="col">
          <h4>{f.shop}</h4>
          <ul>
            {f.columns.shop.map((l) => (
              <li key={l.href}><Link href={`${prefix}${l.href}`}>{l.label}</Link></li>
            ))}
          </ul>
        </div>
        <div className="col">
          <h4>{f.service}</h4>
          <ul>
            {f.columns.service.map((l) => (
              <li key={l.href}><Link href={`${prefix}${l.href}`}>{l.label}</Link></li>
            ))}
          </ul>
        </div>
        <div className="col">
          <h4>{f.about}</h4>
          <ul>
            {f.columns.about.map((l) => (
              <li key={l.href}><Link href={`${prefix}${l.href}`}>{l.label}</Link></li>
            ))}
          </ul>
        </div>
      </div>
      <div className="legal">
        <span>{f.legal}</span>
        <span>Made and Shipped in Japan</span>
      </div>
    </footer>
  );
}
