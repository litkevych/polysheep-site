# Daily Telegram draft — instructions for the agent

Channel: @polysheep_studio (Russian). Owner: Olha Litkevych. Read /CLAUDE.md first — its hard rules win.
Every run writes ONE text draft and pushes. Olha approves in Telegram; you never publish.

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
Formatting: **bold**, __italic__, [text](https://url). Text posts carry no media.
If a draft for today already exists, do nothing.

## Ship
`git add` the draft, commit "content: <rubric> draft for <date>", push to main.
The GitHub Actions send the post to Olha. Nothing is published
until she presses «Опубликовать». Then stop.
