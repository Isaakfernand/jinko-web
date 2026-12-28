/* =============================================================
   JINKO · Transactional email (server-side only)

   Sends order emails via Resend's REST API (no SDK dependency).

   Gated: if RESEND_API_KEY / ORDER_EMAIL_FROM are not set, sending is
   skipped silently so checkout still works in dev / before email is
   configured. Never throws into the order request.

   Env:
     RESEND_API_KEY    — Resend API key
     ORDER_EMAIL_FROM  — verified sender, e.g. "JINKO <orders@jinkocloths.jp>"
     ORDER_EMAIL_TO    — atelier inbox for the internal copy (defaults
                         to the customer address if unset)
   ============================================================= */

import { fmt, fabById, silById } from './catalog';
import { LININGS, fitChanges } from './terms';
import type { Order } from './orders';

type Lang = 'zh' | 'en';

function emailReady(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.ORDER_EMAIL_FROM);
}

function esc(s: string): string {
  return s.replace(/[&<>"]/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string)
  );
}

function itemRows(order: Order, lang: Lang): string {
  return order.items
    .map((it) => {
      const sil = silById(it.silhouette);
      const fab = fabById(it.fabric);
      const name = sil ? sil.name[lang] : it.silhouette;
      const cloth = it.fabricName?.[lang] || (fab ? fab.name[lang] : it.fabric);
      const lin = LININGS.find((l) => l.id === it.lining);
      const extra = [lin ? `${lang === 'en' ? 'lining' : '內裡'}: ${lin.name[lang]}` : '', ...fitChanges(it.size, it.fit, lang)].filter(Boolean).join(', ');
      const size = it.size ? ` · ${lang === 'en' ? 'size' : '尺寸'} ${it.size}` : '';
      return `<tr><td style="padding:4px 0">${esc(name)} · ${esc(cloth)}${size}${extra ? `<br><span style="color:#666;font-size:13px">${esc(extra)}</span>` : ''}</td><td style="padding:4px 0;text-align:right">${fmt(it.price, order.currency)}</td></tr>`;
    })
    .join('');
}

function totalsRows(order: Order, lang: Lang): string {
  const r = (k: string, v: string, big = false) =>
    `<tr><td style="padding:2px 0${big ? ';font-weight:600' : ''}">${k}</td><td style="padding:2px 0;text-align:right${big ? ';font-weight:600' : ''}">${v}</td></tr>`;
  const L = lang === 'en'
    ? { sub: 'Subtotal', tax: 'Tax', total: 'Total', dep: 'Deposit (30%)', bal: 'Balance before shipping' }
    : { sub: '小計', tax: '稅金', total: '合計', dep: '訂金（30%）', bal: '餘款（寄出前）' };
  return [
    r(L.sub, fmt(order.subtotal, order.currency)),
    ...(order.tax ? [r(L.tax, fmt(order.tax, order.currency))] : []),
    r(L.total, fmt(order.total, order.currency), true),
    r(L.dep, fmt(order.deposit, order.currency)),
    r(L.bal, fmt(order.total - order.deposit, order.currency)),
  ].join('');
}

function customerHtml(order: Order, lang: Lang): string {
  const paid = order.status === 'deposit_paid';
  const t = lang === 'en'
    ? {
        h: `Order ${order.id} received`,
        intro: paid ? `Thank you, ${esc(order.contact.name)}. Your deposit has arrived and your cloth is reserved. We will email you when the jacket is finished, with a link to pay the balance.` : `Thank you, ${esc(order.contact.name)}. Your cloth is reserved at the atelier. We will email you to arrange the 30% deposit — your jacket enters production once that is settled.`,
        items: 'Your order',
        note: paid ? '' : 'No card has been charged yet.',
      }
    : {
        h: `已收到訂單 ${order.id}`,
        intro: paid ? `${esc(order.contact.name)} 您好，已收到您的訂金，布料已為您預留。外套完成後，我們會來信附上餘款付款連結。` : `${esc(order.contact.name)} 您好，您的布料已於工房預留。我們將以電郵與您確認 30% 訂金 — 訂金結清後即進入裁製。`,
        items: '您的訂單',
        note: paid ? '' : '目前尚未進行任何刷卡扣款。',
      };
  return `<div style="font-family:system-ui,sans-serif;max-width:560px;color:#1a1a1a">
    <h2 style="font-weight:600">${t.h}</h2>
    <p>${t.intro}</p>
    <h3 style="font-weight:600;font-size:14px">${t.items}</h3>
    <table style="width:100%;border-collapse:collapse;font-size:14px">${itemRows(order, lang)}
      <tr><td colspan="2"><hr style="border:none;border-top:1px solid #ddd;margin:8px 0"></td></tr>
      ${totalsRows(order, lang)}
    </table>
    <p style="color:#666;font-size:13px">${t.note}</p>
  </div>`;
}

function atelierHtml(order: Order): string {
  const s = order.shipping;
  const addr = [s.recipient, s.address1, s.address2, s.city, s.postal, s.region]
    .filter(Boolean)
    .map((x) => esc(String(x)))
    .join('<br>');
  return `<div style="font-family:system-ui,sans-serif;max-width:600px;color:#1a1a1a">
    <h2 style="font-weight:600">New order ${order.id}</h2>
    <p><strong>${esc(order.contact.name)}</strong> · ${esc(order.contact.email)} · ${esc(order.contact.phone)}</p>
    <h3 style="font-weight:600;font-size:14px">Items</h3>
    <table style="width:100%;border-collapse:collapse;font-size:14px">${itemRows(order, 'en')}
      <tr><td colspan="2"><hr style="border:none;border-top:1px solid #ddd;margin:8px 0"></td></tr>
      ${totalsRows(order, 'en')}
    </table>
    <h3 style="font-weight:600;font-size:14px">Ship to</h3>
    <p style="font-size:14px">${addr}</p>
    ${s.notes ? `<p style="font-size:13px;color:#666">Notes: ${esc(s.notes)}</p>` : ''}
  </div>`;
}

async function send(payload: { from: string; to: string[]; subject: string; html: string }): Promise<void> {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    // Surface for logs, but the caller swallows it — email must not break checkout.
    throw new Error(`Resend ${res.status}: ${await res.text()}`);
  }
}

/** Sends the customer confirmation + the atelier notification. Never throws. */
export async function sendOrderEmails(order: Order, lang: Lang): Promise<void> {
  if (!emailReady()) return;
  const from = process.env.ORDER_EMAIL_FROM as string;
  const atelierTo = process.env.ORDER_EMAIL_TO || order.contact.email;
  try {
    await Promise.all([
      order.contact.email
        ? send({
            from,
            to: [order.contact.email],
            subject: lang === 'en' ? `JINKO · order ${order.id}` : `JINKO · 訂單 ${order.id}`,
            html: customerHtml(order, lang),
          })
        : Promise.resolve(),
      send({
        from,
        to: [atelierTo],
        subject: `New order ${order.id} · ${order.contact.name}`,
        html: atelierHtml(order),
      }),
    ]);
  } catch (err) {
    console.error('[email] order email failed:', err);
  }
}
