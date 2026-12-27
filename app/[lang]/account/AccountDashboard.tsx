'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { assetPath, type Lang } from '@/lib/catalog';

type TabKey = 'orders' | 'measurements' | 'alterations' | 'settings';

interface Order {
  id: string;
  date: { zh: string; en: string };
  status: 'in-production' | 'delivered';
  statusLabel: { zh: string; en: string };
  title: { zh: string; en: string };
  sub: string;
  image: string;
  imagePosition?: string;
  progress?: {
    step: { zh: string; en: string };
    glyph: string;
    state: 'done' | 'active' | '';
    when: { zh: string; en: string };
  }[];
  timeline: { zh: ReactNode; en: ReactNode }[];
  actions: { label: { zh: string; en: string }; quiet?: boolean }[];
  total: string;
  paid: { zh: string; en: string };
  photoBlock?: {
    label: { zh: string; en: string };
    photos: { image?: string; placeholder?: boolean }[];
    caption: { zh: string; en: string };
  };
}

const ORDERS: Order[] = [
  {
    id: '#J-258104',
    date: { zh: '二〇二六 · 五月 二日', en: '2 May 2026' },
    status: 'in-production',
    statusLabel: { zh: '○ 裁製中 · in production', en: '○ In production' },
    title: { zh: '橄欖綠純羊絨外套', en: 'Olive Cashmere Jacket' },
    sub: 'standing collar · loro piana 500 g cashmere · size 50',
    image: 'finished-olive.jpg',
    imagePosition: 'center 35%',
    progress: [
      { step: { zh: '選布', en: 'Choose' }, glyph: '選', state: 'done', when: { zh: '5 月 2 日', en: '2 May' } },
      { step: { zh: '量身', en: 'Measure' }, glyph: '量', state: 'done', when: { zh: '5 月 3 日', en: '3 May' } },
      { step: { zh: '訂金', en: 'Reserve' }, glyph: '訂', state: 'done', when: { zh: '5 月 3 日', en: '3 May' } },
      { step: { zh: '裁製', en: 'Tailor' }, glyph: '裁', state: 'active', when: { zh: '本週', en: 'This week' } },
      { step: { zh: '寄送', en: 'Ship' }, glyph: '送', state: '', when: { zh: '預計 6 月 18 日', en: 'est. 18 Jun' } },
    ],
    timeline: [
      {
        zh: (
          <>
            預計寄出 · <strong>6 月 18 日</strong>
          </>
        ),
        en: (
          <>
            Estimated ship · <strong>18 Jun</strong>
          </>
        ),
      },
      {
        zh: (
          <>
            已付訂金 · <strong>HK$ 2,660</strong>
          </>
        ),
        en: (
          <>
            Deposit paid · <strong>HK$ 2,660</strong>
          </>
        ),
      },
      { zh: <>餘款 · HK$ 6,220</>, en: <>Balance · HK$ 6,220</> },
    ],
    actions: [
      { label: { zh: '查看細節 →', en: 'View details →' } },
      { label: { zh: '下載發票', en: 'Download invoice' } },
      { label: { zh: '提早結清餘款', en: 'Settle balance now' }, quiet: true },
    ],
    total: 'HK$ 8,880',
    paid: { zh: '已付 HK$ 2,660 · 30 %', en: 'Paid HK$ 2,660 · 30 %' },
    photoBlock: {
      label: { zh: '工房進度 · photos', en: 'Atelier progress · photos' },
      photos: [
        { image: 'hero-atelier.jpg' },
        { image: 'craft-detail.jpg' },
        { placeholder: true },
      ],
      caption: { zh: '裁片 · 縫合 · 完成 (預計)', en: 'cut · stitch · finish (soon)' },
    },
  },
  {
    id: '#J-247018',
    date: { zh: '二〇二六 · 二月 十二日', en: '12 Feb 2026' },
    status: 'delivered',
    statusLabel: { zh: '○ 已送達 · delivered', en: '○ Delivered' },
    title: { zh: '紺青窗格外套', en: 'Navy Windowpane Jacket' },
    sub: 'standing collar · loro piana 280 g wool · size 50',
    image: 'model-portrait-1.jpg',
    progress: [
      { step: { zh: '選布', en: 'Choose' }, glyph: '選', state: 'done', when: { zh: '2 月 12 日', en: '12 Feb' } },
      { step: { zh: '量身', en: 'Measure' }, glyph: '量', state: 'done', when: { zh: '2 月 14 日', en: '14 Feb' } },
      { step: { zh: '訂金', en: 'Reserve' }, glyph: '訂', state: 'done', when: { zh: '2 月 14 日', en: '14 Feb' } },
      { step: { zh: '裁製', en: 'Tailor' }, glyph: '裁', state: 'done', when: { zh: '3 月 12 日', en: '12 Mar' } },
      { step: { zh: '寄送', en: 'Ship' }, glyph: '送', state: 'done', when: { zh: '3 月 31 日', en: '31 Mar' } },
    ],
    timeline: [
      {
        zh: (
          <>
            送達 · <strong>4 月 2 日</strong>
          </>
        ),
        en: (
          <>
            Delivered · <strong>2 Apr</strong>
          </>
        ),
      },
      { zh: <>試穿期截止 · 4 月 16 日</>, en: <>Try-on window ends · 16 Apr</> },
      { zh: <>已無修改申請</>, en: <>No alterations on file</> },
    ],
    actions: [
      { label: { zh: '查看細節 →', en: 'View details →' } },
      { label: { zh: '再訂一件', en: 'Reorder' } },
      { label: { zh: '申請修改', en: 'Request alteration' }, quiet: true },
    ],
    total: 'HK$ 7,030',
    paid: { zh: '已結清 · 3 月 28 日', en: 'Settled · 28 Mar' },
    photoBlock: {
      label: { zh: '職人簽收', en: 'Atelier sign-off' },
      photos: [
        { image: 'craft-detail.jpg' },
        { image: 'model-detail-1.jpg' },
        { image: 'finished-olive.jpg' },
      ],
      caption: {
        zh: '三段裁製記錄 · 點擊放大',
        en: 'three-stage record · tap to enlarge',
      },
    },
  },
  {
    id: '#J-238042',
    date: { zh: '二〇二五 · 十月 七日', en: '7 Oct 2025' },
    status: 'delivered',
    statusLabel: { zh: '○ 已送達 · delivered', en: '○ Delivered' },
    title: { zh: '黑色飛行外套', en: 'Black Bomber Jacket' },
    sub: 'bomber · wool-nylon · size 50',
    image: 'craft-detail.jpg',
    imagePosition: 'center 30%',
    timeline: [
      {
        zh: (
          <>
            送達 · <strong>2025 年 11 月 24 日</strong>
          </>
        ),
        en: (
          <>
            Delivered · <strong>24 Nov 2025</strong>
          </>
        ),
      },
      {
        zh: <>已修改一次 · 袖長 +1 cm</>,
        en: <>One alteration · sleeve +1 cm</>,
      },
      {
        zh: <>修改完成 · 12 月 28 日</>,
        en: <>Alteration finished · 28 Dec</>,
      },
    ],
    actions: [
      { label: { zh: '查看細節 →', en: 'View details →' } },
      { label: { zh: '再訂一件', en: 'Reorder' } },
      { label: { zh: '查看修改記錄', en: 'View alteration log' }, quiet: true },
    ],
    total: 'HK$ 6,050',
    paid: { zh: '已結清 · 11 月 21 日', en: 'Settled · 21 Nov' },
  },
];

const MEASUREMENTS = [
  { label: { zh: '○ 一 · 胸圍', en: '○ 1 · Chest' }, v: '102', u: 'cm', latin: 'chest' },
  { label: { zh: '○ 二 · 肩寬', en: '○ 2 · Shoulder' }, v: '45.5', u: 'cm', latin: 'shoulder' },
  { label: { zh: '○ 三 · 袖長', en: '○ 3 · Sleeve' }, v: '63', u: 'cm', latin: 'sleeve' },
  { label: { zh: '○ 四 · 衣長', en: '○ 4 · Length' }, v: '72', u: 'cm', latin: 'length' },
  { label: { zh: '○ 五 · 腰圍', en: '○ 5 · Waist' }, v: '88', u: 'cm', latin: 'waist' },
  { label: { zh: '○ 六 · 臀圍', en: '○ 6 · Hip' }, v: '98', u: 'cm', latin: 'hip' },
  { label: { zh: '○ 七 · 領圍', en: '○ 7 · Neck' }, v: '40', u: 'cm', latin: 'neck' },
  { label: { zh: '○ 八 · 身高', en: '○ 8 · Height' }, v: '174', u: 'cm', latin: 'height' },
  { label: { zh: '○ 九 · 體重', en: '○ 9 · Weight' }, v: '68', u: 'kg', latin: 'weight' },
];

interface Alteration {
  id: string;
  status: 'in-progress' | 'complete' | 'new';
  statusLabel: { zh: string; en: string };
  title: { zh: string; en: string };
  sub: string;
  what: { zh: string; en: string };
  rows: { k: { zh: string; en: string }; v: { zh: string; en: string } }[];
  isNew?: boolean;
}

const ALTERATIONS: Alteration[] = [
  {
    id: '#A-258041 · 5 月 14 日',
    status: 'in-progress',
    statusLabel: { zh: '○ 處理中 · in progress', en: '○ In progress' },
    title: { zh: '袖長 −1 cm', en: 'Sleeve −1 cm' },
    sub: '紺青窗格外套 · #J-247018',
    what: {
      zh: '收到後試穿，左右袖比襯衫長約一公分。麻煩工房減短左右袖一公分，保留原始袖口扣。',
      en: 'On try-on, the sleeves sit about a centimetre below the shirt cuff. Please shorten both sleeves by one centimetre and keep the original cuff buttons.',
    },
    rows: [
      { k: { zh: '提出', en: 'Filed' }, v: { zh: '5 月 14 日', en: '14 May' } },
      { k: { zh: 'DHL 收件', en: 'DHL pickup' }, v: { zh: '5 月 16 日', en: '16 May' } },
      { k: { zh: '預計完成', en: 'Est. complete' }, v: { zh: '6 月 4 日', en: '4 Jun' } },
      { k: { zh: '費用', en: 'Fee' }, v: { zh: '免費 · 首次修改', en: 'Free · first alteration' } },
    ],
  },
  {
    id: '#A-238074 · 2025 年 12 月 8 日',
    status: 'complete',
    statusLabel: { zh: '○ 已完成 · complete', en: '○ Complete' },
    title: { zh: '袖長 +1 cm', en: 'Sleeve +1 cm' },
    sub: '黑色飛行外套 · #J-238042',
    what: {
      zh: '飛行外套袖管偏短（約 1 公分），希望加長到能蓋住手腕骨。',
      en: 'The bomber sleeves ran short (about 1 cm). Please lengthen them to cover the wrist bone.',
    },
    rows: [
      { k: { zh: '提出', en: 'Filed' }, v: { zh: '2025 / 12 / 8', en: '8 Dec 2025' } },
      { k: { zh: '完成', en: 'Completed' }, v: { zh: '2025 / 12 / 28', en: '28 Dec 2025' } },
      { k: { zh: '費用', en: 'Fee' }, v: { zh: '免費', en: 'Free' } },
      { k: { zh: '職人', en: 'Tailor' }, v: { zh: '山本 隆 · master tailor', en: 'T. Yamamoto · master tailor' } },
    ],
  },
  {
    id: '#A-228012 · 2024 年 11 月 30 日',
    status: 'complete',
    statusLabel: { zh: '○ 已完成 · complete', en: '○ Complete' },
    title: { zh: '內襯名字繡', en: 'Lining monogram' },
    sub: '紺青窗格外套 · #J-227004',
    what: {
      zh: '內襯左胸口袋上方加繡「Y. CHEN」字樣 · 字體 Garamond Italic · 顏色與外套同色羊毛線。',
      en: 'Embroider “Y. CHEN” above the inner left chest pocket · Garamond Italic · wool thread matched to the jacket cloth.',
    },
    rows: [
      { k: { zh: '提出', en: 'Filed' }, v: { zh: '2024 / 11 / 30', en: '30 Nov 2024' } },
      { k: { zh: '完成', en: 'Completed' }, v: { zh: '2024 / 12 / 14', en: '14 Dec 2024' } },
      { k: { zh: '費用', en: 'Fee' }, v: { zh: 'HK$ 200', en: 'HK$ 200' } },
    ],
  },
  {
    id: '○ 申請新修改',
    status: 'new',
    statusLabel: { zh: '新請求', en: 'New request' },
    title: { zh: '需要修改外套？', en: 'Need an alteration?' },
    sub: '每次寄達後十四日內 · 首次免費',
    what: {
      zh: '於訂單頁提交修改申請。工房會在四十八小時內回覆是否需寄回、預估時程與費用。',
      en: 'File a request from any order. The atelier replies within 48 hours with whether the jacket needs to come back, the estimated timeline and any fee.',
    },
    rows: [],
    isNew: true,
  },
];

export function AccountDashboard({ lang }: { lang: Lang }) {
  const [tab, setTab] = useState<TabKey>('orders');
  const [toggles, setToggles] = useState<Record<string, boolean>>({
    orderStatus: true,
    atelierPhotos: true,
    newFabrics: true,
    alterationReminder: false,
  });
  const isEn = lang === 'en';

  const toggle = (key: string) =>
    setToggles((s) => ({ ...s, [key]: !s[key] }));

  const tabs: { key: TabKey; zh: string; en: string; latin: string }[] = [
    { key: 'orders', zh: '訂單', en: 'Orders', latin: 'orders' },
    { key: 'measurements', zh: '量身', en: 'Measurements', latin: 'measurements' },
    { key: 'alterations', zh: '修改', en: 'Alterations', latin: 'alterations' },
    { key: 'settings', zh: '設定', en: 'Settings', latin: 'settings' },
  ];

  return (
    <>
      {/* Signed-in stub bar */}
      <div
        style={{
          maxWidth: 1440,
          margin: '0 auto',
          padding: '12px 48px',
          fontFamily: 'var(--font-mono)',
          fontSize: 11,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          color: 'var(--ink-500)',
          borderBottom: '1px solid var(--line)',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 14,
        }}
      >
        <span>
          {isEn ? 'Signed in as' : '已登入 ·'} cyc@example.com
        </span>
        <span>·</span>
        <a
          href="#"
          style={{ color: 'var(--ink-500)', textDecoration: 'none' }}
          onClick={(e) => {
            e.preventDefault();
            window.alert(
              isEn
                ? 'Passwordless auth not wired yet.'
                : '無密碼登入尚未串接。'
            );
          }}
        >
          {isEn ? 'sign out' : '登出'}
        </a>
      </div>

      <section className="acct-hero">
        <div className="l">
          <span className="kicker">
            {isEn
              ? 'account · #J-258104'
              : '會員專區 · account · #J-258104'}
          </span>
          <h1>{isEn ? 'Good evening, Yi-chun' : '晚安，怡君'}</h1>
          <div className="sub">
            {isEn ? (
              <>
                Last visit · three days ago · from Hong Kong — your pattern{' '}
                <strong>#M-25871</strong> is kept on file at the atelier, so the
                next order skips the measuring step.
              </>
            ) : (
              <>
                最近一次造訪 · 三日前 · 於香港 — 您的版型{' '}
                <strong>#M-25871</strong>{' '}
                由本工房保管中，下次訂購可省下量身步驟。
              </>
            )}
          </div>
        </div>
        <div className="r">
          <div className="stat">
            <div className="v">04</div>
            {isEn ? 'orders · total' : 'orders · 訂單總計'}
          </div>
          <div className="stat">
            <div className="v">01</div>
            in production
          </div>
          <div className="stat">
            <div className="v">02</div>
            alterations done
          </div>
          <div className="stat">
            <div className="v">17</div>
            measurements on file
          </div>
        </div>
      </section>

      <div className="acct-tabs">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            className={`tab${tab === t.key ? ' active' : ''}`}
            data-tab={t.key}
            onClick={() => setTab(t.key)}
          >
            {isEn ? t.en : t.zh}
            <span className="latin">{t.latin}</span>
          </button>
        ))}
      </div>

      {/* ============== ORDERS ============== */}
      <section
        className={`acct-panel${tab === 'orders' ? ' active' : ''}`}
        data-pane="orders"
      >
        <div className="panel-head">
          <div>
            <span className="kicker">
              {isEn ? 'all orders' : '訂單記錄 · all orders'}
            </span>
            <h2>
              {isEn ? 'Four orders · since 2024' : '四筆訂單 · 自 2024 年起'}
            </h2>
          </div>
          <div className="right">
            <span>{isEn ? 'filter · all' : '篩選 · 全部'}</span>
            <span>·</span>
            <span>{isEn ? 'sort · newest' : '排序 · 最新'}</span>
          </div>
        </div>

        {ORDERS.map((o) => (
          <div className="order-card" key={o.id}>
            <div
              className="img"
              style={{
                backgroundImage: `url(${assetPath(o.image)})`,
                backgroundPosition: o.imagePosition || 'center',
              }}
            />
            <div className="info">
              <div className="meta-top">
                <span className="order-id">
                  {o.id} · {isEn ? o.date.en : o.date.zh}
                </span>
                <span className={`status ${o.status}`}>
                  {isEn ? o.statusLabel.en : o.statusLabel.zh}
                </span>
              </div>
              <h3>{isEn ? o.title.en : o.title.zh}</h3>
              <div className="sub">{o.sub}</div>

              {o.progress && (
                <div className="progress">
                  {o.progress.map((p, i) => (
                    <div
                      key={i}
                      className={`step${p.state ? ' ' + p.state : ''}`}
                    >
                      <span className="gly">{p.glyph}</span>
                      {isEn ? p.step.en : p.step.zh}
                      <span className="when">
                        {isEn ? p.when.en : p.when.zh}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="timeline-row">
                {o.timeline.map((t, i) => (
                  <span key={i}>
                    {i > 0 ? <span style={{ marginRight: 18 }}>·</span> : null}
                    {isEn ? t.en : t.zh}
                  </span>
                ))}
              </div>

              <div className="actions">
                {o.actions.map((a, i) => (
                  <a
                    key={i}
                    className={`link${a.quiet ? ' quiet' : ''}`}
                    onClick={(e) => e.preventDefault()}
                    href="#"
                  >
                    {isEn ? a.label.en : a.label.zh}
                  </a>
                ))}
              </div>
            </div>
            <div className="col-side">
              <div className="label">{isEn ? 'total' : '總額 · total'}</div>
              <div className="price">{o.total}</div>
              <div className="paid">{isEn ? o.paid.en : o.paid.zh}</div>
              {o.photoBlock && (
                <>
                  <div className="label">
                    {isEn ? o.photoBlock.label.en : o.photoBlock.label.zh}
                  </div>
                  <div className="photos">
                    {o.photoBlock.photos.map((p, i) =>
                      p.placeholder ? (
                        <div key={i} className="ph placeholder">
                          {isEn ? 'soon' : '待 · soon'}
                        </div>
                      ) : (
                        <div
                          key={i}
                          className="ph"
                          style={{
                            backgroundImage: `url(${assetPath(p.image!)})`,
                          }}
                        />
                      )
                    )}
                  </div>
                  <div className="ph-caption">
                    {isEn ? o.photoBlock.caption.en : o.photoBlock.caption.zh}
                  </div>
                </>
              )}
            </div>
          </div>
        ))}
      </section>

      {/* ============== MEASUREMENTS ============== */}
      <section
        className={`acct-panel${tab === 'measurements' ? ' active' : ''}`}
        data-pane="measurements"
      >
        <div className="panel-head">
          <div>
            <span className="kicker">
              {isEn ? 'measurements' : '量身單 · measurements'}
            </span>
            <h2>{isEn ? 'Pattern #M-25871' : '版型 #M-25871'}</h2>
          </div>
          <div className="right">
            <span>
              {isEn
                ? 'derived from your existing jacket'
                : '由工房比對舊外套生成'}
            </span>
          </div>
        </div>

        <div className="meas-wrap">
          <div className="meas-card">
            <div className="head-row">
              <div>
                <h3>
                  {isEn ? 'Primary measurements · seven' : '主要尺寸 · 七項'}
                </h3>
                <div className="meta">
                  {isEn
                    ? 'last updated · 14 Feb 2026 · self-measured'
                    : '最後更新 · 2026 年 2 月 14 日 · 由您本人量取'}
                </div>
              </div>
            </div>

            <div className="grid">
              {MEASUREMENTS.map((m, i) => (
                <div className="item" key={i}>
                  <div className="label">{isEn ? m.label.en : m.label.zh}</div>
                  <div className="v">
                    {m.v}
                    <span className="u">{m.u}</span>
                  </div>
                  <div className="latin">{m.latin}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="meas-side">
            <div className="card">
              <h4>{isEn ? 'Your preferences' : '您的偏好'}</h4>
              <p>
                {isEn ? (
                  <>
                    Shoulder line — natural, very thin padding
                    <br />
                    Waist — gently shaped
                    <br />
                    Sleeve — about 1.5 cm of shirt cuff shown
                  </>
                ) : (
                  <>
                    肩線 — 自然落肩，垫肩極薄
                    <br />
                    腰身 — 微收身
                    <br />
                    袖長 — 露出襯衫袖口約 1.5 cm
                  </>
                )}
              </p>
              <p>
                {isEn
                  ? '“Shoulders rather loose than tight, sleeves a touch short.” — noted on first order.'
                  : '備註：「肩線寧鬆勿緊，袖長偏短半公分」 — 第一次訂購時備註'}
              </p>
            </div>
            <div className="card">
              <h4>{isEn ? 'Body changes' : '體型變化追蹤'}</h4>
              <p>
                {isEn
                  ? 'Past year: chest +1 cm · waist +2 cm'
                  : '近一年：胸圍 +1 cm · 腰圍 +2 cm'}
              </p>
              <p>
                {isEn
                  ? 'Next measuring · Nov 2026 · about six months out'
                  : '下次量身建議：2026 年 11 月 · 距今約六個月'}
              </p>
            </div>
            <div className="card">
              <h4>
                {isEn
                  ? 'Send us an existing jacket?'
                  : '需要送一件舊外套？'}
              </h4>
              <p>
                {isEn
                  ? 'If you own a well-fitting jacket, post it to the atelier — comparing the flat garment is more accurate than measuring in front of a mirror.'
                  : '若您有合身的舊外套，可寄至工房，由本工房比對版型 — 比鏡前自量更準確。'}
              </p>
              <Link
                className="link"
                href={`/${lang}/contact`}
                style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: 13,
                  color: 'var(--indigo-900)',
                  textDecoration: 'none',
                }}
              >
                {isEn ? 'Contact the atelier →' : '聯絡工房 →'}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ============== ALTERATIONS ============== */}
      <section
        className={`acct-panel${tab === 'alterations' ? ' active' : ''}`}
        data-pane="alterations"
      >
        <div className="panel-head">
          <div>
            <span className="kicker">
              {isEn ? 'alterations' : '修改記錄 · alterations'}
            </span>
            <h2>
              {isEn ? 'Alterations & care' : '修改與保養'}
            </h2>
          </div>
          <div className="right">
            <Link
              className="link"
              href={`/${lang}/alterations`}
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: 13,
                color: 'var(--indigo-900)',
                textDecoration: 'none',
              }}
            >
              {isEn ? 'New alteration →' : '申請新修改 →'}
            </Link>
          </div>
        </div>

        <div className="alt-grid">
          {ALTERATIONS.map((a) => (
            <div className="alt-card" key={a.id}>
              <div className="meta-top">
                <span className="id">{a.id}</span>
                <span
                  className={`status${
                    a.status !== 'new' ? ' ' + a.status : ''
                  }`}
                  style={
                    a.isNew
                      ? {
                          color: 'var(--ink-500)',
                          borderStyle: 'dashed',
                        }
                      : undefined
                  }
                >
                  {isEn ? a.statusLabel.en : a.statusLabel.zh}
                </span>
              </div>
              <h3>{isEn ? a.title.en : a.title.zh}</h3>
              <div className="sub">{a.sub}</div>
              <div
                className="what"
                style={
                  a.isNew
                    ? { borderColor: 'var(--line)', color: 'var(--ink-500)' }
                    : undefined
                }
              >
                {isEn ? a.what.en : a.what.zh}
              </div>
              {a.rows.map((r, i) => (
                <div className="row" key={i}>
                  <span className="k">{isEn ? r.k.en : r.k.zh}</span>
                  <span>{isEn ? r.v.en : r.v.zh}</span>
                </div>
              ))}
              {a.isNew && (
                <Link
                  className="link"
                  href={`/${lang}/alterations`}
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontSize: 13,
                    color: 'var(--indigo-900)',
                    textDecoration: 'none',
                    marginTop: 8,
                    display: 'inline-block',
                  }}
                >
                  {isEn ? 'File a request →' : '提交申請 →'}
                </Link>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ============== SETTINGS ============== */}
      <section
        className={`acct-panel${tab === 'settings' ? ' active' : ''}`}
        data-pane="settings"
      >
        <div className="panel-head">
          <div>
            <span className="kicker">
              {isEn ? 'settings' : '會員設定 · settings'}
            </span>
            <h2>{isEn ? 'Personal details' : '個人資料'}</h2>
          </div>
          <div className="right">
            <span>
              {isEn
                ? 'all changes reversible for 30 days'
                : '所有變動於三十天內可復原'}
            </span>
          </div>
        </div>

        <div className="set-grid">
          <div className="set-card">
            <h3>{isEn ? 'Contact' : '聯絡方式'}</h3>
            <div className="sub">
              {isEn
                ? 'Used for order updates, atelier tracking, and alteration follow-ups.'
                : '用於訂單通知、工房追蹤、修改聯繫。'}
            </div>
            <div className="field">
              <label>{isEn ? 'Name' : '姓名'}</label>
              <span className="v">{isEn ? 'Yi-chun Chen' : '陳 怡君'}</span>
              <a className="edit">{isEn ? 'Edit' : '編輯'}</a>
            </div>
            <div className="field">
              <label>{isEn ? 'Email' : '電子郵件'}</label>
              <span className="v">cyc@example.com</span>
              <a className="edit">{isEn ? 'Edit' : '編輯'}</a>
            </div>
            <div className="field">
              <label>{isEn ? 'Phone' : '電話'}</label>
              <span className="v">+886 912 345 678</span>
              <a className="edit">{isEn ? 'Edit' : '編輯'}</a>
            </div>
            <div className="field">
              <label>{isEn ? 'Backup' : '備用聯絡'}</label>
              <span className="v">LINE @ y-chen</span>
              <a className="edit">{isEn ? 'Edit' : '編輯'}</a>
            </div>
          </div>

          <div className="set-card">
            <h3>{isEn ? 'Shipping address' : '寄送地址'}</h3>
            <div className="sub">
              {isEn
                ? 'Jackets ship to the primary address by default — additional addresses are used per order.'
                : '外套會寄至下方主要地址 — 其他地址用於不同訂單。'}
            </div>
            <div className="field">
              <label>{isEn ? 'Primary' : '主要地址'}</label>
              <span className="v">
                {isEn
                  ? "Hong Kong · Central, Queen's Road Central №99"
                  : '香港 · 中環 皇后大道中 99 號'}
              </span>
              <a className="edit">{isEn ? 'Edit' : '編輯'}</a>
            </div>
            <div className="field">
              <label>{isEn ? 'Secondary' : '第二地址'}</label>
              <span className="v">
                {isEn
                  ? 'Hong Kong · Tsim Sha Tsui, Canton Rd №30'
                  : '香港 · 尖沙咀 廣東道 30 號'}
              </span>
              <a className="edit">{isEn ? 'Edit' : '編輯'}</a>
            </div>
            <div className="field">
              <label>{isEn ? 'Add address' : '新增地址'}</label>
              <span className="v" style={{ color: 'var(--ink-500)' }}>
                {isEn ? 'not set' : '未設定'}
              </span>
              <a className="edit">{isEn ? '+ Add' : '+ 新增'}</a>
            </div>
          </div>

          <div className="set-card">
            <h3>{isEn ? 'Notifications' : '通知設定'}</h3>
            <div className="sub">
              {isEn
                ? 'When we should reach out — no marketing emails, ever.'
                : '您希望聽到我們什麼時候 — 工房不發行銷信。'}
            </div>
            <div className="field">
              <label>{isEn ? 'Order status' : '訂單狀態'}</label>
              <span className="v">
                {isEn
                  ? 'email · when an order changes stage'
                  : '電郵 · 訂單階段變動時通知'}
              </span>
              <div
                className={`set-toggle${toggles.orderStatus ? '' : ' off'}`}
                onClick={() => toggle('orderStatus')}
              />
            </div>
            <div className="field">
              <label>{isEn ? 'Atelier photos' : '工房進度照'}</label>
              <span className="v">
                {isEn
                  ? 'email · three progress photos'
                  : '電郵 · 三張裁製記錄'}
              </span>
              <div
                className={`set-toggle${toggles.atelierPhotos ? '' : ' off'}`}
                onClick={() => toggle('atelierPhotos')}
              />
            </div>
            <div className="field">
              <label>{isEn ? 'New season cloth' : '新一季布料'}</label>
              <span className="v">
                {isEn ? 'email · twice a year' : '電郵 · 每年兩次'}
              </span>
              <div
                className={`set-toggle${toggles.newFabrics ? '' : ' off'}`}
                onClick={() => toggle('newFabrics')}
              />
            </div>
            <div className="field">
              <label>{isEn ? 'Alteration reminder' : '修改提醒'}</label>
              <span className="v">
                {isEn
                  ? 'SMS · the day before shipping'
                  : '簡訊 · 寄送前一日'}
              </span>
              <div
                className={`set-toggle${
                  toggles.alterationReminder ? '' : ' off'
                }`}
                onClick={() => toggle('alterationReminder')}
              />
            </div>
          </div>

          <div className="set-card">
            <h3>{isEn ? 'Payment' : '付款方式'}</h3>
            <div className="sub">
              {isEn
                ? 'Encrypted by Stripe · the atelier never stores card numbers.'
                : '由 Stripe 加密保存 · 工房不留存卡號。'}
            </div>
            <div className="field">
              <label>{isEn ? 'Primary card' : '主要卡片'}</label>
              <span className="v">VISA · ending 4242 · exp 08/28</span>
              <a className="edit">{isEn ? 'Edit' : '編輯'}</a>
            </div>
            <div className="field">
              <label>{isEn ? 'Secondary card' : '第二卡片'}</label>
              <span className="v">JCB · ending 8841 · exp 03/27</span>
              <a className="edit">{isEn ? 'Edit' : '編輯'}</a>
            </div>
            <div className="field">
              <label>{isEn ? 'Bank account' : '銀行帳號'}</label>
              <span className="v" style={{ color: 'var(--ink-500)' }}>
                {isEn ? 'not set' : '未設定'}
              </span>
              <a className="edit">{isEn ? '+ Add' : '+ 新增'}</a>
            </div>
          </div>

          <div className="set-card">
            <h3>{isEn ? 'Preferences & privacy' : '偏好與隱私'}</h3>
            <div className="sub">
              {isEn
                ? 'About your data — download or delete at any time.'
                : '關於數據與資料 — 您可以隨時下載或刪除。'}
            </div>
            <div className="field">
              <label>{isEn ? 'Language' : '語言'}</label>
              <span className="v">
                {isEn ? 'English · en' : '繁體中文 · zh-Hant'}
              </span>
              <a className="edit">{isEn ? 'Switch' : '切換'}</a>
            </div>
            <div className="field">
              <label>{isEn ? 'Currency' : '幣別'}</label>
              <span className="v">
                {isEn ? 'Hong Kong dollar · HK$ (HKD)' : '港元 · HK$ (HKD)'}
              </span>
              <a className="edit">{isEn ? 'Switch' : '切換'}</a>
            </div>
            <div className="field">
              <label>{isEn ? 'Download data' : '下載我的資料'}</label>
              <span className="v" style={{ color: 'var(--ink-500)' }}>
                {isEn
                  ? 'orders, measurements, alterations'
                  : '含訂單、量身、修改記錄'}
              </span>
              <a className="edit">{isEn ? 'Download' : '下載'}</a>
            </div>
            <div className="field">
              <label>{isEn ? 'Delete account' : '刪除帳號'}</label>
              <span className="v" style={{ color: 'var(--ink-500)' }}>
                {isEn
                  ? 'permanent · 30-day undo window'
                  : '永久 · 三十日內可復原'}
              </span>
              <a className="edit" style={{ color: '#000000' }}>
                {isEn ? 'Delete' : '刪除'}
              </a>
            </div>
          </div>

          <div className="set-card">
            <h3>{isEn ? 'Sign-in & security' : '安全與登入'}</h3>
            <div className="sub">
              {isEn
                ? 'JINKO uses passwordless sign-in · a code arrives by email.'
                : '珍光以無密碼登入 · email 收驗證碼即可。'}
            </div>
            <div className="field">
              <label>{isEn ? 'Primary email' : '主要 email'}</label>
              <span className="v">
                cyc@example.com · {isEn ? 'verified' : '已驗證'}
              </span>
              <a className="edit">{isEn ? 'Edit' : '編輯'}</a>
            </div>
            <div className="field">
              <label>{isEn ? 'Linked devices' : '已連結裝置'}</label>
              <span className="v">
                {isEn
                  ? '3 · Mac · iPhone · iPad'
                  : '3 部 · Mac · iPhone · iPad'}
              </span>
              <a className="edit">{isEn ? 'Manage' : '管理'}</a>
            </div>
            <div className="field">
              <label>{isEn ? 'Last sign-in' : '最近登入'}</label>
              <span className="v">2026/5/16 · Hong Kong · Safari</span>
              <a className="edit">{isEn ? 'View log' : '查看記錄'}</a>
            </div>
            <div className="field">
              <label>
                {isEn ? 'Sign out everywhere' : '登出所有裝置'}
              </label>
              <span className="v" style={{ color: 'var(--ink-500)' }}>
                {isEn
                  ? 'next visit needs reverification'
                  : '下次需重新驗證'}
              </span>
              <a className="edit">{isEn ? 'Run' : '執行'}</a>
            </div>
          </div>
        </div>
      </section>

      <div className="acct-signout">
        <Link className="link" href={`/${lang}`}>
          {isEn ? '← Back to home' : '← 回到首頁'}
        </Link>
        <a
          className="link quiet"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            window.alert(
              isEn
                ? 'Passwordless auth not wired yet.'
                : '無密碼登入尚未串接。'
            );
          }}
        >
          {isEn ? 'Sign out' : '登出'}
        </a>
        <span
          style={{
            marginLeft: 'auto',
            fontFamily: 'var(--font-mono)',
            fontSize: 10.5,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: 'var(--ink-500)',
          }}
        >
          {isEn
            ? 'member since aug 2024 · 4 orders · 2 alterations'
            : '會員自 2024 年 8 月 · 已訂購 4 件 · 已修改 2 次'}
        </span>
      </div>
    </>
  );
}
