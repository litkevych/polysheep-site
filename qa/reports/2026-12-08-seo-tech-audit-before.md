# Технический SEO и аудит производительности polysheep.studio: базовая линия («до»)

Дата: 2026-12-08 · Объект: снимок сборки `/private/tmp/claude-501/s/703911240994/scratchpad/before/` + прод https://polysheep.studio/ (/, /uk/, /ru/), только GET-запросы.
Исходники **не менялись**. Артефакты (скриншоты, отчёты Lighthouse): `qa/reports/2026-12-08-seo-tech-audit-before/`.

> Важно: живой прод и снимок совпадают с HEAD (`9c24ac5`). В рабочем дереве сейчас есть **незакоммиченные** правки `src/page.html`, `tools/seo.py`, `tools/build.py` и новые `src/subpage.html`, `tools/pages.py`. Там уже есть ссылки `<a data-l href>` вместо кнопок, `<noscript>`-стиль и `<lastmod>` в sitemap. Этот аудит относится к тому, что **сейчас в проде**, а не к рабочему дереву.

**Вердикт: сначала исправить (fix first).** Индексация в целом работает: 200, canonical и hreflang корректны, ИИ-краулеры не блокируются. Но Lighthouse mobile Performance = 38–60 (порог ≥ 90), без JS весь контент закрыт прелоадером, а www-дубль отдаёт 200.

---

## Сводная таблица

| # | Проверка | Результат | Цифры / доказательство |
|---|---|---|---|
| 1 | Контент без JS (сырой HTML) | ⚠ ЧАСТИЧНО | Текст есть в HTML (EN ≈ 740 слов, UA 658, RU 657), но визуально всё закрыто `#pre` (z-index 50), а 18 из 25 блоков `.rv` имеют opacity 0 |
| 1 | H1–H6 | PASS (с замечанием) | Один H1 на страницу, 7 H2 и 3 H3, иерархия правильная. В H2 почти нет ключевых слов |
| 1 | Title / description | ⚠ | Title: EN 73, UA 65, RU 66 символов (больше ~60). Description: EN 185, UA 176, RU 175 (больше ~155–160). Дублей между языками нет |
| 2 | canonical | PASS | Self-canonical на всех трёх; www тоже указывает на apex |
| 2 | hreflang + x-default | PASS | en/uk/ru/x-default на всех трёх, взаимно, абсолютные URL |
| 2 | sitemap.xml | PASS (с замечанием) | Валидный XML, 3 URL с alternates. Нет `<lastmod>`, есть `changefreq` (Google его игнорирует) |
| 2 | robots.txt | ⚠ | Lighthouse SEO: «Unknown directive: Agentmap» → SEO 92 |
| 2 | Коды / редиректы | ⚠ | http→https 301 ✔; **www → 200 (дубль)** ✘; /uk→/uk/ 308 ✔; /index.html→/ 308 ✔; /nope 404 ✔; /404 → 200 (noindex) |
| 3 | OG / Twitter | ⚠ | Теги есть; og.jpg 1200×630, 94 KB ✔. Одна английская картинка на все 3 языка; нет `og:image:alt` и `twitter:image:alt` |
| 3 | JSON-LD | ⚠ | 3 блока парсятся (ProfessionalService, FAQPage, WebSite). Нет `address` у LocalBusiness-подтипа; FAQ rich results для этого сайта недоступны; один `@id` с разными `url` |
| 4 | Внутренние ссылки | ✘ | 22 `<a>` на странице, **0 ссылок между языками** (переключатель сделан из `<button>`); `#hash` при загрузке стирается скриптом |
| 5 | Изображения | ⚠ | 2 `<img>`, width/height заданы, webp + lazy ✔. **alt на английском на UA/RU**; аватар сплющен 41×44 на UA/RU |
| 5 | LCP-элемент | — | `h1.split` (текст), задержка рендера 83–88 % |
| 6 | Lighthouse mobile Performance | ✘ | EN 38 / 57 (два прогона), UA 51, RU 60; `?lite` = 81 |
| 6 | LCP / CLS / TBT | ✘ | LCP 3.0–4.2 s; CLS 0–0.217; TBT 1 650–14 520 ms |
| 6 | Accessibility / Best Practices / SEO | ✔ / ✔ / ⚠ | 100 / 96–100 / 92 |
| 7 | Mobile 390 px | ⚠ | Горизонтального скролла нет, шрифт текста ≥ 12 px. Кнопки EN/UA/RU **38×30 px** (меньше 44), логотип высотой 32 px |
| 8 | A11y для SEO | ⚠ | `lang` корректный, label оборачивают поля ✔. H1 разбит на `<i>` по буквам; форма без `action` |
| 9 | ИИ-краулеры | PASS | robots разрешает всех; curl с UA GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended, Googlebot, bingbot, YandexBot → 200, без challenge |
| 9 | llms.txt | PASS (с замечанием) | Хороший, по делу. Нет кейсов и даты обновления |
| — | Приватность (телефон / дата рождения / секреты) | PASS | grep по снимку ничего не нашёл |

---

## Приоритетный список проблем

### КРИТИЧНО

**C1. Без JS страница пустая: прелоадер навсегда, контент скрыт CSS-ом.**
- Доказательство: `<html lang="en" data-page="en" class="js">` в сыром HTML (класс `js` захардкожен, его не ставит скрипт). В CSS: `.js .rv{opacity:0;…}`, `#pre{position:fixed;inset:0;z-index:50;…background:var(--ink)}`. `<noscript>` в собранном HTML нет (`grep -c noscript index.html` → 0; в `src/page.html` он есть на строке 6, но в сборку/прод не попал).
- Playwright, `javaScriptEnabled:false`, 390 px: `{"preVisible":"visible","preOpacity":"1","preZ":"50","h1Opacity":"1","rvHidden":18,"rvTotal":25,"topEl":"pre"}`. Скриншот: `qa/reports/2026-12-08-seo-tech-audit-before/nojs-en-390.png` (только «0% — gathering the flock»).
- Почему важно: Googlebot выполняет JS, так что индексация не ломается. Но пользователи без JS, превью-боты и ИИ-ассистенты с «визуальным» рендером без JS видят пустой экран. Кроме того, это риск «скрытого контента». Если JS упал или CDN jsDelivr недоступен, прелоадер снимается только через 16 с (`setTimeout(…,16000)` в index.html).
- Исправление: (1) ставить класс `js` скриптом: `<html class="no-js">` + `document.documentElement.className='js'` в первом инлайн-скрипте; (2) прятать `#pre` по умолчанию и показывать только при `.js`: `.no-js #pre{display:none}`; (3) задеплоить `<noscript>`-стиль из рабочего дерева; (4) уменьшить таймаут-фоллбэк с 16 с до 4–5 с.

**C2. Lighthouse mobile Performance 38–60 (цель ≥ 90). TBT 1.6–14.5 s из-за 3D-сцены на мобильном.**
- Доказательство (Lighthouse 12.8.2, mobile, live):

| URL | Perf | FCP | LCP | TBT | CLS | SI | TTI | Вес |
|---|---|---|---|---|---|---|---|---|
| / (прогон 1) | 38 | 4.0 s | 4.2 s | 14 520 ms | 0 | 15.7 s | 19.5 s | 664 KiB |
| / (прогон 2) | 57 | 3.0 s | 3.1 s | 2 990 ms | 0 | 4.3 s | 7.8 s | 666 KiB |
| /uk/ | 51 | 2.9 s | 3.0 s | 1 650 ms | 0.217 | 3.4 s | 7.4 s | 796 KiB |
| /ru/ | 60 | 2.9 s | 3.0 s | 2 060 ms | 0 | 3.7 s | 7.7 s | 796 KiB |
| /?lite (без 3D) | 81 | 2.8 s | 3.0 s | 0 ms | 0.181 | 2.8 s | 3.0 s | 443 KiB |

- bootup-time: `scene.js` занимает 30.5 s скриптинга в прогоне 1 и 3.1 s в RU. Сцена подгружает 16 модулей с cdn.jsdelivr.net (244 KiB) и `sheep.glb` 176 KiB.
- UA-сниффинг в загрузчике (`/Chrome-Lighthouse|Googlebot|…|HeadlessChrome|PageSpeed/`) **больше не срабатывает**: UA Lighthouse 12 = `Mozilla/5.0 (Linux; Android 11; moto g power (2022)) … Chrome/136.0.0.0 Mobile Safari/537.36`, слова «Chrome-Lighthouse» в нём нет. Поэтому лаборатория меряет полную 3D-версию. Сам сниффинг по UA для лабораторных ботов — хрупкий приём и подгонка под метрику: CrUX всё равно соберёт данные реальных пользователей с 3D.
- Реальное время ожидания: Chrome фиксирует LCP на 380 ms (H1 рисуется **под** непрозрачным прелоадером), но прелоадер снимается только через **8.3 s** (холодный кэш) / 2.0 s (`?3d`, тёплый) / 1.0 s (`?lite`) на M1 Pro без троттлинга (Playwright, `lcp.mjs`). То есть метрика LCP занижает реальное ожидание. На слабом телефоне оно ещё больше.
- Исправление: (1) не держать контент за прелоадером. Показывать hero-текст сразу, а сцену проявлять позже, поверх `scene-still.jpg`; (2) на мобильных (`innerWidth<700` / `navigator.connection.saveData` / `deviceMemory<=4`) по умолчанию грузить lite-постер, а 3D запускать по idle или после первого взаимодействия; (3) убрать UA-список ботов и решать по возможностям устройства; (4) собрать three + addons в один минифицированный бандл на своём домене вместо 16 запросов к jsDelivr (unminified-javascript −63 KiB, плюс исчезает цепочка зависимостей); (5) `<link rel="modulepreload" three.module.js>` в `<head>` грузит 197 KiB даже в lite-режиме: в прогоне `?lite` jsDelivr = 197 KiB. Добавлять preload только когда 3D точно будет.

### ВЫСОКИЙ

**H1. www.polysheep.studio отдаёт 200 (дубль сайта), а не 301 на apex.**
- `curl https://www.polysheep.studio/` → `200 [text/html] 81377B`; `http://www.` → 301 на `https://www.` (не на apex). Canonical на www указывает на `https://polysheep.studio/`, поэтому склейка будет, но это лишний краулинг, размытые сигналы и риск, что в выдачу попадёт www-вариант.
- Исправление: Cloudflare → Rules → Redirect Rule (или Bulk Redirect): `https://www.polysheep.studio/*` → `https://polysheep.studio/${1}`, 301, с сохранением query. Заодно включить HSTS (`Strict-Transport-Security` сейчас **нет** в ответе).

**H2. Нет crawlable-ссылок между языковыми версиями.**
- Переключатель в проде: `<div class="lang" role="group"><button type="button" data-l="en" …>EN</button>…`. Все 22 `<a>` на странице: 14 якорей `#…`, Telegram, 3 внешних кейса. Ссылок `/uk/` и `/ru/` нет ни одной. Страницы связаны только через hreflang и sitemap: PageRank не перетекает, а краулеры без hreflang (ИИ-боты, часть поисковиков) UA/RU-версии не найдут.
- Кстати, `tools/seo.py:154` в HEAD ищет `<a data-l=…>`, а шаблон отдаёт `<button>`, так что регэксп ничего не делает.
- Исправление: `<a href="/uk/" hreflang="uk" lang="uk" data-l="uk">UA</a>` и `aria-current="page"` на текущем языке. Это уже есть в рабочем дереве, нужно задеплоить. Плюс дублировать ссылки на языки в футере.

**H3. Сайт из трёх URL с одной темой: мало посадочных страниц под коммерческие запросы.**
- sitemap = 3 URL. Все услуги (лендинг, сайт компании, магазин, Telegram-бот, веб-приложение, 3D) собраны на одной странице; H2 — слоганы («Welcome inside.», «Proof, not promises.», «Below market. Above expectations.»), без «landing page development», «Telegram bot» и т. п.
- Исправление: отдельные страницы услуг × 3 языка с уникальным текстом, без массовой генерации (см. CLAUDE.md). В рабочем дереве уже появились `tools/pages.py` и `src/subpage.html`. Вынести в H2 хотя бы одно описательное слово («Prices for landing pages and websites», «How I work with AI agents»).

### СРЕДНИЙ

**M1. Title и description длиннее, чем показывает Google.** Title EN 73 символа (`Polysheep — website & landing page development from $100 | Olha Litkevych`) → обрежется на «…| Olha». Description EN 185, UA 176, RU 175. Исправление: title ≤ 60 (`Website & landing page development from $100 · Polysheep`), description 140–155.

**M2. JSON-LD: ProfessionalService без `address`, конфликтующий `@id`, `mailto:` в email.**
- `ProfessionalService` — подтип `LocalBusiness`. Для локального rich result Google требует `address`, которого нет: Rich Results Test покажет ошибку «Missing field address» или просто не распознает тип. Указывать адрес, которого нет, нельзя: это было бы недостоверными данными.
- `"@id": "https://polysheep.studio/#studio"` один на трёх страницах, но с разными `url` (`/`, `/uk/`, `/ru/`) и разным `founder.name` (Olha Litkevych / Ольга Літкевич / Ольга Литкевич). Для графа сущностей это противоречие.
- `"email": "mailto:litkevych.olha@gmail.com"`: schema.org ждёт просто адрес. `founder.url` без слеша (`https://polysheep.studio`). `logo` в SVG: лучше PNG ≥ 112×112.
- FAQPage валиден и соответствует видимому FAQ (`<details>` в разметке), но с августа 2023 FAQ rich results показываются только авторитетным сайтам из госсектора и медицины. Это не ошибка, просто выигрыша в выдаче не будет.
- Исправление: `@type: "Organization"` (или `["Organization","ProfessionalService"]` без претензии на локальный rich result); один `url` = `https://polysheep.studio/` в `@id`-сущности на всех языках, а локальную страницу указывать через `WebPage` с `about: {"@id": "#studio"}`; `email` без `mailto:`; PNG-логотип.

**M3. Cloudflare Email Obfuscation портит email в сыром HTML.** В проде вместо адреса: `<a href="/cdn-cgi/l/email-protection" class="__cf_email__" …>[email&#160;protected]</a>` + `email-decode.min.js` (Lighthouse `uses-long-cache-ttl`). ИИ-краулеры и боты без JS видят `[email protected]` вместо контакта. Исправление: Cloudflare → Scrape Shield → Email Address Obfuscation = Off (email и так публичный по CLAUDE.md).

**M4. Скрипт стирает `#hash` и скроллит наверх при загрузке.** `if(location.hash)history.replaceState(null,'',location.pathname+location.search);window.scrollTo(0,0)`. Ссылки вида `/#pricing` (из Telegram, из Google «Jump to», из llms.txt) ведут в начало страницы. Исправление: если hash есть, скроллить к нему после снятия прелоадера.

**M5. Google Fonts: 4 семейства, 11 начертаний, блокирует рендер.** `family=Unbounded:wght@500;600&family=Manrope:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700&family=Caveat:wght@500;600`. render-blocking ≈ 815–849 ms; fonts.gstatic.com = 177 KiB (EN) / **306 KiB** (RU/UA, плюс кириллические сабсеты); Caveat — 73 + 75 KiB ради рукописного акцента. Исправление: self-host woff2 с subset (latin + cyrillic), `preload` только для Unbounded 600 и Manrope 400; Caveat убрать или заменить SVG; JetBrains Mono — системным моно; `size-adjust`/`ascent-override` у fallback против CLS.

**M6. CLS 0.18–0.22 в части прогонов.** Источник: `main > section#desk > div.copy > ::before` (скрим `.sc::before` с `inset:-16%…` меняет размер, когда hero-текст перестраивается после загрузки веб-шрифта). Исправление: фиксированная высота или `min-height` у `.copy`, метрически совместимый fallback-шрифт.

**M7. alt-тексты на английском на UA/RU и английский og.jpg для всех языков.** На `/uk/` и `/ru/`: `alt="Olha Litkevych, founder of Polysheep"`, `alt="Olha Litkevych"`. og.jpg содержит английский текст «Your business deserves a wow. I build it.». Исправление: переводить `alt` через словарь; сделать `og-uk.jpg` и `og-ru.jpg`; добавить `og:image:alt`, `twitter:image:alt`.

**M8. Форма без `action` и `method`.** Если JS не сработал, браузер отправит GET на ту же страницу, и имя, контакт и сообщение попадут в URL, логи и Referer. Исправление: `<form action="/api/lead" method="post">` (воркер уже отвечает на `/api/lead`, сейчас GET → 405) и серверный редирект на страницу «спасибо».

### НИЗКИЙ

- **L1. robots.txt: `Agentmap:` — нестандартная директива.** Lighthouse SEO 92 («Unknown directive»). Ссылка уже есть в `Link: </.well-known/ard.json>; rel="ard"` и `<link rel="ard">`, строку можно убрать или закомментировать (`# Agentmap: …`).
- **L2. robots.txt: `Disallow: /api/` действует только для `*`.** У именованных групп (Googlebot, GPTBot и др.) только `Allow: /`, а группа с конкретным UA полностью заменяет `*`. Добавить `Disallow: /api/` в каждую группу или оставить одну группу `*`.
- **L3. sitemap без `<lastmod>`** (`lastmod None` для всех 3 URL), а `changefreq` Google игнорирует. В рабочем дереве уже исправлено.
- **L4. `/404` → 200.** `/404.html` → 308 → `/404` → 200 (страница с `noindex`, на индекс не влияет). Ссылаться на неё нигде не нужно.
- **L5. Кнопки языка 38×30 px, логотип 149×32 px** при 390 px (порог 44). Увеличить padding до min-height 44.
- **L6. Аватар сплющен на UA/RU:** Lighthouse `image-aspect-ratio`: отображается 41×44 при 112×112 (Best Practices 96). Дать `.me img{flex:none}`.
- **L7. H1 разбивается JS-ом на `<i>` по буквам** (`split()`): часть скринридеров читает по буквам. Добавить `aria-label` с полным текстом на H1 и `aria-hidden` на обёртки.
- **L8. Каждая страница несёт словари всех трёх языков** (инлайн-скрипт 34.8 KB; на EN-странице 7 270 кириллических символов). HTML ≈ 81–85 KB, сжатый ≈ 23.8 KB. Оставлять в странице только словарь её языка.
- **L9. `sheep.glb` отдаётся без сжатия** (Lighthouse `uses-text-compression`: −35 KiB). Добавить Compression Rule в Cloudflare для `model/gltf-binary` или применить meshopt/Draco-квантование.
- **L10. `/assets/*` = `immutable, max-age=31536000`, но имена файлов без хэша** (`og.jpg`, `olha.webp`): после замены картинки пользователи и соцсети годами будут видеть старую. Хэшировать имена или снизить TTL.
- **L11. Заголовок `Document-Policy: js-profiling` на всех страницах** включает накладные расходы на профилирование JS. Убрать, если self-profiling не используется.
- **L12. `autocomplete="email"` у поля «Telegram или email»**: автозаполнение подставит email и помешает ввести @username. Использовать `autocomplete="off"` или `username`.
- **L13. llms.txt:** содержание хорошее (услуги, цены, FAQ, контакты, ссылки на 3 языка). Добавить блок «Work» (BikeClub, ExistLive, 1000 & 1 Songs с одной строкой и ссылкой, как на сайте) и строку `Last updated: YYYY-MM-DD`.

---

## Доказательства по пунктам

### 1. Контент без JS, заголовки, мета
```
$ python3 -I an.py index.html  (свой HTMLParser)
TITLE 73 'Polysheep — website & landing page development from $100 | Olha Litkevych'
META description 185 …
HEADINGS h1 Your business deserves a wow. I build it. | h2 Welcome inside. | h2 One engineer. A flock of AI agents. |
  h2 Proof, not promises. | h3 BikeClub | h3 ExistLive | h3 1000 & 1 Songs | h2 Product-team quality at a freelancer’s price. |
  h2 Below market. Above expectations. | h2 Questions before we start. | h2 Tell me about your project. I’ll reply myself.
VISIBLE TEXT words 740   (UA 658, RU 657)
uk: TITLE 65 'Polysheep — розробка сайтів і лендингів від $100 | Ольга Літкевич', description 176
ru: TITLE 66 'Polysheep — разработка сайтов и лендингов от $100 | Ольга Литкевич', description 175
$ grep -c noscript before/index.html live-en.html   → 0 / 0
```
Скриншоты: `nojs-en-390.png`, `nojs-ru-390.png` (только прелоадер); `js-en-390-top.png`, `js-ru-390-top.png`, `js-*-390-full.png` (с JS, lite).

### 2. Канонические URL, hreflang, коды
```
http://polysheep.studio/          301 -> https://polysheep.studio/
https://www.polysheep.studio/     200   (canonical → https://polysheep.studio/)
http://www.polysheep.studio/      301 -> https://www.polysheep.studio/
https://polysheep.studio/uk       308 -> https://polysheep.studio/uk/
https://polysheep.studio/index.html 308 -> https://polysheep.studio/
https://polysheep.studio/nope     404 (630B, noindex)
https://polysheep.studio/404.html 308 -> /404 → 200
https://polysheep.studio/api/lead 405 (GET)
sitemap: / ['en','uk','ru','x-default'] lastmod None; /uk/ …; /ru/ …
curl -sI https://polysheep.studio/ → нет strict-transport-security; cache-control: public, max-age=0, must-revalidate
```
hreflang на всех трёх: `en → /`, `uk → /uk/`, `ru → /ru/`, `x-default → /`. Взаимность есть, self-reference есть.

### 3. OG и JSON-LD
og.jpg: `sips` → 1200×630, 95 788 B, `cache-control: immutable`, `cf-cache-status: HIT`. Нет `og:image:alt` и `twitter:image:alt`; `og:locale` en_US / uk_UA / ru_RU корректны.
JSON-LD: `json.loads` проходит для всех блоков; FAQ — 5 вопросов, `inLanguage` по странице; ProfessionalService без `address`, `email: "mailto:…"`, `url` различается по языкам при общем `@id`.

### 4. Ссылки
`A count 22` на каждой странице. Внутренние — только `#desk #flock #proof #about #pricing #faq #contact #hero`; внешние — t.me ×2, bikeclub.kh.ua, existlive.com, 1000and1songs.com. Ссылок на `/uk/`, `/ru/`, `/` из других языков: **0**. Текст ссылок-карточек склеен («E-commerce · Lighthouse 100BikeClubAn online bike store…»): лучше ссылку на название, а описание вынести из `<a>`.

### 5. Изображения
`olha-avatar.jpg` 112×112 (отображается 44×44, eager), `olha.webp` 540×723, `loading="lazy"`. `scene-still.jpg` 1600×1000 / 100 KB — CSS-фон в lite-режиме (без `alt`, это нормально). LCP-элемент — `main > section#desk > div.copy > h1.split`, фазы: TTFB 479–512 ms (16–17 %), Render Delay 2.5–3.7 s (83–88 %).

### 6. Производительность: сторонние запросы (Lighthouse, EN прогон 1)
```
polysheep.studio   8 req  242 KiB
cdn.jsdelivr.net  16 req  244 KiB   (three.module.js 197 KiB + 15 addon-модулей)
fonts.googleapis   1 req    2 KiB   render-blocking ~815 ms
fonts.gstatic      4 req  177 KiB   (RU: 8 req, 306 KiB)
Caveat woff2 запрашивается на 11.7 s (EN) / 2.4 s (RU)
```
Отчёты: `lighthouse-mobile-en-run1.html`, `lighthouse-mobile-ru.html`, `lighthouse-mobile-en-run2.json`, `lighthouse-mobile-uk.json`, `lighthouse-mobile-en-lite.json`. Chrome for Testing из `~/Library/Caches/ms-playwright/chromium-1228`, `npx lighthouse@12 --form-factor=mobile`, headless=new. Mac с GPU (ANGLE Metal), поэтому 3D реально рендерилась. PageSpeed Insights и CrUX (полевые данные) не запрашивались.

### 7. Мобильная версия (Playwright, 390×844, DPR 2, `?lite`)
```
{"vw":390,"scrollW":390,"overflow":false,
 "smallTargets":["a.logo \"polysheep\" 149x32","button \"EN\" 38x30","button \"UA\" 38x30","button \"RU\" 38x30"],
 "fontHistogram":{"12":6,"12.5":235,"13":364,"14":862,"15":987,"16":392,"17":668,…},"tinyText":[]}
console errors: []
```
viewport: `width=device-width, initial-scale=1` ✔. 768 и 1440 в этом аудите не проверялись (вне задачи).

### 8. Доступность
`<html lang>` en / uk / ru ✔ (на live `/uk/` → `<html lang="uk" data-page="uk" class="js">`). Поля формы обёрнуты в `<label>` с текстом ✔. Honeypot с `aria-hidden` и `tabindex=-1` ✔. Lighthouse Accessibility 100 на всех прогонах. Замечания — L7 и L12.

### 9. ИИ-краулеры
```
GPTBot / OAI-SearchBot / ClaudeBot / PerplexityBot / Google-Extended / Googlebot / bingbot / YandexBot
  × { /, /ru/, /llms.txt } → все 200, размер как у браузера (81377 / 85642 / 2438 B),
  совпадений "challenge-platform|Just a moment|cf-chl" = 0
live robots.txt == snapshot robots.txt (Cloudflare managed robots не вставлен)
```
Ограничение: запросы шли с моего IP с подменённым UA. Правила Cloudflare для **верифицированных** ботов (Block AI Bots, Bot Fight Mode) по IP так не проверить. Стоит открыть Cloudflare → Security → Bots и убедиться, что «Block AI bots» выключен; также см. Search Console → URL Inspection.

---

## Что уже в порядке
HTTPS-редирект, слеш-редиректы 308, `/index.html` → `/`, настоящий 404 с `noindex`; self-canonical; hreflang взаимный с x-default; sitemap с alternates; HTML отдаётся сразу с переведённым текстом (prerender по языкам, а не клиентский перевод); один H1; уникальные title и description по языкам; og 1200×630; JSON-LD валиден синтаксически; Lighthouse A11y 100 и Best Practices 96–100; без горизонтального скролла на 390 px; ИИ-боты получают 200; приватных данных (телефон, дата рождения) и секретов в бандле нет.
