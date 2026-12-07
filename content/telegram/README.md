# Telegram channel pipeline (@polysheep_studio)

1. The daily agent writes `drafts/YYYY-MM-DD-<slug>.md` (+ optional `media/…jpg|mp4`) and pushes.
2. `.github/workflows/telegram-draft.yml` sends the draft to Olha's DM with buttons
   (secret `TELEGRAM_BOT_TOKEN`, variable `TELEGRAM_CHAT_ID`).
3. `functions/api/tg-webhook.js`: ✅ copies the draft into the channel, ✏️ swaps its text from Olha's reply,
   ⏭ skips. Nothing is posted without her button press.

Draft format: front matter `rubric`, optional `media`; body uses **bold**, __italic__, [text](url).
Limits: 1024 chars with a photo/video, 4096 without.
