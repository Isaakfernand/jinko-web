# JINKO · 珍光 — Next.js engineering build

Engineering port of the static design system in `../ui_kits/`.

## What this is

- **Next.js 14 (App Router) + TypeScript**
- **i18n via `[lang]` segment** — `/zh/...` (primary, zh-Hant) and `/en/...` (mirror). Every customer page exists in both.
- **Cart store** via Zustand with localStorage persistence (matches the original `JinkoCart` API).
- **Typed catalogue** in `lib/catalog.ts` — mirrors `ui_kits/_shared/catalog.js` exactly. Bilingual `{ zh, en }` shape preserved.
- **Design tokens** in `styles/tokens.css` — copied verbatim from `../colors_and_type.css`.
- **Inventory admin** at `/admin/inventory` — local atelier tool. See below.

## Quick start

```bash
cd jinko-web
cp .env.example .env.local   # then edit the domain if it changes
npm install
npm run dev                  # http://localhost:3000 → redirects to /zh
```

## Domain configuration

Brand domain: **jinkocloths.jp** (defaults to this when no env var is set).

To change the domain in one place, set `NEXT_PUBLIC_SITE_ORIGIN` in `.env.local`:

```
NEXT_PUBLIC_SITE_ORIGIN=https://your-domain.example
```

This flows into: canonical URLs, sitemap entries, hreflang alternates, OG image URLs, Twitter cards, and JSON-LD identifiers. Email addresses (`atelier@…`, `press@…`, `cs@…`) are NOT env-driven — they live in `/contact`, `/terms`, and the homepage JSON-LD. Update those with a find-replace if the email domain changes too.

## Deploying on Vercel

Vercel auto-detects Next.js — no `vercel.json` needed.

1. **Import** `Isaakfernand/jinko-web` at [vercel.com/new](https://vercel.com/new). Framework preset fills in as Next.js; leave the build defaults.
2. **Create the KV store** (backs inventory + photos): project → **Storage** → **Create Database** → **KV / Upstash Redis** → connect it to the project. Vercel injects `KV_REST_API_URL`, `KV_REST_API_TOKEN`, etc. into all environments automatically — no manual entry.
3. **Set** `NEXT_PUBLIC_SITE_ORIGIN` to the production URL (Settings → Environment Variables), then redeploy so it bakes into SEO tags.
4. **Seed stock once** after the first deploy: open `/admin/inventory` and click **Seed catalog** (or `POST /api/inventory/seed-catalog`). Idempotent.

The app builds and the public site works even before KV is connected — inventory reads just return empty and writes are blocked with a clear error until the store exists.

For local dev against the same store: `vercel link` then `vercel env pull .env.local`.

## Customer routes

| Route | What |
|---|---|
| `/zh` · `/en` | Homepage — marketing hero + collection grid |
| `/zh/shop` · `/en/shop` | Catalogue + filter, sold-out overlay |
| `/zh/jacket/[slug]` · `/en/jacket/[slug]` | Product detail (slugs: `standing-collar`, `m-65`, `bomber`). Sold-out fabrics greyed in picker |
| `/zh/fabrics` · `/en/fabrics` | 8-cloth library with stock badge per card |
| `/zh/configure` · `/en/configure` | 5-step configurator. Sold-out fabrics disabled in step 2 |
| `/zh/cart` · `/en/cart` | Cart |
| `/zh/checkout` · `/en/checkout` | Address + shipping form (no Stripe — see "Not here" below) |
| `/zh/measure` · `/en/measure` | 7-point measuring guide |
| `/zh/account` · `/en/account` | 4-tab account dashboard (mock data) |
| `/zh/about`, `/process`, `/alterations`, `/faq`, `/shipping`, `/contact`, `/terms` | Editorial |

## Atelier admin

| Route | What |
|---|---|
| `/admin/inventory` | List, add, edit, delete inventory items. No auth — local only |

### How it connects to the customer site

Each inventory item can optionally be **linked to a catalog fabric** (one of the 8 in `lib/catalog.ts`). When linked, its `quantity` becomes "metres available" on the customer side:

- `/fabrics` shows a stock count badge per card, with sold-out fabrics greyed out and the swatch button disabled
- `/shop` and `/jacket/[slug]` show a "Sold out" overlay on cards bound to a sold-out fabric, and disable the "Reserve" button
- `/configure` step 2 disables sold-out cloths

Items without a linked fabric remain visible in the admin but don't appear on the customer site — useful for non-fabric inventory (buttons, lining stock, paulownia boxes, etc).

### First-run

The admin has a **Seed catalog** button that creates one inventory record per catalog fabric at 12 m each. Click it once after the first deploy. The action is idempotent — fabrics that already have stock are skipped.

### API endpoints

- `GET /api/inventory` — list items
- `POST /api/inventory` — create (multipart form-data with optional photo, or JSON)
- `GET /api/inventory/[id]` · `PUT /api/inventory/[id]` · `DELETE /api/inventory/[id]`
- `POST /api/inventory/seed-catalog` — one-shot seed (idempotent)
- `GET /api/stock` — returns `{ stock: { fabricId: metres } }`
- `POST /api/orders` — atomically deducts cloth for an order. Returns 201 `{ ok, orderId, deducted }` or 409 `{ ok: false, error }` if any fabric is short. Tune `METRES_PER_JACKET` in `lib/inventory.ts` (default 3).
- `GET /api/uploads/[name]` — serves uploaded photos (decoded from KV at request time, with a long immutable cache so the CDN handles repeat hits)

### Where data lives

Storage is **Vercel KV** (Upstash Redis), via `lib/inventory.ts`:

- `jinko:inventory` — Redis hash, field = item id → item JSON
- `jinko:upload:<timestamp-hash>.<ext>` — uploaded photos, base64 (`{ type, data }`)

Configure with `KV_REST_API_URL` + `KV_REST_API_TOKEN` (see **Deploying on Vercel** below). With no store connected the app still builds and the public site works — inventory reads return empty and writes are blocked with a clear error.

## What's deliberately NOT here

### No card capture (yet)

`/checkout` collects address + contact, **deducts cloth from inventory atomically**, and returns an order id — but does not charge a card. The atelier emails the customer to complete the 30 % deposit manually. When Stripe is wired:
- `lib/cart.ts` already has `depositTotal()` for the deposit amount
- `app/api/orders/route.ts` — wire `PaymentIntent.create({ capture_method: 'manual' })` before the `deductForOrder()` call, and move the deduction into the Stripe success webhook so abandoned carts don't burn stock
- `app/[lang]/checkout/CheckoutForm.tsx` — replace the stub payment notice with a Stripe Payment Element

### Order flow as it stands today

1. Customer fills /checkout, clicks **Reserve cloth · deposit HK$ X**
2. `POST /api/orders` runs `deductForOrder()` — atomically subtracts `METRES_PER_JACKET` (3 m) per jacket from the linked fabric's inventory items, greedy from the largest bolt first. Pre-flight validation: if any fabric is short, the whole order is rejected (409) and **no writes happen** — inventory stays consistent.
3. Cart clears, customer sees an order reference (`JG-26-XXXX`)
4. Tomorrow, replace step 2 with a Stripe capture, and move the deduction into the success webhook.

### Out of scope by user decision

- **No lawyer pass.** `/terms` ships with the design's placeholder copy. User accepts the regulatory risk (APPI / Hong Kong PDPO / GDPR-EU).
- **No trademark registration** in JP / TW / HK / Madrid Protocol.

## Caveats for production

1. **No auth on /admin.** Anyone with the URL can edit. Wire passwordless auth before deploying past localhost.
2. **Photos in KV.** Stored as base64 in Redis, capped at 4 MB each. Fine for swatches; if you need large originals or lots of images, move `savePhoto` + `/api/uploads/[name]` to Vercel Blob and store the Blob URL on the item.
3. **No history / audit log.** Edits overwrite; deletes are permanent.
4. **No concurrency control on stock.** `deductForOrder` is a read-modify-write, not a Redis transaction — two simultaneous checkouts on the last metre could both succeed. For real reservation guarantees move to a `WATCH`/`MULTI` optimistic lock or a Lua script.

## Stack notes

- **Server components by default.** Anything reading cart state or needing client interaction opts in with `'use client'`.
- **No CSS-in-JS.** Plain CSS imported per-route from `styles/`. Original page-specific CSS lives in `styles/pages/<page>.css`.
- **Bilingual data in one record set.** `{ zh, en }` shape preserved exactly. A `t(field, lang)` helper picks the right side.
- **Asset paths.** Customer-side imagery lives in `public/assets/` (copied from `../assets/`). Reference as `/assets/<filename>`.
- **Pages reading stock are `dynamic = 'force-dynamic'`** — they re-read KV on every request so the admin and customer site stay in sync.
