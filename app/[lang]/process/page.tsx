import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { isLang } from '@/lib/i18n';
import { type Lang } from '@/lib/catalog';

interface Step {
  num: string;
  title: string;
  meta: string;
  paragraphs: string[];
}

export default function ProcessPage({ params }: { params: { lang: string } }) {
  if (!isLang(params.lang)) notFound();
  const lang = params.lang as Lang;
  const isEn = lang === 'en';

  const steps: Step[] = isEn
    ? [
        {
          num: '01',
          title: 'Choose your jacket & cloth',
          meta: 'online',
          paragraphs: [
            'Pick one of three jacket types — standing collar, M-65, or bomber — a cloth for this season, and your size. Fine-tune any measurement as you go.',
            "Not sure on the cloth? We'll send three swatches, free — feel the real thing before you decide.",
          ],
        },
        {
          num: '02',
          title: 'Confirm & pay the deposit',
          meta: 'deposit · 30%',
          paragraphs: [
            'Pay 30% to begin; the balance is settled before your jacket ships. Your pattern stays on file, so the next one takes minutes.',
          ],
        },
        {
          num: '03',
          title: 'Made in Japan & shipped',
          meta: 'about 6–8 weeks',
          paragraphs: [
            'Each jacket is hand-cut and finished in our atelier in Japan, then delivered to your door by DHL.',
            'Within fourteen days of delivery, one alteration is free.',
          ],
        },
      ]
    : [
        {
          num: '一',
          title: '選外套與布料',
          meta: '線上',
          paragraphs: [
            '挑一款原型 — 立領紳士、M-65 或飛行外套 — 配一塊本季布料，再揀好尺寸，每項可微調。',
            '不確定布料？免費寄三塊布樣，親手摸過再決定。',
          ],
        },
        {
          num: '二',
          title: '確認・付訂',
          meta: '訂金 · 三成',
          paragraphs: [
            '落單付三成訂金，餘款寄出前結清。版型存檔，下次再訂只需幾分鐘。',
          ],
        },
        {
          num: '三',
          title: '日本裁製・寄送',
          meta: '約六至八週',
          paragraphs: [
            '每件外套於日本工房手工裁製、縫製，再由 DHL 送到你家。',
            '寄達後十四日內，一處修改免費。',
          ],
        },
      ];

  return (
    <>
      <SiteHeader lang={lang} active="about" />

      <main>
        <section className="rough-hero">
          <div className="container">
            <span className="kicker">
              {isEn
                ? 'how it works · 訂製流程 · 2026'
                : '訂製流程 · process · 二〇二六'}
            </span>
            <h1>
              {isEn ? 'How it works' : '如何訂製'}
              <span className="small">
                {isEn ? 'three steps · made in japan · worldwide by dhl' : '三步 · 日本手工 · DHL 全球寄送'}
              </span>
            </h1>
            <p className="lede">
              {isEn
                ? 'Everything happens online — pick a jacket, a cloth, and your size. We hand-finish it in our atelier in Japan and DHL it to your door, about six to eight weeks.'
                : '全部在線上完成 — 選一件外套、一塊布、你的尺寸。我們在日本工房手工縫製，再由 DHL 送到你家，約六至八週。'}
            </p>
          </div>
        </section>

        <section className="rough-body">
          <div className="container">
            <div className="rough-steps">
              {steps.map((s) => (
                <div className="rough-step" key={s.num}>
                  <div className="num">
                    step <strong>○ {s.num}</strong>
                  </div>
                  <div className="body">
                    <h3>{s.title}</h3>
                    <div className="meta">{s.meta}</div>
                    {s.paragraphs.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="rough-cta">
          <div className="container">
            <h2>{isEn ? 'Start your jacket' : '開始你的外套'}</h2>
            <p>
              {isEn
                ? "Three jacket types, this season's cloths, made to your size."
                : '三款原型、本季布料，按你的尺寸裁製。'}
            </p>
            <div className="actions">
              <Link className="btn btn-primary" href={`/${lang}/shop`}>
                {isEn ? 'Begin order' : '立即訂製'}{' '}
                <span className="l">begin</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter lang={lang} />
    </>
  );
}
