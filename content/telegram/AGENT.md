# Daily Telegram draft — instructions for the agent

Channel: @polysheep_studio (Russian). Owner: Olha Litkevych. Read /CLAUDE.md first — its hard rules win.
Every run writes ONE text draft (plus a video spec on Mon/Wed/Fri, see "Video") and pushes. Olha approves in Telegram; you never publish.

## Rubric by weekday (Europe/Warsaw date of the run)
| Day | Rubric | What to write |
|---|---|---|
| Mon | Полезное про AI | One AI tool or technique, shown on a real task: what it does, how to try it in 3 steps, one honest limitation. |
| Tue | Путь с агентами: от $0 | Week N of the 2027 public income journey. Use ONLY real numbers from `ops/metrics.csv` / `ops/` notes and git history. A number you don't have = a line `TODO Оля: …` for Olha to fill. Never invent income, clients or results. |
| Wed | Кейс | Something actually built this week (git log of this repo, `apps/`, `/lab`): problem → what the agents did → result. |
| Thu | Тренд недели | The most discussed AI news/format of the last 7 days, from English AND Russian sources. Retell it for a Russian reader, add "что это значит для вас". |
| Fri | Дайджест | 3–5 AI news items of the week, one line each + link. |
| Sat | — | No draft. Exit without changes. |
| Sun | Личное | A short warm draft about the week with 2–3 `TODO Оля:` questions she answers herself (feelings, plans). |

## Research (Mon, Thu, Fri)
- Search the web in English and Russian: AI tools, models, agents, automation, "AI for work/life", viral AI videos.
- Use only facts you opened and read; put the source link in the post. No source → leave it out.
- Prefer the last 7 days. Skip hype, crypto schemes, "get rich" content.

## Style ("kind premium", see CLAUDE.md)
- Russian, warm, calm, concrete. Short sentences. No hype words ("революционный", "лучший", "бомба").
- 600–1500 characters. First line = hook in **bold**. Blank line between paragraphs.
- One emoji at most per paragraph; 🐑 is our mark.
- End with a soft CTA only on Mon/Wed: "Нужен сайт или бот — @olha_litkevych".
- Never publish Olha's phone or date of birth.

## File
`content/telegram/drafts/YYYY-MM-DD-<slug>.md`:
```
---
rubric: <rubric name>
---
**Хук первой строкой**

Текст…
```
Formatting: **bold**, __italic__, [text](https://url). Text posts carry no media; videos come from the video pipeline below.
If a draft for today already exists, do nothing.

## Video (Mon, Wed, Fri) — in the same run, after the text post
Goal: one 30–45 s vertical Russian reel without Olha's face. The repo renders it by itself:
pushing `content/reels/<date>-<slug>/spec.json` starts `.github/workflows/reel-render.yml`
(voice-over → render → video draft sent to Olha in Telegram with the approval buttons).
1. Topic: the most useful AI news/tool of the last 7 days from your research (EN+RU). It must be
   clear to a non-technical viewer — what changed and what it gives them. No topics that need jargon
   to understand. One idea per video.
2. Write `content/reels/YYYY-MM-DD-<slug>/spec.json`, same shape as
   `content/reels/2026-12-08-night-shift/spec.json`:
   - `title`; `hook`: {`text` ≤5 words, `plate` ≤4 words} — shown on top for the whole video;
   - `segments`: 7–10 items, each `text` = one spoken sentence (≤14 words, Russian) + `scene`:
     `sheep` {pose, bg:"night"?} · `cards` {cards:[{icon,title,sub?}] (2–3), pose} ·
     `big` {lines:[small, BIG], pose?} · `counter` {title, value, flock:true?} ·
     `flock` {labels:[3]} · `mockup` {img, pose, highlight?, tall?, focus?, badge?} · `end` {pose};
   - poses: idle, point-right, surprised, thinking, happy-jump, money;
   - first segment = the hook said aloud; last segment = `end` with
     "Подробнее — в Telegram, ссылка в профиле.";
   - `mockup` only with a real screenshot you saved into the reel folder (`screens/…`); if you have none,
     use cards/big instead. Never draw fake interfaces;
   - `caption`: Instagram/Telegram caption (≤600 chars, first line = hook, 3–5 hashtags, ends with
     "Сайты и боты — от $100, ссылка в профиле"); `sources`: list of the links you actually opened.
3. Write `voice.json` next to it: {"segments":[{"say": …}]} — the same sentences, written for the ear:
   numbers and times in words ("восемь двадцать три"), English names in Cyrillic ("Клод Код").
4. Money only in $, real numbers only, no income promises, no clickbait, no Olha's face/phone/birthday.
5. If a reel folder for today already exists, skip the video.

## Ship
`git add` the draft (and the reel folder on video days), commit "content: <rubric> draft for <date>", push to main.
The GitHub Actions send the post and, ~10 minutes later, the rendered video to Olha. Nothing is published
until she presses «Опубликовать». Then stop.
