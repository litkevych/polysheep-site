// Cloudflare Pages Function: POST /api/tg-webhook
// Telegram webhook for @polysheep_studio_bot — the approval step of the content pipeline.
//
// A draft (photo / video / text) arrives in Olha's private chat with three buttons
// (sent by .github/workflows/telegram-draft.yml):
//   ✅ Опубликовать   -> the draft message is copied into the channel (no buttons), draft marked done
//   ✏️ Изменить текст -> Olha replies to the draft with new text; the bot swaps the caption/text
//   ⏭ Пропустить      -> draft marked skipped, nothing is posted
// Nothing reaches the channel without Olha pressing the button (CLAUDE.md rule).
//
// Env (Cloudflare Pages -> Settings -> Variables and Secrets):
//   TELEGRAM_BOT_TOKEN  secret
//   TELEGRAM_CHAT_ID    Olha's private chat id — the only user whose buttons count
//   TELEGRAM_CHANNEL    optional, default "@polysheep_studio"
// The webhook secret is derived from the bot token (see tg-webhook-setup.js), so no extra secret is needed.

import { webhookSecret } from '../../lib/tg-secret.js';

const ok = () => new Response('ok');

export async function onRequestPost({ request, env }) {
  const token = env.TELEGRAM_BOT_TOKEN, owner = String(env.TELEGRAM_CHAT_ID || '');
  if (!token || !owner) return new Response('not configured', { status: 503 });
  if (request.headers.get('x-telegram-bot-api-secret-token') !== await webhookSecret(token)) return new Response('forbidden', { status: 403 });

  const tg = (method, body) => fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
  }).then(r => r.json()).catch(() => ({ ok: false }));
  const channel = env.TELEGRAM_CHANNEL || '@polysheep_studio';

  let u; try { u = await request.json(); } catch { return ok(); }

  // ---- buttons ----
  const cb = u.callback_query;
  if (cb) {
    const answer = text => tg('answerCallbackQuery', { callback_query_id: cb.id, text });
    if (String(cb.from?.id) !== owner || !cb.message) { await answer('Только для владельца канала'); return ok(); }
    const chat_id = cb.message.chat.id, message_id = cb.message.message_id;
    const mark = label => tg('editMessageReplyMarkup', { chat_id, message_id, reply_markup: { inline_keyboard: [[{ text: label, callback_data: 'noop' }]] } });

    if (cb.data === 'pub') {
      const r = await tg('copyMessage', { chat_id: channel, from_chat_id: chat_id, message_id });
      if (!r.ok) { await answer('Не получилось: ' + (r.description || 'ошибка Telegram')); return ok(); }
      await mark('✅ Опубликовано');
      await answer('Опубликовано в канале');
    } else if (cb.data === 'skip') {
      await mark('⏭ Пропущено');
      await answer('Пропущено');
    } else if (cb.data === 'edit') {
      await tg('sendMessage', { chat_id, reply_to_message_id: message_id,
        text: 'Ответь на черновик (Reply) исправленным текстом целиком — я заменю текст, и потом жми «Опубликовать».' });
      await answer('Жду новый текст');
    } else {
      await answer('');
    }
    return ok();
  }

  // ---- new text for a draft: Olha replies to the draft message ----
  const m = u.message;
  if (m && String(m.chat?.id) === owner && m.reply_to_message && m.text) {
    const d = m.reply_to_message;
    const isDraft = (d.reply_markup?.inline_keyboard || []).flat().some(b => b.callback_data === 'pub');
    if (!isDraft) return ok();
    const media = d.photo || d.video || d.animation || d.document;
    if (media && m.text.length > 1024) {
      await tg('sendMessage', { chat_id: m.chat.id, reply_to_message_id: m.message_id, text: `Под фото/видео помещается до 1024 символов, а тут ${m.text.length}. Сократи, пожалуйста.` });
      return ok();
    }
    const r = media
      ? await tg('editMessageCaption', { chat_id: m.chat.id, message_id: d.message_id, caption: m.text, caption_entities: m.entities || [], reply_markup: d.reply_markup })
      : await tg('editMessageText', { chat_id: m.chat.id, message_id: d.message_id, text: m.text, entities: m.entities || [], reply_markup: d.reply_markup, disable_web_page_preview: true });
    await tg('sendMessage', { chat_id: m.chat.id, reply_to_message_id: d.message_id,
      text: r.ok ? 'Текст обновлён ✅ Проверь и жми «Опубликовать».' : 'Не получилось обновить: ' + (r.description || 'ошибка Telegram') });
  }
  return ok();
}

export const onRequest = () => new Response('method not allowed', { status: 405 });
