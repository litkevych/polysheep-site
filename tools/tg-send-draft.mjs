// Sends one content draft to Olha's private chat with approval buttons.
// Usage: node tools/tg-send-draft.mjs content/telegram/drafts/2026-12-08-ai-tip.md
// Env: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID
//
// Draft file format (written by the daily agent):
//   ---
//   rubric: Полезное про AI
//   media: content/telegram/media/2026-12-08.jpg   # optional: .jpg/.png -> photo, .mp4 -> video
//   ---
//   Post text in Telegram-flavoured markdown: **bold**, __italic__, [text](https://link), blank lines.
import { readFile } from 'node:fs/promises';
import { basename, extname } from 'node:path';

const [file] = process.argv.slice(2);
const token = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_CHAT_ID;
if (!file || !token || !chat) { console.error('usage: TELEGRAM_BOT_TOKEN=… TELEGRAM_CHAT_ID=… node tools/tg-send-draft.mjs <draft.md>'); process.exit(1); }

const raw = await readFile(file, 'utf8');
const fm = {}; let body = raw;
const mm = raw.match(/^---\n([\s\S]*?)\n---\n?/);
if (mm) { body = raw.slice(mm[0].length); mm[1].split('\n').forEach(l => { const i = l.indexOf(':'); if (i > 0) fm[l.slice(0, i).trim()] = l.slice(i + 1).replace(/#.*$/, '').trim(); }); }

const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const html = esc(body.trim())
  .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
  .replace(/__(.+?)__/g, '<i>$1</i>')
  .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2">$1</a>');
const plainLen = body.trim().replace(/\*\*|__/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').length;

const api = async (method, form) => {
  const r = await fetch(`https://api.telegram.org/bot${token}/${method}`, { method: 'POST', body: form }).then(x => x.json());
  if (!r.ok) throw new Error(`${method}: ${r.description}`);
  return r.result;
};
const keyboard = JSON.stringify({ inline_keyboard: [
  [{ text: '✅ Опубликовать', callback_data: 'pub' }],
  [{ text: '✏️ Изменить текст', callback_data: 'edit' }, { text: '⏭ Пропустить', callback_data: 'skip' }],
] });

const media = fm.media && fm.media !== '-' ? fm.media : '';
// kind: idea -> information only (video idea / script for approval in Claude Code), no publish buttons
if (fm.kind === 'idea') {
  const f = new FormData(); f.append('chat_id', chat); f.append('parse_mode', 'HTML'); f.append('disable_web_page_preview', 'true');
  f.append('text', `🎬 <b>Идея видео</b> · ${esc(basename(file, '.md'))}\n\n${html}\n\n<i>Одобрить: открой Claude Code в polysheep-site и напиши «добро ${esc(basename(file, '.md'))}»</i>`.slice(0, 4096));
  await api('sendMessage', f); console.log('sent idea', file); process.exit(0);
}
const limit = media ? 1024 : 4096;

// a short header so Olha knows what this is; the header itself is never copied to the channel
const head = new FormData();
head.append('chat_id', chat);
head.append('text', `🐑 Черновик · ${fm.rubric || 'пост'} · ${basename(file, '.md')}${plainLen > limit ? `\n⚠️ Текст ${plainLen} символов — больше лимита ${limit}, сократи через «Изменить текст».` : ''}`);
await api('sendMessage', head);

const f = new FormData();
f.append('chat_id', chat);
f.append('parse_mode', 'HTML');
f.append('reply_markup', keyboard);
if (media) {
  const isVideo = ['.mp4', '.mov', '.webm'].includes(extname(media).toLowerCase());
  const buf = await readFile(media);
  f.append(isVideo ? 'video' : 'photo', new Blob([buf]), basename(media));
  if (isVideo) f.append('supports_streaming', 'true');
  f.append('caption', plainLen > limit ? esc(body.trim().slice(0, 1000)) + '…' : html);
  await api(isVideo ? 'sendVideo' : 'sendPhoto', f);
} else {
  f.append('text', html);
  f.append('disable_web_page_preview', 'true');
  await api('sendMessage', f);
}
console.log('sent', file);
