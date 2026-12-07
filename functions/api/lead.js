// Cloudflare Pages Function: POST /api/lead
// Contact form -> Telegram message to Olha, with layered bot protection:
//  1. honeypot field "website" must stay empty
//  2. the form must be open at least 3 s (humans type, bots post instantly)
//  3. Cloudflare Turnstile token (invisible captcha), when TURNSTILE_SECRET is set
//  4. rate limit: 3 messages per IP per 10 minutes (KV namespace LEADS_KV, optional)
//  5. strict size limits, same-origin check, link-spam filter
//
// Secrets / bindings (Cloudflare dashboard -> Pages -> Settings -> Variables and Secrets):
//   TELEGRAM_BOT_TOKEN  token from @BotFather
//   TELEGRAM_CHAT_ID    your chat id (see README)
//   TURNSTILE_SECRET    secret key of the Turnstile widget (optional but recommended)
//   ALLOWED_ORIGINS     comma list, e.g. "https://polysheep.studio,https://polysheep-site.pages.dev"
//   LEADS_KV            KV namespace binding for rate limiting (optional)

const json = (status, body) => new Response(JSON.stringify(body), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const clean = (s, max) => String(s ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);

export async function onRequestPost({ request, env }) {
  // same-origin only
  const origin = request.headers.get('origin') || '';
  const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  if (allowed.length && !allowed.includes(origin)) return json(403, { ok: false });

  if (Number(request.headers.get('content-length') || 0) > 8000) return json(413, { ok: false });
  let d; try { d = await request.json(); } catch { return json(400, { ok: false }); }

  // bots: pretend success so they don't retry
  if (d.website) return json(200, { ok: true });
  if (!(Number(d.elapsed) >= 3000)) return json(200, { ok: true });

  const name = clean(d.name, 80), contact = clean(d.contact, 120), message = clean(d.message, 2000);
  if (!name || !contact || !message) return json(422, { ok: false, error: 'fields' });
  if ((message.match(/https?:\/\//g) || []).length > 3) return json(200, { ok: true }); // link spam

  const ip = request.headers.get('cf-connecting-ip') || '';

  if (env.TURNSTILE_SECRET) {
    const fd = new FormData(); fd.append('secret', env.TURNSTILE_SECRET); fd.append('response', clean(d.token, 2048)); if (ip) fd.append('remoteip', ip);
    const v = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: fd }).then(r => r.json()).catch(() => ({}));
    if (!v.success) return json(403, { ok: false, error: 'captcha' });
  }

  if (env.LEADS_KV && ip) {
    const key = 'rl:' + ip, n = Number(await env.LEADS_KV.get(key)) || 0;
    if (n >= 3) return json(429, { ok: false, error: 'rate' });
    await env.LEADS_KV.put(key, String(n + 1), { expirationTtl: 600 });
  }

  const country = request.cf?.country || '';
  const text = [
    '🐑 <b>New request from polysheep.studio</b>',
    '',
    `<b>Name:</b> ${esc(name)}`,
    `<b>Contact:</b> ${esc(contact)}`,
    `<b>Language:</b> ${esc(clean(d.lang, 8))}${country ? ' · ' + esc(country) : ''}`,
    '',
    esc(message),
  ].join('\n');

  const tg = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text, parse_mode: 'HTML', disable_web_page_preview: true }),
  }).catch(() => null);

  if (!tg || !tg.ok) return json(502, { ok: false });
  return json(200, { ok: true });
}

export const onRequest = () => json(405, { ok: false });
