# Cutover: moving jinkocloths.jp from the shared `web` project to `jinko-web`

This repo is the JINKO storefront split out of `Isaakfernand/web` (which also
holds the isekai game). Nothing here is live until the steps below are done.
Rollback at any point: move the domain back to the old Vercel project.

## Order matters

1. **Push this repo** to `Isaakfernand/jinko-web`.
2. **Create a new Vercel project** from it. Set environment variables
   (see `.env.example`):
   - `NEXT_PUBLIC_SITE_ORIGIN` = the storefront origin, e.g.
     `https://www.jinkocloths.jp` (must match the host visitors land on).
     In the shared project this value appears to point at the game domain,
     which is why storefront pages carried a game canonical URL.
   - `JINKO_STRIPE_SECRET_KEY`, `NEXT_PUBLIC_JINKO_STRIPE_PUBLISHABLE_KEY`,
     `JINKO_STRIPE_WEBHOOK_SECRET`
   - `ADMIN_USER`, `ADMIN_PASSWORD`
   - `RESEND_API_KEY`, `ORDER_EMAIL_FROM`, `ORDER_EMAIL_TO`
3. **Storage.** Connect the *same* KV store the old project uses, so existing
   orders, fabrics, inventory, galleries and uploaded photos carry over.
   (A separate store plus a key migration can come later, with Postgres.)
4. **Verify on the Vercel preview URL**: `/en`, `/zh`, a jacket page, cart,
   checkout in Stripe test mode, `/admin`.
5. **Game webhook first.** The game's Stripe account currently delivers to
   `jinkocloths.jp/api/stripe/webhook`. Before moving the domain, add a
   webhook endpoint in the *game's* Stripe account at
   `https://isekaiwkmm.com/api/stripe/webhook`, put its new signing secret in
   the old project, confirm a test delivery returns 200, then disable the
   old endpoint. Skipping this means paid game purchases stop being credited.
6. **Move the domain.** In Vercel, remove `jinkocloths.jp` and
   `www.jinkocloths.jp` from the old project and add them to the new one.
   The JINKO Stripe webhook URL does not change.
7. **Check live**: canonical and `og:url` on `/en` show the storefront
   domain; a test-mode deposit creates an order in `/admin/orders`;
   `jinkocloths.jp/isekai_ja/...` redirects to `isekaiwkmm.com`.
8. **Afterwards**, in `web`: remove the storefront routes, the host
   conditions in `next.config.mjs`, and the shop branch of the webhook.

## What was removed in the split

`app/api/isekai`, `app/admin/isekai`, `lib/route`, `lib/chars`,
`lib/game-*.ts`, `lib/funnel.ts`, `lib/event-matrix.ts`, `public/isekai_ja`,
`articles`, `content`, `test`, `vercel.json` (game cron), the game branches
of the Stripe webhook, and the host-based rewrites in `next.config.mjs`.
