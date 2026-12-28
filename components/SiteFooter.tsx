import Link from 'next/link';
import { SILHOUETTES, t, type Lang } from '@/lib/catalog';
import { EMAIL } from '@/lib/terms';

export function SiteFooter({ lang }: { lang: Lang }) {
  const en = lang === 'en';
  const l = (href: string, label: string) => <li key={href}><Link href={`/${lang}${href}`}>{label}</Link></li>;
  return (
    <footer className="foot">
      <p className="foot-ask">
        {en ? 'Questions before you order?' : '下單前有疑問？'}{' '}
        <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
      </p>
      <ul>{SILHOUETTES.map((s) => l(`/jacket/${s.slug}`, t(s.name, lang)))}{l('/fabrics', en ? 'Cloth' : '布料')}</ul>
      <ul>
        {l('/help#ordering', en ? 'Ordering' : '訂購')}
        {l('/help#sizing', en ? 'Sizing' : '尺碼')}
        {l('/help#delivery', en ? 'Delivery' : '運送')}
        {l('/help#care', en ? 'Alterations and care' : '修改與保養')}
      </ul>
      <ul>
        {l('/about', en ? 'About' : '關於珍光')}
        {l('/contact', en ? 'Contact' : '聯絡')}
        {l('/terms', en ? 'Terms and privacy' : '條款與隱私')}
      </ul>
      <p className="foot-mark" aria-hidden="true">JINKO</p>
      <p className="foot-legal">{en ? '© 2026 Jinko Tailoring Co., Ltd.' : '© 2026 珍光半訂製有限公司'}</p>
    </footer>
  );
}
