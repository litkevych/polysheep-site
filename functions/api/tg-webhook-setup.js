// One-time helper: GET /api/tg-webhook-setup
// Points the bot's webhook at https://<this host>/api/tg-webhook with a secret derived from the token.
// Safe to call again: it always registers the same URL. Reports only ok/error, never the token or secret.
import { webhookSecret } from '../../lib/tg-secret.js';

const json = (status, body) => new Response(JSON.stringify(body), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export async function onRequestGet({ request, env }) {
  if (!env.TELEGRAM_BOT_TOKEN) return json(412, { ok: false, error: 'TELEGRAM_BOT_TOKEN is not set' });
  const host = new URL(request.url).host;
  if (!/^(www\.)?polysheep\.studio$/.test(host)) return json(400, { ok: false, error: 'call it on polysheep.studio' });
  const r = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/setWebhook`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ url: 'https://polysheep.studio/api/tg-webhook', secret_token: await webhookSecret(env.TELEGRAM_BOT_TOKEN),
      allowed_updates: ['message', 'callback_query'], drop_pending_updates: true }),
  }).then(x => x.json()).catch(() => ({ ok: false }));
  return json(r.ok ? 200 : 502, { ok: !!r.ok, description: r.description || '' });
}
