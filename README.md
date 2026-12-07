# Polysheep — polysheep.studio

Сайт веб-студии Polysheep: 3D-мир на Three.js, войлочная овечка из Blender, мультиязычность (EN / UA / RU), форма заявки с уведомлением в Telegram.

## Структура

```
src/            исходники: page.html (разметка, стили, тексты), scene_*.js, sheep_part.js (3D-сцена)
assets/         sheep.glb (модель овечки, meshopt), фото, логотипы
functions/api/  lead.js — серверная функция формы (Cloudflare Pages Functions)
static/         robots.txt, sitemap.xml, _headers
tools/build.py  сборка: public/ для деплоя или dist/index.html одним файлом
tools/blender/  скрипт модели овечки (bpy 5.x)
.claude/        агенты и скиллы студии, правила — в CLAUDE.md
```

## Сборка

```bash
python3 tools/build.py            # -> public/ (для хостинга)
python3 tools/build.py --single   # -> dist/index.html (один файл для превью)
cd public && python3 -m http.server 8000
```

Зависимостей нет: Three.js 0.160 подключается через importmap с jsDelivr.

## Деплой на Cloudflare Pages (бесплатно)

1. Cloudflare → Workers & Pages → Create → Pages → Connect to Git → выбрать этот репозиторий.
2. Build command: `python3 tools/build.py`, Build output directory: `public`.
3. Custom domains → `polysheep.studio`.

## Форма → Telegram

1. В Telegram откройте @BotFather → `/newbot` → получите **токен**.
2. Напишите своему боту любое сообщение, затем откройте
   `https://api.telegram.org/bot<ТОКЕН>/getUpdates` — в ответе `"chat":{"id": ...}` это ваш **chat id**.
3. Cloudflare → Pages → проект → Settings → Variables and Secrets:
   - `TELEGRAM_BOT_TOKEN` — токен (тип Secret)
   - `TELEGRAM_CHAT_ID` — chat id
   - `ALLOWED_ORIGINS` — `https://polysheep.studio,https://<проект>.pages.dev`

## Защита от ботов

Работает в несколько слоёв:

- **Скрытое поле-ловушка.** Человек его не видит, а бот заполняет; такие заявки тихо отбрасываются.
- **Проверка времени.** Если форму отправили быстрее чем через 3 секунды после открытия страницы, это бот.
- **Проверка источника.** Принимаются только запросы с вашего домена, есть лимиты длины и фильтр спама из ссылок.
- **Cloudflare Turnstile** (невидимая капча, рекомендуется). Cloudflare → Turnstile → Add widget для вашего домена. Ключ **Secret** положите в переменную `TURNSTILE_SECRET`, а ключ **Site key** — в `src/page.html` в `FORM.turnstileKey`.
- **Лимит частоты**: 3 заявки с одного IP за 10 минут. Создайте KV namespace и привяжите его к проекту под именем `LEADS_KV` (Settings → Bindings).

## Правила

Телефон и дату рождения нигде не публикуем. Публичную почту GitHub не меняем. Подробности — в `CLAUDE.md`.
