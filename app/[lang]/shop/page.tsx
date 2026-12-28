import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { SILHOUETTES, computePrice, fmt, galleryImageSrc, t, type Lang } from '@/lib/catalog';
import { getFabrics } from '@/lib/fabrics';
import { getGalleries } from '@/lib/galleries';
import { pageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export function generateMetadata({ params }: { params: { lang: Lang } }): Metadata {
  return pageMetadata({ lang: params.lang, path: '/shop', title: { zh: '外套', en: 'Jackets' } });
}

export default async function Shop({ params: { lang } }: { params: { lang: Lang } }) {
  const en = lang === 'en';
  const cur = en ? 'USD' : 'HKD';
  const [all, galleries] = await Promise.all([getFabrics(), getGalleries()]);
  const fabrics = all.filter((f) => f.stock > 0);
  return (
    <>
      <section className="page-top">
        <h1>{en ? 'Three jackets, in any cloth we have.' : '三款外套，布料任選。'}</h1>
      </section>
      {SILHOUETTES.map((s) => {
        const pics = (galleries[s.id]?.length ? galleries[s.id] : [s.hero]).slice(0, 2);
        return (
          <section key={s.id} className="shop-row" data-pics={pics.length}>
            {pics.map((p) => <div key={p} className="shop-photo"><Image src={galleryImageSrc(p)} alt={t(s.name, lang)} fill sizes="(max-width: 860px) 100vw, 40vw" /></div>)}
            <div className="shop-text">
              <h2>{t(s.name, lang)}</h2>
              <p>{t(s.tagline, lang)}</p>
              <ul className="shop-cloths">
                {fabrics.map((f) => {
                  const p = computePrice({ silhouette: s.id, fabric: f.id, currency: cur, fabrics }).total;
                  return (
                    <li key={f.id}>
                      <Link href={`/${lang}/jacket/${s.slug}?cloth=${encodeURIComponent(f.id)}`}>
                        <Image src={f.image} alt="" width={56} height={56} />
                        <span>{f.mill} {en ? f.name.en.toLowerCase() : t(f.name, lang)}</span>
                        <span className="price">{fmt(p, cur)}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        );
      })}
    </>
  );
}
