// One-time helper: GET /api/tg-setup
// Finds the chat id of the site owner's private chat with the bot, so the token never
// has to travel through a browser URL. Works only while TELEGRAM_CHAT_ID is not set yet,
// and only reports a chat whose username matches OWNER_USERNAME (default: olha_litkevych).

const json = (status, body) => new Response(JSON.stringify(body), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export async function onRequestGet({ env }) {
  if (env.TELEGRAM_CHAT_ID) return json(410, { ok: false, error: 'already configured' });
  if (!env.TELEGRAM_BOT_TOKEN) return json(412, { ok: false, error: 'TELEGRAM_BOT_TOKEN is not set' });
  const owner = (env.OWNER_USERNAME || 'olha_litkevych').toLowerCase();
  const r = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/getUpdates`).then(x => x.json()).catch(() => null);
  if (!r || !r.ok) return json(502, { ok: false, error: 'telegram' });
  const hit = r.result.map(u => u.message?.chat).filter(c => c && c.type === 'private' && (c.username || '').toLowerCase() === owner).pop();
  if (!hit) return json(404, { ok: false, error: 'write any message to the bot from @' + owner + ' first' });
  return json(200, { ok: true, chat_id: hit.id });
}
