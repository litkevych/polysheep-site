# GEO / AEO аудит polysheep.studio (видимость в ИИ-поиске)

Дата: 2026-12-08. Статус: черновик для Ольги. Исходный код не менялся.
Что проверено: живые страницы `/`, `/uk/`, `/ru/`, `/llms.txt`, `/services.jsonld`, `/.well-known/ard.json`,
`/robots.txt`, `/sitemap.xml` (через WebFetch), исходники `tools/seo.py`, `tools/build.py`, `src/page.html`, плюс поиск в вебе.
Ограничение: WebFetch отдаёт пересказ страницы, а не сырой HTML. Поэтому то, что видно только в исходном HTML
(например, что Cloudflare делает с email внутри JSON-LD), отмечено как «проверить».

---

## 0. Коротко

| Область | Оценка | Главное |
|---|---|---|
| Доступ для краулеров | Хорошо | robots пускает всех ИИ-ботов, HTML пре-рендерится, есть hreflang, canonical и sitemap |
| Понятность первого экрана | Средне | цена и «что» есть, а «где» (страна, часовой пояс) и «как заказать» (шаги процесса) не сказаны. В футере всё ещё написано «Прототип» |
| Сущность бренда | Слабо | В вебе нет ни одного стороннего упоминания Polysheep или Olha Litkevych. Поиск по `site:` ничего не вернул |
| JSON-LD | Средне | граф есть, но sameAs организации указывает на личные профили, `url` зависит от языка, у WebSite нет `@id`, нет кейсов |
| llms.txt / ard.json | Средне | точные, но только на EN, без кейсов, процесса оплаты и UK/RU-блока |
| Ответы на вопросы клиентов | 7 из 20 закрыты | оплата, права на код, домен и хостинг, договор, локация — TODO для Ольги |
| Внешние профили | Почти пусто | есть только GitHub со ссылкой на сайт. LinkedIn и Upwork руками проверить не удалось |

---

## 1. Могут ли ИИ-движки прочитать и понять сайт

### 1.1 robots.txt — OK
Сгенерирован в `tools/seo.py` (ROBOTS). `User-agent: *` получает `Allow: /` и `Disallow: /api/`. Явный Allow стоит для Googlebot,
Bingbot, GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User,
Google-Extended, Applebot(-Extended), DuckAssistBot и YandexBot. Строки `Sitemap:` и `Agentmap:` на месте.
- Для поисковых ИИ-ботов (OAI-SearchBot, PerplexityBot, Claude-SearchBot, Bingbot) ничего не заблокировано. Это правильно.
- `Google-Extended` и `GPTBot` нужны для **обучения** моделей, на попадание в выдачу они не влияют. Разрешать их — решение Ольги, не техническая ошибка.
- `Agentmap:` не входит в стандарт robots.txt, но его описывает спецификация ARD (раздел о discovery). Google и Bing просто проигнорируют эту строку, вреда нет.
- Copilot и отчасти ChatGPT Search берут данные из индекса **Bing**. Добавьте сайт в Bing Webmaster Tools и включите IndexNow. Действие за Ольгой: нужен её аккаунт.

### 1.2 Рендеринг — хорошо
`tools/seo.py → prerender()` вписывает переводы в каждый элемент с `data-i18n`, и у каждого языка свой URL. Краулеры без JS
(GPTBot, ClaudeBot, PerplexityBot не выполняют JS) получают готовый текст. WebFetch на всех трёх языках увидел H1, цены, FAQ и кейсы.
Что мешает:
1. **Первое, что видит краулер, — текст лоадера «0% — gathering the flock / собираем стадо»** и только потом навигацию. Лучше спрятать лоадер от
   машин (`aria-hidden="true"` и текст в CSS/JS) или поставить его после `<main>`.
2. **В футере «Prototype. Click the sheep — it jumps.» / «Прототип. Кликните по овечке…»** (ключ `foot` в `src/page.html`).
   ИИ-движок может буквально написать «сайт-прототип». На проде стоит убрать слово «Прототип». Сама форма
   работает: `tools/build.py` подставляет `endpoint: '/api/lead'`.
3. **Email закрыт Cloudflare Email Obfuscation**: в видимом HTML вместо адреса ссылка `/cdn-cgi/l/email-protection`.
   Краулер без JS адреса не видит. В `llms.txt` адрес открыт. Почта и так публичная, поэтому можно отключить
   Scrape Shield → Email Obfuscation для зоны или поставить на кнопку `<!--email_off-->`. Компромисс — немного больше спама.
   **Проверить** в сыром HTML, не испортил ли Cloudflare `"email"` внутри `<script type="application/ld+json">`.
4. В `sitemap.xml` нет `<lastmod>`, только `changefreq`, который Google игнорирует. Нужна дата последней сборки.

### 1.3 Первый экран: кто, что, цена, где, как заказать

| Вопрос | EN | UK | RU | Комментарий |
|---|---|---|---|---|
| Кто | строка `me` («Full-stack engineer · 5+ years…»). Имя есть в alt фото и в title | так же | так же | Имени нет в видимом тексте первого экрана, только в title и alt |
| Что | lead: «Landing pages, websites and web apps…» | есть | есть | ок |
| Цена | CTA «from $100», trust-строка | есть | есть | ок |
| Где | — | — | — | Нигде не сказано, где Ольга и с какими странами работает. **TODO для Ольги**: что можно публиковать (страна или «удалённо, часовой пояс CET»). В JSON-LD стоит `areaServed: Worldwide` |
| Как заказать | CTA «Start a project», Telegram | есть | есть | Нет шагов «бриф → цена → концепт → оплата → запуск». Именно такой список ИИ охотно цитирует |

H1 («Your business deserves a wow. I build it.» / «Ваш бизнес заслуживает «вау». Я это умею.») — слоган. Он не
отвечает на вопрос. Ответ стоит в lead под ним, и для ИИ этого хватает. Если будет новый тест, можно сделать первую фразу lead такой,
чтобы её цитировали целиком: «Polysheep — веб-студия Ольги Литкевич: лендинги от $100 за 3–5 дней, сайты, магазины, Telegram-боты».

**Длина title и description** (правило ≤ 60 / ≤ 155 символов):
- EN title около 73 символов, UK и RU около 65–67. Нужно короче. Пример: `Polysheep — landing pages from $100 | Olha Litkevych` (52).
- Description на всех языках длиннее 155 символов: EN около 210. Сократить и оставить «кто, что, от $100, сроки».

### 1.4 Согласованность сущности
- **Бренд**: везде `Polysheep`, включая title, og:site_name, JSON-LD и llms.txt. Варианта `PolySheep` в коде нет. В тексте
  RU/UK/EN встречается «Poly-sheep — это много овечек»: это игра слов, сущность она не путает. Внешний риск в том, что поиск по «Polysheep»
  выдаёт породу овец **Polypay**, NFT «Poly Sheeps» и ассеты low-poly sheep (см. раздел 2). Поэтому в описаниях лучше всегда писать
  «Polysheep web studio» или «Polysheep (polysheep.studio)».
- **Имя**: EN `Olha Litkevych`, UK `Ольга Літкевич`, RU `Ольга Литкевич`. Это корректно. На GitHub (`github.com/litkevych`) отображается
  «Olha Litkevych», ссылка на polysheep.studio есть. В JSON-LD поле `name` у Person меняется с языком, а `alternateName` нет. Нужно перечислить все
  три написания. Других вариантов (например, «Olga») не добавлять, пока Ольга не подтвердит, что они где-то используются.
- **Пол / род**: alt в RU «основательница», а тег `tag` «Основатель · full-stack инженер». Это мелочь, лучше выбрать одну форму.
- **Расхождение с GitHub**: в GitHub стоит Company = ExistLive и Location = Poland. На сайте страна не указана. Расхождения тут нет, есть пробел.
  Что публиковать, решает Ольга (TODO).
- **LinkedIn и Upwork** WebFetch не открыл (там нужен логин). **TODO для Ольги**: проверить, что в обоих профилях имя
  «Olha Litkevych», заголовок совпадает по смыслу с сайтом и есть ссылка на polysheep.studio. На Upwork внешние контакты в профиле
  ограничены правилами площадки, поэтому сначала проверьте ToS.

---

## 2. Что о бренде знает веб (WebSearch, 2026-12-08)

| Запрос | Что нашлось | Вывод |
|---|---|---|
| `"Polysheep"` | порода овец Polypay (Wikipedia, OSU, wool.ca), NFT «Poly Sheeps» на OpenSea, low-poly ассет POLYGROVE | о студии ничего |
| `"polysheep.studio"` | deepsheepstudio (Dribbble), ThreeSheepStudio (Etsy), itch.io | ни одного упоминания домена |
| `site:polysheep.studio` | только чужие домены | поисковый индекс, к которому подключён инструмент, сайт не знает. Через Google Search Console / Bing WMT проверить, проиндексированы ли `/`, `/uk/`, `/ru/` |
| `"Olha Litkevych"` | однофамильцев и похожих фамилий (Ilkiv, Hutych и др.) нет, только чужие Olha | личность в вебе не представлена |
| `Ольга Літкевич розробник сайтів Polysheep` | чужие веб-студии (Letsmake.site, Sheep.Fish и др.) | ничего |

**Как ИИ опишет бренд сейчас.** Если ИИ не зайдёт на сайт напрямую, он ничего не знает или путает бренд с Polypay. Если зайдёт (ChatGPT/Claude/Perplexity
с live-fetch), то пересказывает сайт точно: «solo-студия Olha Litkevych, лендинг от $100 за 3–5 дней» (мы проверили это WebFetch-ем).
Задача — получить **сторонние подтверждения**: профили, каталоги, статьи со ссылкой на polysheep.studio (раздел 6).

---

## 3. JSON-LD

### 3.1 Что есть (`tools/seo.py → jsonld()`)
Три отдельных `<script>`:
1. `ProfessionalService` с `@id …/#studio` + вложенный `founder` Person с `@id …/#olha` + `OfferCatalog` из 6 `Offer` (`minPrice`, USD).
2. `FAQPage` из 5 вопросов, которые совпадают с видимым FAQ.
3. `WebSite` с `publisher: {@id …/#studio}`.

### 3.2 Проблемы
| # | Проблема | Почему важно | Как исправить |
|---|---|---|---|
| 1 | `sameAs` организации = LinkedIn, GitHub, Upwork и Telegram **Ольги лично** | `sameAs` означает «та же сущность». Личный профиль не равен студии, и граф сливает организацию с человеком | Личные профили оставить только у Person. У организации указать `https://t.me/polysheep_studio`, а позже страницу компании в LinkedIn, Clutch и т. п. |
| 2 | `url` у ProfessionalService равен URL языка (`/uk/`, `/ru/`) при одном и том же `@id` | у одной сущности получаются три разных `url` | `url: https://polysheep.studio/`. Язык указать в `WebPage.inLanguage` |
| 3 | У `WebSite` нет `@id`, а `inLanguage` — массив | слабая связка | `@id: …/#website`. На каждой странице добавить `WebPage` (`@id: <url>#webpage`, `isPartOf`, `about: #studio`, `inLanguage`) |
| 4 | Person вложен, у него нет `alternateName`, `knowsLanguage`, `worksFor` | ИИ не склеит «Ольга Літкевич» и «Olha Litkevych» | Сделать Person отдельным узлом в `@graph`: `alternateName` (3 написания), `knowsLanguage` (en, uk, ru), `worksFor`/`founder` через `@id` |
| 5 | `Offer` только с `minPrice` | «Старт» на сайте стоит ровно $100, без «от» | Для «Старт» указать `price: 100`, для остальных `minPrice`. Также `seller: {@id #studio}` и `url` на страницу пакета, когда она появится |
| 6 | Кейсы есть в тексте, но не в разметке | ИИ не связывает результаты с исполнителем | см. 3.4 |
| 7 | `logo` — строка с SVG | Google рекомендует для логотипа растровое изображение (PNG/JPG) | `logo: {@type: ImageObject, url: …png}` |
| 8 | Нет `contactPoint` | путь «как заказать» не размечен | `contactPoint: {contactType: "sales", url: "https://t.me/olha_litkevych", email, availableLanguage}` |
| 9 | `ProfessionalService` — подтип LocalBusiness, а адреса нет | для локальных rich results в Google нужен адрес. Не ошибка, но rich results не будет | Оставить. Адрес **не** выдумывать. Если Ольга захочет Google Business Profile, адрес даёт она (TODO) |

**FAQPage.** С 8 августа 2023 года Google показывает FAQ rich results только «well-known, authoritative» сайтам
гос- и медтематики. Для polysheep.studio сниппета FAQ в Google **не будет**. Разметка валидна и не вредна,
ИИ-системы и Bing могут её читать как структурированные пары «вопрос–ответ». Оставить, но не обещать ради неё «звёздочек» или
«FAQ в выдаче». Ответы в разметке должны дословно совпадать с видимым текстом. Сейчас это так: генерируется из тех же ключей.

**Не добавлять** `AggregateRating`, `Review` и рейтинги, пока нет реальных одобренных отзывов (правило проекта).

### 3.3 Шаблон для будущих страниц услуг (`/ru/landing-page/` и т. п.)
Каждая страница — один `@graph`, где студия и Ольга подключены по `@id`, без дублирования:

```json
{"@context":"https://schema.org","@graph":[
 {"@type":"WebPage","@id":"https://polysheep.studio/ru/landing-page/#webpage",
  "url":"https://polysheep.studio/ru/landing-page/","inLanguage":"ru",
  "isPartOf":{"@id":"https://polysheep.studio/#website"},
  "about":{"@id":"https://polysheep.studio/ru/landing-page/#service"},
  "breadcrumb":{"@id":"https://polysheep.studio/ru/landing-page/#breadcrumb"}},
 {"@type":"Service","@id":"https://polysheep.studio/ru/landing-page/#service",
  "name":"Разработка лендинга","serviceType":"Landing page development",
  "provider":{"@id":"https://polysheep.studio/#studio"},"areaServed":"Worldwide",
  "availableLanguage":["en","uk","ru"],
  "offers":[
   {"@type":"Offer","name":"Лендинг «Старт»","price":100,"priceCurrency":"USD",
    "description":"шаблон Polysheep, 3–5 дней","seller":{"@id":"https://polysheep.studio/#studio"}},
   {"@type":"Offer","name":"Лендинг «Вау»",
    "priceSpecification":{"@type":"PriceSpecification","minPrice":200,"priceCurrency":"USD"},
    "seller":{"@id":"https://polysheep.studio/#studio"}}]},
 {"@type":"BreadcrumbList","@id":"https://polysheep.studio/ru/landing-page/#breadcrumb","itemListElement":[
   {"@type":"ListItem","position":1,"name":"Polysheep","item":"https://polysheep.studio/ru/"},
   {"@type":"ListItem","position":2,"name":"Лендинг","item":"https://polysheep.studio/ru/landing-page/"}]},
 {"@type":"FAQPage","@id":"https://polysheep.studio/ru/landing-page/#faq","mainEntity":["… только вопросы, видимые на этой странице …"]}
]}
```
Плюс hreflang en/uk/ru/x-default, свой canonical, запись в sitemap с `lastmod`, внутренние ссылки «пакет ↔ кейс ↔ обо мне».
Сроки для пакетов, кроме «Старт», на сайте не указаны. В разметку их не вносить, пока Ольга не даст цифры (TODO).

### 3.4 Портфолио: `CollectionPage` + `ItemList` из `CreativeWork`
**Важно для правдивости.** Не все три кейса — заказы Polysheep:
- **BikeClub (bikeclub.kh.ua)** — интернет-магазин. 984 товара, фид Google Shopping, Telegram-боты, «Lighthouse 100» (так на сайте).
  Здесь можно `creator: {@id #olha}`. **TODO**: какая категория Lighthouse (Performance?), дата замера, мобильный или десктоп, скриншот.
- **ExistLive (existlive.com)** — американский SaaS, где Ольга работает в продуктовой команде (так написано на сайте, в GitHub Company = ExistLive).
  Это работа по найму, не заказ студии. В разметке указать `contributor` и роль («payments & dashboards»), **не** `creator` и не «клиент Polysheep».
  **TODO**: разрешает ли работодатель упоминать продукт как портфолио.
- **1000 & 1 Songs (1000and1songs.com)** — команда около 10 человек, Ольга отвечала за фронтенд-архитектуру. На GitHub закреплён форк
  `baza-trainee/1001-songs-frontend`. Тоже `contributor` с ролью, без «сделано Polysheep».

```json
{"@type":"CollectionPage","@id":"https://polysheep.studio/ru/work/#webpage","inLanguage":"ru",
 "isPartOf":{"@id":"https://polysheep.studio/#website"},
 "mainEntity":{"@type":"ItemList","itemListElement":[
  {"@type":"ListItem","position":1,"item":{"@type":"CreativeWork","@id":"https://polysheep.studio/ru/work/bikeclub/#work",
    "name":"BikeClub — интернет-магазин велосипедов","url":"https://polysheep.studio/ru/work/bikeclub/",
    "about":"https://bikeclub.kh.ua/","creator":{"@id":"https://polysheep.studio/#olha"},
    "description":"984 товара, фид Google Shopping, Telegram-боты для заказов."}},
  {"@type":"ListItem","position":2,"item":{"@type":"CreativeWork","name":"ExistLive — платежи и дашборды",
    "about":"https://existlive.com/","contributor":{"@id":"https://polysheep.studio/#olha"}}},
  {"@type":"ListItem","position":3,"item":{"@type":"CreativeWork","name":"1000 & 1 Songs — фронтенд-архитектура",
    "about":"https://1000and1songs.com/","contributor":{"@id":"https://polysheep.studio/#olha"}}}]}}
```
`dateCreated`, стек и цифры результата добавлять только из реальных данных (шаблон кейса: клиент и задача, ограничения,
что сделано, результат с цифрами, отзыв только реальный и одобренный, CTA).

---

## 4. llms.txt и ard.json

### 4.1 llms.txt — точный, но неполный
Плюсы: кто, цены, процесс (концепт, 2 круга правок, 30 дней фиксов), стек, FAQ, контакты, ссылки на языки. Факты совпадают с сайтом.
Минусы:
- Только EN. Русскоязычный или украиноязычный запрос модель всё равно поймёт, но готовых формулировок на UK/RU в файле нет.
- Нет **кейсов**, то есть единственных доказательств.
- «Template landing … from $100», а на сайте ровно $100. Мелкое расхождение.
- Нет шагов заказа, условий оплаты, прав на код, домена и хостинга (эти факты ещё не даны, см. раздел 5).
- Нет Telegram-канала `@polysheep_studio` и даты обновления.
- Честно: llms.txt — неофициальное соглашение. Google публично заявлял, что не использует его. Пользу дают агенты и ассистенты,
  которые сами заходят на сайт. Файл дешёвый, оставить.

**Предлагаемый черновик** (генерировать из `D`, как сейчас, — без ручных копий цен):

```markdown
# Polysheep

> Polysheep (polysheep.studio) — web studio of Olha Litkevych (UK: Ольга Літкевич, RU: Ольга Литкевич),
> a full-stack engineer with 5+ years in product teams. Landing pages from $100 in 3–5 days, company websites,
> online stores, web apps and Telegram bots. Solo, AI-assisted; Olha reviews every line. EN / UK / RU.
> Updated: <build date>

## Services and prices (USD)
- Landing "Start" — Polysheep template, 3–5 days: $100
- Landing "Wow" — custom design, motion, 2 languages: from $200
- … (generated from OFFERS)
- 3D scene for any package: +$100

## How to order
1. Message on Telegram @olha_litkevych or email litkevych.olha@gmail.com with a short brief.
2. Fixed price and deadline after the brief.
3. Concept first; development starts after your "yes"; two rounds of edits included.
4. Launch; 30 days of free fixes; support hourly or monthly.
- Payment terms: TODO (owner)
- Code / domain / hosting ownership: TODO (owner)

## Work (proof)
- BikeClub — bike online store, 984 products, Google Shopping feed, Telegram order bots: https://bikeclub.kh.ua/
- ExistLive — payments and dashboards for a US SaaS (Olha works in its product team): https://existlive.com/
- 1000 & 1 Songs — frontend architecture in a ~10-person team: https://1000and1songs.com/

## FAQ
(generated)

## Українською
Polysheep — веб-студія Ольги Літкевич. Лендинг від $100 за 3–5 днів, сайти, інтернет-магазини, Telegram-боти.
Мови: українська, англійська, російська. Зв'язок: Telegram @olha_litkevych.

## По-русски
Polysheep — веб-студия Ольги Литкевич. Лендинг от $100 за 3–5 дней, сайты, интернет-магазины, Telegram-боты.
Языки: русский, украинский, английский. Связь: Telegram @olha_litkevych.

## Contact
- Telegram: https://t.me/olha_litkevych · Channel: https://t.me/polysheep_studio
- Email: litkevych.olha@gmail.com
- Upwork / LinkedIn / GitHub: (as now)

## Pages
- English / Українська / Русский (+ service and case pages when they exist)
```

### 4.2 ard.json
- Формат соответствует ARD v0.91. Google анонсировал ARD в июне 2026, IETF-драфты `draft-bu-dawn-ard-*` от октября 2026 имеют статус
  individual draft, то есть стандарт ещё не устоялся. Обнаружение через `<link rel="ard">` в `<head>` и `Agentmap:` в robots уже сделано.
- ARD рассчитан прежде всего на MCP-серверы, A2A-агентов и skills. Две записи про статические документы допустимы, но пользы от них мало.
  Ценность появится, когда появится реальный агентный ресурс, например публичный MCP-инструмент «рассчитать стоимость сайта». Только если
  Ольга его сделает, иначе не обещать.
- Улучшения, которые стоят мало:
  - добавить `representativeQueries` на UK и RU («скільки коштує лендинг», «сколько стоит лендинг под ключ»);
  - добавить запись на будущую страницу кейсов;
  - в `tags` добавить `"Ukrainian"`, `"multilingual websites"`.

---

## 5. Вопросы клиентов: что сайт уже отвечает

Легенда: **Есть** — ответ виден на сайте, **Частично** — ответ неполный, **TODO** — нужен факт от Ольги (не придумывать).

| # | RU | UK | Статус | Что есть сейчас или чего не хватает |
|---|---|---|---|---|
| 1 | Сколько стоит лендинг? | Скільки коштує лендинг? | Есть | «Старт» $100, «Вау» от $200, 3D +$100 |
| 2 | За сколько дней сделаете? | За скільки днів зробите? | Частично | 3–5 дней только для «Старт». Сроки для «Вау», сайта, магазина, бота, приложения — TODO |
| 3 | Что нужно от меня для старта? | Що потрібно від мене? | Есть | логотип, тексты или рассказ, фото (FAQ q4) |
| 4 | Чем «Старт» отличается от «Вау»? | Чим «Старт» відрізняється від «Вау»? | Частично | шаблон или свой дизайн, 2 языка. Количество блоков и что входит — TODO |
| 5 | Если дизайн не понравится? | Якщо дизайн не сподобається? | Есть | концепт до разработки, 2 круга правок |
| 6 | Код, сделанный ИИ, — это качественно? | Сайт, зроблений з AI, — це якісно? | Есть | FAQ q2 |
| 7 | Почему так дёшево, в чём подвох? | Чому так дешево? | Есть | FAQ q1 |
| 8 | Сделаете сайт на украинском или русском? Несколько языков? | Зробите сайт українською? Кілька мов? | Частично | языки EN/UK/RU, в «Вау» 2 языка. Цена дополнительного языка — TODO |
| 9 | Кому принадлежат код и сайт после оплаты? | Кому належить код і сайт після оплати? | TODO | передача исходников, репозиторий, права |
| 10 | Кто покупает домен и хостинг, сколько это в месяц? | Хто купує домен і хостинг, скільки це на місяць? | TODO | на сайте упомянут только Cloudflare в стеке |
| 11 | Как оплатить? Предоплата? Валюта? | Як оплатити? Передоплата? Валюта? | TODO | этапы, способы (карта, Upwork, перевод), гривны или доллары |
| 12 | Работаете по договору / как ФОП, даёте счёт? | Працюєте за договором / як ФОП? | TODO | — |
| 13 | Правки после запуска — сколько стоят? | Правки після запуску — скільки коштують? | Частично | 30 дней бесплатных исправлений, потом почасово или помесячно. Ставки — TODO |
| 14 | Смогу сам менять тексты и фото? Какая админка? | Зможу сам змінювати тексти? Яка адмінка? | Частично | «короткая инструкция по редактированию». Есть ли CMS — TODO |
| 15 | Будет ли сайт в Google? SEO входит? | Чи буде сайт у Google? SEO входить? | Частично | «SEO, schema и мультиязычность с первого дня». Что конкретно входит (GSC, sitemap, тексты) — TODO |
| 16 | Покажите примеры работ | Покажіть приклади робіт | Есть | 3 кейса (без отдельных страниц и деталей) |
| 17 | Можно подключить оплату, Telegram-бота, CRM? | Можна підключити оплату, бота, CRM? | Частично | оплата в магазине, боты есть. CRM и платёжные системы для Украины (LiqPay, Monobank и т. п.) — TODO |
| 18 | Где вы находитесь, в каком часовом поясе? | Де ви, в якому часовому поясі? | TODO | что можно публиковать |
| 19 | Делаете логотип, фото, тексты? | Робите логотип, фото, тексти? | Частично | тексты да (FAQ q4). Логотип и фото — TODO |
| 20 | Есть ли возврат, если не подойдёт? | Чи є повернення коштів? | TODO | — |
| 21 | Как быстро отвечаете? | Як швидко відповідаєте? | Есть | «отвечу в течение суток» (сообщение после отправки формы). Стоит вынести в видимый текст |

Итого: **7 Есть / 8 Частично / 6 TODO**. Самые цитируемые ИИ вопросы («сколько стоит», «сколько дней», «что входит», «кому принадлежит»)
лучше закрыть короткими ответами по 1–2 фразы в видимом FAQ на всех трёх языках. Тогда же обновится `FAQPage` и `llms.txt`.

---

## 6. Внешние профили и сущность бренда

Цель — чтобы Google, Bing и LLM находили 5–10 независимых страниц, где написано «Polysheep = веб-студия Olha Litkevych → polysheep.studio».
Везде одно и то же: название `Polysheep`, одна фраза описания, ссылка на сайт, одно и то же фото или логотип.

| Площадка | Существует / что требуется (проверено) | Ценность | Усилие | Рекомендация |
|---|---|---|---|---|
| **Google Search Console + Bing Webmaster Tools / IndexNow** | бесплатно, нужна верификация домена | Очень высокая: без индексации нет ни AI Overviews, ни Copilot | 1 ч | Сделать первым (Ольга) |
| **GitHub** (`github.com/litkevych`) | есть, ссылка на сайт стоит, Company = ExistLive | Высокая для Person | 0.5 ч | Добавить в README профиля строку про Polysheep. Опционально публичный репозиторий «polysheep-starter» |
| **LinkedIn** (личный + Company Page) | страницу компании создаёт личный аккаунт бесплатно | Высокая: LinkedIn — частый источник сведений о людях для LLM | 1 ч | Company Page «Polysheep», в личном профиле указать Polysheep в Experience. Ссылку на страницу компании добавить в `sameAs` организации |
| **Upwork** | профиль есть. Правила ограничивают контакты в профиле | Средняя: отзывы там реальные и проверяемые | 0.5 ч | Проверить ToS, прежде чем ставить ссылку. Портфолио из тех же 3 кейсов с той же формулировкой ролей |
| **Telegram-канал @polysheep_studio** | есть | Средняя | — | Указать в `sameAs` организации и в llms.txt. Каталоги **TGStat** (есть пункт «Add a channel», страну и категорию назначают модераторы) и **Telemetrio** |
| **Clutch** | бесплатный профиль для любой компании. Отзывы только через анкету или интервью с реальными клиентами. Платный Verified $499/год, нужно 3 проверенных отзыва и регистрационные данные | Высокая для B2B-доверия и цитирования, но без отзывов почти ноль | 1 ч + клиенты | Создать базовый профиль. Отзывы просить только у реальных клиентов. Verified не покупать, пока нет 3 отзывов |
| **GoodFirms** | бесплатные профиль, отзывы и размещение. Верификация отдельно, сами пишут о 23 % одобрения | Средняя | 1 ч | Базовый профиль |
| **DesignRush** | есть форма add-listing, FREE-план. В marketplace подают заявки только верифицированные | Низкая–средняя | 0.5 ч | По желанию |
| **Behance / Dribbble** | бесплатные аккаунты (точные лимиты Dribbble не проверял) | Средняя: визуальное доказательство для 3D и дизайна | 2–3 ч на кейс | 1–2 кейса с 3D-сценами, ссылка на сайт |
| **Freelancehunt** | крупнейшая украинская фриланс-биржа. Советуют заполнить профиль и добавить 3 работы в портфолио | Средняя для UA-аудитории | 1–2 ч | Профиль с теми же кейсами |
| **DOU.ua** | есть форма регистрации компании, размер «0 / до 20» допустим. Отзывы только от подтверждённых аккаунтов. Статьи в колонках проходят модерацию | Высокая для UA-разработчиков и доверия. DOU хорошо индексируется | 1 ч страница + 4–6 ч статья | Страница компании. Одна статья с реальным опытом, например «Лендинг за 3 дня с AI-агентами: что я проверяю руками» |
| **dev.to** | бесплатно, можно ставить canonical на свой сайт | Средняя (EN, хорошо индексируется) | 3–4 ч на статью | Кросспост технических разборов |
| **Habr** | русскоязычная площадка, статьи модерируются | Средняя для RU-аудитории | 4–6 ч | Решение Ольги: подходит ли площадка украинскому бренду |
| **Product Hunt** | бесплатный запуск продукта с аккаунта мейкера | Высокая для «приложения недели», для самой студии низкая | 2–3 ч на запуск | Только для apps/<slug> с реальным продуктом |
| **IT Рейтинг (Украина)** | рейтинг украинских веб-студий существует (упоминается на vidhuk.ua). Условия участия в поиске не нашлись | Неясная | ? | Уточнить условия перед участием |
| **ruward.ru, workspace.ru** | российские каталоги студий | Низкая / репутационный риск для UA-бренда | — | Не рекомендую |
| **Google Business Profile / Bing Places** | для бизнеса с зоной обслуживания адрес скрыть можно, но для верификации он нужен | Средняя | 1 ч + верификация | Только если Ольга готова дать адрес. Без адреса пропустить |
| **Wikidata / Wikipedia** | нужна значимость и независимые источники | Сейчас ноль: удалят | — | Не делать, пока нет сторонних публикаций |
| **Awwwards / CSS Design Awards** | конкурсы сайтов, у Awwwards платная подача (сумму не проверял) | Средняя для 3D-витрины | $ + 1 ч | Позже, для лучшего 3D-проекта |

**Порядок на 4 недели (≈1–2 ч в неделю):**
1. GSC + Bing WMT + IndexNow, убрать «Прототип», `sameAs` и `alternateName` в JSON-LD.
2. LinkedIn Company Page, README на GitHub, Telegram-канал в TGStat, ответить на TODO из раздела 5.
3. Clutch и GoodFirms (базовые профили), страница на DOU, Freelancehunt.
4. Первая статья (DOU или dev.to) со ссылкой на кейс BikeClub и страницы кейсов на сайте.

---

## 7. Список правок для разработчика (черновик, без изменений кода)
1. `src/page.html`: ключ `foot` → убрать «Prototype / Прототип» на проде. Лоадер `pre` спрятать от машин.
2. `tools/seo.py`:
   - собрать единый `@graph`;
   - `url` организации = корень сайта;
   - у Person сделать `sameAs` и `alternateName`, у организации — отдельный `sameAs`;
   - добавить `WebSite @id` и `WebPage`;
   - «Старт»: `price: 100`;
   - добавить `contactPoint`, PNG-логотип;
   - в sitemap добавить `lastmod`;
   - укоротить `META.title` и `META.desc`.
3. `llms_txt()`: секции How to order, Work, UK, RU, канал, дата обновления.
4. `ard_json()`: representativeQueries на UK и RU.
5. Cloudflare: проверить Email Obfuscation (видимый email и JSON-LD).

## 8. TODO для Ольги (факты, которых нет)
- Сроки для всех пакетов, кроме «Старт». Что входит в «Старт» и «Вау».
- Условия оплаты (предоплата, этапы, способы, валюта), договор или ФОП, возврат.
- Кому принадлежат код, домен и хостинг. Стоимость хостинга в месяц. Есть ли CMS.
- Ставки поддержки после 30 дней. Цена дополнительного языка.
- Можно ли публиковать страну или часовой пояс.
- Lighthouse 100 у BikeClub: категория, дата, устройство, скриншот.
- Разрешение упоминать ExistLive и 1000 & 1 Songs как портфолио и точная формулировка роли.
- Проверить имя, заголовок и ссылку на сайт в LinkedIn и Upwork.

## Источники
- https://polysheep.studio/ , /uk/ , /ru/ , /llms.txt , /robots.txt , /services.jsonld , /.well-known/ard.json , /sitemap.xml
- https://github.com/litkevych
- Google про FAQ/HowTo: https://developers.google.com/search/blog/2023/08/howto-faq-changes ,
  https://developers.google.com/search/docs/appearance/structured-data/faqpage
- ARD: https://developers.googleblog.com/en/announcing-the-agentic-resource-discovery-specification/ ,
  https://datatracker.ietf.org/doc/draft-bu-dawn-ard-discovery/ , https://developer.chrome.com/docs/lighthouse/agentic-browsing/ard
- Clutch: https://help.clutch.co/en/knowledge/get-listed-on-clutch , https://help.clutch.co/en/knowledge/free-features-clutch-offers ,
  https://help.clutch.co/en/knowledge/get-verified
- GoodFirms: https://www.goodfirms.co/about-us · DesignRush: https://www.designrush.com/add-listing , https://www.designrush.com/agency-ranking-criteria
- DOU: https://jobs.dou.ua/register/ · Freelancehunt: https://www.vidhuk.ua/freelancehuntcom · IT Рейтинг: https://www.vidhuk.ua/it-ratingua
- TGStat: https://tgstat.com/ · Telemetrio (упомянут в https://bellingcat.gitbook.io/toolkit/more/all-tools/tgstat )
- Поиск «Polysheep»: https://breeds.okstate.edu/sheep/polypay-sheep , https://opensea.io/collection/poly-sheeps
