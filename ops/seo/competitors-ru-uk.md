# Конкуренты polysheep.studio в Google: RU/UA + Польша, Германия, диаспора в ЕС

Дата сбора: 2026-12-08. Черновик для Ольги, ничего не публиковалось и никуда не отправлялось.

## 0. Как собраны данные (и чего здесь нет)

- **Выдача (SERP)**: Google, открыт в браузере Ольги (Claude in Chrome) с параметрами `hl=ru|uk|pl|de`, `gl=ua|ru|pl|de`, `pws=0`, `num=20`.
  Собраны органические заголовки (h3) и домены рекламы. Важно: Google частично учитывает реальный IP
  (Ольга не в Украине), поэтому выдача приближённая. Позиции внутри топа могут отличаться от «настоящих» киевских или варшавских.
- **Страницы**: скачаны через curl (UA Chrome): title, meta description, H1, H2, schema.org (ld+json), hreflang, объём текста
  (слова видимого текста без script/style, оценка), число `<script>`, TTFB.
  TTFB измерен из одной точки, один замер, это ориентир, а не бенчмарк.
- **Lighthouse** (mobile, по умолчанию, Chromium из Playwright): 5 конкурентов + polysheep.studio/ru/. Один прогон на страницу.
- **Автодополнение**: `suggestqueries.google.com` (client=firefox). Пустой ответ ≠ нулевой спрос: Google часто не подсказывает
  длинные коммерческие фразы. Это сигнал «есть/нет заметного спроса», а не частотность.
- **Нет данных**: частотность запросов (Wordstat/Keyword Planner не использовались), обратные ссылки и трафик
  (нет Ahrefs/Semrush), реальные позиции из нужной страны. Ниже везде «нет данных», где это не наблюдалось.
- **Возраст домена**: whois/RDAP (дата регистрации у регистратора; может означать перерегистрацию, а не возраст сайта).
- artjoker.ua отдаёт Cloudflare-челлендж (403) для curl, поэтому метрики страницы: нет данных.

---

## 1. Кто в выдаче: RU/UA-запросы (gl=ua)

| Запрос | Органика (по порядку) | Реклама |
|---|---|---|
| заказать сайт недорого (ru, ua) | seok.ua/cena-sozdaniya-sajta, **olx.ua** (агрегатор), masterhouse.kiev.ua/price, itforce.ua, my-master.net.ua, isdl.in.ua, limenet.kiev.ua, megasite.ua, hostiq.ua/blog (статья) | нет |
| разработка сайта под ключ (ru, ua) | wezom.com.ua, **freelancehunt.com** (биржа), brainlab.com.ua, webcase.com.ua, yourquery.ua, dforce.com.ua, textum.com.ua, sprava.ua, thedc.studio | нет |
| заказать лендинг (ru, ua) | seok.ua, artjoker.ua, wezom.com.ua, svitli.agency, sitebrivo.com, itforce.ua, ag.marketing, megasite.ua, proficrm.com.ua | нет |
| создание интернет-магазина (ru, ua) | wezom.com.ua, shop-express.ua (SaaS), horoshop.ua (SaaS), senderukraine.com (блог), brander.ua, dilovod.ua (блог), megasite.ua, artbiz.ua | нет |
| сколько стоит создание сайта (ru, ua) | wezom (блог), hostiq.ua (блог), web24.com.ua/price-list, ifish.com.ua, **reddit.com**, seok.ua, itforce.ua (блог), ru.weblium.com (блог), limenet.kiev.ua (блог) | it-deweloper.pl, od-web.site, barbarys.com.ua, u2use.com |
| создание сайта для малого бизнеса (ru, ua) | ru.wix.com, genius.space, appointer.ua, tilda.cc, reddit.com, ru.weblium.com, unihost.com, megasite.ua (информационный интент, конструкторы) | it-deweloper.pl, all-write.ru, u2use.com, od-web.site |
| замовити сайт недорого (uk) | seok.ua, webetalon.com.ua, web24.com.ua, **kabanchik.ua** (маркетплейс), **freelance.ua** (биржа), maxweb.com.ua/price, krakatets.pro, seok.ua (цены), webnauts.pro | studio.weblium.com |
| розробка сайтів під ключ (uk) | seok.ua, webnauts.pro, thedc.studio, mriya-digital.com, wezom.com.ua, thevate-agency.com, itspace.company, brander.ua, equator-studio.com | wezom.com.ua, studio.weblium.com |
| замовити лендінг (uk) | svitli.agency, webnauts.pro, artjoker.ua, fabryka.cc, wezom.com.ua, sprava.ua, webartix.com.ua, seok.ua, kovalweb.com | нет |
| створення інтернет-магазину (uk) | wezom.com.ua, business.diia.gov.ua (гос.), horoshop.ua, uk.wix.com, boostore.pro, fabryka.cc, artjoker.ua (блог), lightseo.com.ua | fnx.com.ua, wezom.com.ua, asper.pro, ua.weblium.com |
| скільки коштує створення сайту (uk) | hostiq.ua (блог), ifish.com.ua, seok.ua, web24.com.ua, kabanchik.ua, webnauts.pro, esfirum.com (блог), webdesignmaxim.com.ua (блог) | нет |

**Для сравнения, gl=ru** («заказать сайт недорого»): youdo.com, bisarts.ru, reg.ru, megagroup.ru, weboptimize.ru, umi.ru, alma-com.ru, globals.ru, kwork.ru.
Это отдельный рынок с ценами в рублях (bisarts.ru: «от 5 000 ₽» … «от 35 000 ₽»; kwork: «от 500 руб.»). Оплата из РФ в USD для студии, вероятно, затруднена (это вывод, не наблюдение).

**Наблюдения по выдаче:**
- RU-запросы с gl=ua дают украинские студии (у них есть RU-версии страниц). Отдельной «русскоязычной» выдачи без географии нет.
- Агрегаторы/маркетплейсы на 1-й странице: olx.ua, kabanchik.ua, freelancehunt.com, freelance.ua (Украина); youdo.com, kwork.ru (РФ); reddit.com (вопросы о цене).
- «Сколько стоит» и «для малого бизнеса» в основном информационные: блоги студий, хостингов (hostiq, unihost) и конструкторы (wix, tilda, weblium).
- Повторяются в нескольких запросах: **seok.ua (7 запросов), wezom.com.ua (8), megasite.ua (5), webnauts.pro (4), itforce.ua (4), web24.com.ua (3), artjoker.ua (3), svitli.agency (2)**.

---

## 2. Разбор страниц конкурентов (Украина)

### 2.1 Мета и структура

| Сайт / URL | Title | H1 | Слов (≈) | Schema.org | hreflang |
|---|---|---|---|---|---|
| seok.ua/landing-page | Заказать лендинг под ключ: разработка и создание Landing Page, цена и стоимость… | Создание лендинга под ключ | 1 680 | Organization, Service, Offer, AggregateOffer, FAQPage, Person, BreadcrumbList | ru-UA, uk-UA |
| wezom.com.ua/landing-page | Разработка лендинга под ключ для бизнеса: заказать лендинг \| Wezom | Разработка лендинга | 2 300 | LocalBusiness, FAQPage, Organization, BreadcrumbList | ru, uk |
| svitli.agency/ru/sozdanie-landing-page/ | Заказать лендинг - создание и разработка landing page под ключ ᐉ Цена… | Создание и разработка Landing page | 3 020 | FAQPage, WebPage, WebSite | en, ru, uk |
| itforce.ua/ru/razrabotka-sayta/landing-page/ | Заказать разработку лендинга под ключ \| Цена от $1500 | Разработка Landing Page под ключ | 2 060 | LocalBusiness, Service, Offer, OfferCatalog, AggregateRating | en, ru, uk |
| megasite.ua/landing-page | Разработка Landing Page – MEGASITE \| Лэндинги под ключ | Разработка Landing Page | 2 450 | LocalBusiness, Service, FAQPage | en, ru, uk |
| webnauts.pro/uk/sozdanie-saytov/ | Створення сайтів під ключ — Розробка сайтів 2026 | Створення сайтів під ключ | 3 990 | Organization, WebPage | en, ru, uk |
| dforce.com.ua/ru/services/website-development/ | Разработка сайта под ключ от 16 900 грн, за 2-5 дней \| DForce | Разработка сайта под ключ | 990 | Service, Offer, AggregateOffer, FAQPage, AggregateRating, Review | en, ru-UA, uk |
| web24.com.ua/price-list/ | Прайс лист - Разработка Сайтов в Киеве \| Студия WEB24 | Прайс лист | 2 790 | Organization, WebPage | ru, uk |
| maxweb.com.ua/price | Скільки коштує сайт у 2026 — ціни від 15 000 грн \| MaxWeb | Скільки коштує сайт: ціни на розробку у 2026 році | 2 600 | ProfessionalService, Offer, OfferCatalog, FAQPage | en, pl, uk |
| webdesignmaxim.com.ua/blog/skilky-koshtuie-sait | Скільки коштує сайт у 2026 році — ціни від $150 | Скільки коштує сайт у 2026 році… | 2 010 | BlogPosting, Person | en, ru, uk |
| lightseo.com.ua/online-stores/ | Створення інтернет-магазину під ключ від $420 \| LightSEO | Створення інтернет-магазину під вашу задачу і бюджет | 2 290 | ProfessionalService, FAQPage, CollectionPage | en, ru, uk, ro-MD, ru-MD, sk |
| equator-studio.com/rozrobka-saytiv | Розробка сайтів під ключ у Києві — від 10 000 грн \| Equator | Розробка сайтів з довічною гарантією | 820 | ProfessionalService, AggregateOffer, AggregateRating | нет |
| fabryka.cc/lendinh | Лендінг ціна від 8 000 грн - розробка лендінг сторінки Львів | Розробка Landing page | 410 | нет | нет |
| masterhouse.kiev.ua/price/ | Цены на сайты. Заказать сайт недорого Вы можете у MasterHouse | (то же) | 1 270 | нет | нет |
| webetalon.com.ua/ | Створення сайтів у Львові від 5000 гривень \| WebEtalon | Створення сайтів у Львові… | 1 460 | нет | ru |
| artjoker.ua/ru/uslugi/lending/ | нет данных (Cloudflare) | нет данных | нет данных | нет данных | нет данных |

**Секции** (по H2 и ключевым словам в тексте). Почти у всех: цены или пакеты, этапы, кейсы/портфолио, FAQ, форма.
Отзывы: seok, wezom, svitli, megasite, webnauts, equator, web24. Гарантия: wezom, svitli, megasite (equator: «довічна гарантія» в description).
Калькулятор: itforce, web24, maxweb (fabryka заявляет калькулятор в description).
Цена в title: itforce, dforce, maxweb, equator, fabryka, webetalon, webdesignmaxim, lightseo.

### 2.2 Цены, как они указаны на страницах

| Сайт | Лендинг | Сайт / корпоративный | Магазин | Прочее |
|---|---|---|---|---|
| seok.ua | STARTUP 1 200 €, PLUS 1 980 €, PRO 3 000 € (2–5 недель) | нет данных | нет данных | — |
| wezom.com.ua | «от $1 000» базово, «$3 000–$8 000+» под ключ | нет данных | нет данных | — |
| svitli.agency | шаблон «до 1000$», уникальный «1500$–2500$», + страница «2000$–3500$» | — | — | — |
| itforce.ua | от $1 500 / от $2 500 / от $3 500 | от $1 500 (title главной) | — | — |
| megasite.ua | цены не указаны («свяжитесь с менеджером») | — | — | — |
| webnauts.pro | от $800 и выше (также 30 000–190 000 грн) | от $1 000–$5 000 | — | — |
| dforce.com.ua | от $375 (≈16 900 грн), 2–5 дней | корп./каталог от $750 (≈33 800 грн) | — | от $1 500 / $3 000 / $6 000; Telegram-бот от 33 800 грн (по title в выдаче) |
| web24.com.ua | от 5 000–10 000 грн (по таблице) | 15 000–48 000 грн | от 32 000–48 000 грн | — |
| maxweb.com.ua | от 15 000 грн | визитка от 20 000, корп. от 40 000 грн | от 55 000 грн (в тексте) | отдельно цены «Польша: от 2 400 / 3 200 zł» и «ЄС: от 1 500 / 2 500 / 5 000 €» |
| webdesignmaxim.com.ua | от $150 | бизнес-сайт от $300 | от $300 | — |
| lightseo.com.ua | — | — | готовые решения от $420, под ключ от $500…$1 500 | — |
| equator-studio.com | от 10 000 грн | от 30 000 грн | от 35 000 грн | индивидуально $1 500 |
| fabryka.cc | от 8 000 / 13 000 / 26 000 грн | — | — | — |
| webetalon.com.ua | — | визитка 7 000 грн, бизнес от 7 500 грн, каталог от 10 000 грн | — | — |
| masterhouse.kiev.ua | — | корп. сайт 500 / 700 / 1 500 грн (шаблоны) | 1 000 / 1 900 / 2 900 грн | — |
| kabanchik.ua (сниппет) | — | — | — | «Создание телеграм ботов: 3500 грн» |

**Вывод по ценам.** Студии из топа (seok, wezom, svitli, itforce) начинают лендинг с $1 000–1 500 / 1 200 €.
Нижний сегмент: dforce $375, webdesignmaxim $150, fabryka 8 000 грн, webetalon 7 000 грн, masterhouse от 500 грн за шаблон.
Polysheep (лендинг от $100 / $200, сайт $350, магазин $700, бот $120) по цене ниже почти всех студий из топа.
Дешевле только шаблонщики вроде masterhouse и предложения на маркетплейсах.

### 2.3 Скорость

| Страница | HTML (байт, распак.) | `<script>` всего / внешних | TTFB, с | Lighthouse mobile Perf | LCP | TBT | Вес страницы |
|---|---|---|---|---|---|---|---|
| seok.ua/landing-page | 293 436 | 46 / 20 | 0,37 | **42** | 10,1 s | 2 200 ms | 3 121 KiB |
| wezom.com.ua/landing-page | 920 174 | 63 / 51 | 1,60 | **71** | 4,2 s | 530 ms | 1 478 KiB |
| webnauts.pro/uk/sozdanie-saytov/ | 327 110 | 47 / 34 | 1,57 | **49** | 18,1 s | 810 ms | 6 123 KiB |
| dforce.com.ua/ru/…/website-development/ | 99 265 | 8 / 1 | 0,53 | **73** | 1,3 s | 1 540 ms | 524 KiB |
| gorshtein.digital (DE, для сравнения) | 152 928 | 20 / 14 | 0,29 | **99** | 1,1 s | 130 ms | 633 KiB |
| **polysheep.studio/ru/** | — | — | 0,35 | **69** | 2,0 s | 1 880 ms | 796 KiB |
| svitli.agency | 269 765 | 42 / 30 | 1,28 | нет данных | | | |
| itforce.ua | 269 469 | 29 / 11 | 1,04 | нет данных | | | |
| megasite.ua | 203 101 | 21 / 5 | 1,30 | нет данных | | | |
| web24.com.ua | 84 700 | 16 / 5 | 0,74 | нет данных | | | |
| maxweb.com.ua | 79 364 | 6 / 1 | 0,18 | нет данных | | | |
| lightseo.com.ua | 157 937 | 14 / 4 | 0,38 | нет данных | | | |
| equator-studio.com | 211 112 | 21 / 9 | 0,43 | нет данных | | | |

Лидеры выдачи не быстрые: seok 42, webnauts 49 (LCP 10–18 с). Скорость не главный фактор их позиций.
**Polysheep/ru/ сейчас 69 (TBT 1,88 с).** Это не лучше, чем у dforce или wezom.
Аргумент «быстрые сайты» пока нельзя доказывать на собственном сайте. Нужна оптимизация (вероятно, 3D/JS на главном потоке; причину не проверял).

### 2.4 Возраст доменов (дата регистрации у регистратора)

| Домен | Создан |
|---|---|
| wezom.com.ua | 2001-08-16 |
| web24.com.ua | 2017-03-01 |
| itforce.ua | 2018-01-16 |
| webnauts.pro | 2018-06-27 |
| lightseo.com.ua | 2018-10-18 |
| dforce.com.ua | 2020-10-18 |
| megasite.ua | 2021-08-18 |
| equator-studio.com | 2022-04-22 |
| svitli.agency | 2023-02-21 |
| webdesignmaxim.com.ua | 2024-07-17 |
| maxweb.com.ua | 2024-08-25 |
| seok.ua | 2024-11-11 (возможна перерегистрация, история сайта: нет данных) |
| polysheep.studio | RDAP показывает регистрацию 2026-12-07 (стоит проверить у регистратора) |

Обратные ссылки: **нет данных** (Ahrefs/Semrush не использовались).
Видимые сигналы авторитета: «Рейтинг IT-компаний Украины 2024» (megasite), сертификаты и бейджи агентств (itforce),
«400+ проєктів» (equator, заявлено ими), блоки «Наши клиенты» / логотипы (wezom, megasite, itforce).

### 2.5 Почему они, вероятно, ранжируются (только наблюдаемое)

1. **Точное вхождение запроса** в title + H1 + URL: «заказать лендинг под ключ», «розробка сайтів під ключ». Это у всех из топа без исключений.
2. **Отдельная страница под каждую услугу** (лендинг / сайт / магазин / бот / цены) и под каждый язык (ru + uk). Ни у кого из топа нет «всё на одной странице».
3. **Объём**: 1 500–4 000 слов на коммерческой странице (wezom, svitli, itforce, megasite, webnauts) с SEO-блоком внизу: «Что такое лендинг», «Для каких бизнесов».
4. **Широкая разметка**: FAQPage почти у всех. Service/Offer/AggregateOffer у seok, itforce, dforce, maxweb. AggregateRating у itforce, dforce, equator.
5. **Отдельные страницы «цены / скільки коштує»**, которые забирают информационные запросы (seok, web24, maxweb, ifish, webdesignmaxim, hostiq).
6. **Возраст и бренд** (wezom 2001) для части топа. Но есть молодые домены 2024 года (seok.ua, maxweb, webdesignmaxim), то есть войти можно.
7. Гео-якорь «Киев/Львов/Харьков» в title (limenet, web24, brainlab, webetalon, fabryka, equator, thedc).

### 2.6 Сильные и слабые стороны (сводно)

| Сайт | Сильное | Слабое |
|---|---|---|
| seok.ua | присутствует в 7 из 11 запросов; цены прямо в топе страницы; ru-UA/uk-UA; богатая разметка | Perf 42, LCP 10 с, 3 MB; цены в € при украинской аудитории |
| wezom.com.ua | возраст, бренд, страницы под всё, реклама | дорого ($1 000–8 000+); 51 внешний скрипт, HTML 900 KB |
| svitli.agency | 3 000 слов, вилки цен в $, FAQ | 30 внешних скриптов; TTFB 1,3 с |
| itforce.ua | цена в title, 3 пакета, калькулятор, рейтинг | лендинг от $1 500, «водяной» SEO-текст (H2 «Заказать лендинг пейдж – значит получить идеальный маркетинг») |
| megasite.ua | рейтинг, кейсы, FAQ | цены не опубликованы |
| webnauts.pro | 4 000 слов, все языки | Perf 49, LCP 18 с, 6 MB |
| dforce.com.ua | фикс-цены в $ и грн, срок 2–5 дней в title, лучшая разметка в выборке | TBT 1,5 с |
| maxweb / webdesignmaxim | молодые домены 2024 года в топе за счёт статей «скільки коштує сайт у 2026» | информационный контент, а не студия с портфолио (по наблюдению за структурой) |
| masterhouse / my-master | «недорого» в title/H1 | нет разметки или слабая; шаблоны |

---

## 3. Рынки: Польша, Германия, диаспора RU/UA в ЕС

### 3.1 Выдача

| Запрос (hl, gl) | Органика | Реклама |
|---|---|---|
| сайт для бизнеса в Польше (ru, pl) | biznes.gov.pl, miabiznes.pl/ru, uniconsulting.group, pl.wix.com, gov.pl, **allready.pl/ru/sozdanie-saita-polsha**, **digi-way.pl/ru**, franchising.pl, **mx-studio.pl/ru** | growthinsider.pl, idosell.com |
| создание сайта в польше (ru, pl) | mx-studio.pl, digi-way.pl, extraweb.agency, mediapower.pl, seo-studio.pl, flagma.pl (агрегатор), zeninweb.com, growthinsider.pl, bcweb.pl | growthinsider.pl, mx-studio.pl, od-web.site, dastumweb.com |
| створення сайту Польща (uk, pl) | digi-way.pl/uk, martondesign.pl/uk, help-context.com, seo-studio.pl/ua, mx-studio.pl/ru, byshep.com, extraweb.agency, flagma.pl, mediapower.pl/ru | webtom.pl, storm-media.company, home.pl, seo-smm.com.ua |
| разработка сайта Германия (ru, de) | d1ma.de/ru, 2penguins.eu, maria-web.de, gorshtein.digital, nikmade.com, tourdesignstudio.de, capitan.media, remstroycom.net, dewebseite.eu | megasite.ua, yusmpgroup.ru, inclick.agency, od-web.site |
| веб-студия Берлин русскоязычная (ru, de) | rusorg.de (каталог), berlin24.ru (каталог), webdelo.de, workspace.ru/berlin, comreparatur.de, adpunkt.de, impossible-studio.com | нет |
| сайт для бізнесу в Німеччині (uk, de) | helfano.de/uk, existenzgruendungsportal.de, neo-creation.de/ua, …, nikmade.com, kakadoo-stu.de («от 650») | нет |
| strona internetowa tania (pl, pl) — справочно | home.pl, tworzymystronywww.cba.pl, av-net.pl, thestory.is, … | home.pl, simply.com, webador.pl, pl.wix.com |
| Webseite erstellen lassen günstig (de, de) — справочно | ionos.de, lisakoch.de, meinekleinewebsite.com, jimdo, squarespace, dives-consulting.de, … | alber-marketing.com, heise-homepages.de, space-rocket-berlin.de, maasolutionsstudio.de |

Наблюдение: украинские студии (megasite.ua, seo-smm.com.ua) и od-web.site уже покупают рекламу по RU/UA-запросам для Германии и Польши. Значит, кто-то считает этот трафик окупаемым (это вывод).

### 3.2 Страницы и цены (EU)

| Сайт | Title / позиционирование | Цены на странице | Schema | hreflang | Слов | Домен создан |
|---|---|---|---|---|---|---|
| allready.pl/ru/sozdanie-saita-polsha | «Создание сайта в Польше — для бизнеса, на русском»; «общаемся по-русски, сайт на польском, русском и английском, от 7 дней, фактура VAT» | от 999 zł, 1 499 zł, от 2 999 zł, от 6 999 zł; поддержка от 199 zł | ProfessionalService, FAQPage | нет | 890 | 2025-04-11 |
| digi-way.pl/uk/stvorennya-saitiv/ | «Створення сайтів для бізнесу в Європі» | від 600 €, від 1 000 €, від 2 000 €; EN: from 1 000 / 2 490 / 3 990 € | Organization, FAQPage | en, pl, ru, uk | 1 310 | 2025-09-18 |
| mx-studio.pl/ru/oferta/sozdanie-saytov | «Создание сайтов в Варшаве от 1 200 zł» | от 1 200 zł, от 2 500 zł, от 6 000 zł, … до от 60 000 zł (нетто) | ProfessionalService, AggregateRating, FAQPage | en, pl, ru, uk | 1 400 | 2017-01-01 |
| martondesign.pl/uk/tsiny/ | «Прозорі ціни в злотих… для українських підприємців у Польщі: JDG і sp. z o.o.» | від 800 zł, від 1 500 zł, від 4 000 zł, 9 800 zł, 17 500 zł; EN: from €190…€1 200 | ProfessionalService | de, en, pl, uk | 590 | 2015-02-26 |
| gorshtein.digital/sozdanie-sajtov-v-germanii | «Сайты под ключ в Германии — от €550, на русском»; GDPR | от €240, от €400, от €550, от €890 | ProfessionalService, Person, Offer, OfferCatalog, FAQPage | en, ru | 750 | 2025-06-28 |
| d1ma.de/ru | «Создание сайтов в Германии на русском»; соло-разработчик из Касселя | до 10 страниц 1 800 € нетто | LocalBusiness, Person, Service, FAQPage | de, ru | 1 090 | нет данных (.de whois без даты) |
| maria-web.de | «Создание сайтов в Германии» | от 280 €, от 700 € | Organization | нет | 1 070 | нет данных |
| 2penguins.eu/ru/… | «Разработка сайтов в Германии» | не указаны | Organization | нет | 560 | нет данных |
| kakadoo-stu.de (сниппет) | «Создание сайтов в Германии для бизнеса от 650» | от 650 (валюта в сниппете не видна) | нет данных | нет данных | нет данных | нет данных |
| av-net.pl (PL, справочно) | «Tanie strony www od 600 zł netto» | 600 / 800 / 1 200 zł netto | Organization | — | 710 | — |
| tworzymystronywww.cba.pl (PL) | «od 149 zł» | 149 / 299 zł | нет | — | 1 150 | — |
| dives-consulting.de (DE, справочно) | «Festpreis € 599» | 399,99 € / 599,99 € / 799,99 € | Organization | — | 1 290 | — |
| meinekleinewebsite.com (DE) | «Schon ab 500,00 €» | 800 / 1 300 / 1 600 / 2 300 €, Ab 1 250 / 1 750 / 2 700 € | LocalBusiness, Offer | — | 3 600 | — |

Lighthouse gorshtein.digital: **99** (LCP 1,1 с). Это пример ровно той позиции, на которую претендует Polysheep:
соло, русский язык, фикс-цены, FAQ и Offer-разметка, домен 2025 года.

### 3.3 Автодополнение Google (наличие подсказок)

| Префикс (hl, gl) | Подсказки |
|---|---|
| создание сайта в (ru, pl) / (ru, de) | есть «создание сайта **в германии**» (а также Ташкент, Алматы, Астана, Брест). Польши нет |
| создание сайта германия / разработка сайта германия (ru, de) | подсказывается сама фраза |
| создание сайта польша, сайт для бизнеса в польше, создание сайта в польше, веб студия польша (ru, pl) | пусто |
| створення сайту польща / у польщі / розробка сайтів польща (uk, pl) | пусто |
| створення сайту німеччина / сайтів у німеччині (uk, de) | пусто |
| создание сайта в европе / европа (ru, de) | пусто |
| сайт в польше / сайт в германии (ru) | только авто, знакомства, объявления (не услуги) |
| разработка сайта (ru, pl) | Минск, Алматы, Ташкент, Астана, Бишкек, «с помощью ии» |
| замовити сайт (uk, ua) | під ключ, львів, вінниця, wordpress, візитку ціна, інтернет магазин, лендінг, на opencart |
| замовити лендінг (uk, ua) | ціна, під ключ, пейдж |
| заказать лендинг (ru, ua) | пусто |
| заказать сайт (ru, ua) | киев, украина, алматы |
| скільки коштує сайт (uk, ua) | під ключ, візитка, інтернет магазину, для клініки, на хорошоп… |
| сколько стоит сайт (ru, ua) | на тильде, визитка, в месяц, интернет магазина, одностраничник… |
| створення інтернет магазину (uk, ua) | ціна, під ключ, львів, з нуля, вартість… |
| заказать телеграм бот (ru, ua) / замовити телеграм бот (uk) | заказать телеграм бота, заказать чат бота телеграм / замовити телеграм бота |
| создание сайта (ru, ru) / создание интернет магазина (ru, ua) | «с помощью ии», «через chatgpt», «с помощью ии бесплатно» |
| website erstellen lassen (de) | günstig, festpreis, freelancer, ki, berlin, hamburg |
| strona internetowa (pl) | cena, koszt, dla firmy, ai |

Частотность: **нет данных**. По подсказкам видно: украиноязычный спрос по Украине выражен лучше русскоязычного
(у «замовити лендінг» есть хвосты, у «заказать лендинг» пусто). RU-запросы про Германию заметнее, чем про Польшу.
UA-запросы про Польшу и Германию подсказок не дают. При этом SERP по ним существует и в нём есть специализированные студии.

### 3.4 Рынки: приоритет

| Рынок | Кто в топе | Ценовой уровень на страницах | Сигнал спроса | Конкуренция | Вердикт |
|---|---|---|---|---|---|
| **Украина (UA-язык)** | seok, wezom, webnauts, svitli, artjoker, equator, web24 + kabanchik, freelance.ua | студии $800–$3 500 за лендинг; низ рынка 7 000–15 000 грн, $150–$375 | подсказки с хвостами («ціна», «під ключ», город) | высокая: 9–10 студий, возраст до 25 лет, плюс маркетплейсы | Широкие запросы нереальны за 3–6 мес. Хвосты («лендінг ціна $», «Telegram бот ціна», «сайт для [ниши]») реальны. Цена $100–$350 сильно ниже студий, но платёжеспособность и валюта: нет данных |
| **Украина (RU-язык)** | те же студии (RU-версии) | то же | подсказки слабее, чем у UA | высокая | Вторично после UA. RU-страница нужна, но запросы делят те же игроки |
| **Россия (gl=ru)** | youdo, kwork, reg.ru, megagroup, bisarts | от 500 руб. (kwork), 5 000–35 000 ₽ (bisarts) | подсказки есть («с помощью ии») | очень высокая, низкие цены | Не приоритет: рублёвые цены ниже USD-прайса Polysheep, приём оплаты: нет данных |
| **Польша, RU/UA-аудитория** | allready.pl, digi-way.pl, mx-studio.pl, martondesign.pl, extraweb, mediapower, seo-studio.pl, growthinsider | 800–2 999 zł старт; digi-way от 600 €; рынок PL «tanie» 149–1 200 zł | подсказок нет; SERP узкоспециализированный; есть реклама | средняя: 6–8 нишевых студий, часть доменов 2025 года (allready, digi-way) | **Перспективно**: молодые домены уже в топе, цены в zł/€ кратно выше $100–$350. Но нужна посадочная под Польшу (фактура VAT, польский язык сайта, RODO). Наличие фактуры у Ольги: TODO |
| **Германия, RU/UA-аудитория** | d1ma.de, gorshtein.digital, maria-web.de, 2penguins.eu, nikmade, kakadoo-stu, helfano (UA), neo-creation (UA) | от €240–550 (gorshtein), €650 (kakadoo), €700 (maria-web), €1 800 (d1ma) | есть подсказка «создание сайта в германии» | средняя; соло-конкуренты (gorshtein, d1ma) с хорошей техникой (Perf 99) | **Перспективно**, наибольший разрыв цен ($100–$350 против €550–1 800). Но немецкий B2B ждёт Impressum, DSGVO, тексты на немецком, Rechnung. Что из этого Ольга может закрыть: TODO |
| **Германия/Польша, местные языки** | ionos, wix, jimdo, местные студии | DE €399–2 700; PL 149–1 200 zł | подсказки сильные («günstig», «festpreis», «cena») | очень высокая + конструкторы | Не для SEO в ближайшие 6 мес. Только как справка о ценах |
| **«Европа» без страны** | нет данных | — | подсказок нет | — | Запросы без страны не ищут; таргетировать по стране |

**Итог по рынкам (по наблюдаемым данным):**
1. **RU/UA-диаспора в Германии** — 1-й приоритет. Подсказка в Google есть, топ занят соло и небольшими студиями (не гигантами), цены €550–1 800.
2. **RU/UA-диаспора в Польше** — 2-й приоритет. Топ из нишевых студий, два домена 2025 года уже ранжируются, цены от 999–1 500 zł.
3. **Украина (UA)** — 3-й приоритет для SEO: только длинные хвосты и Telegram-боты. Плюс прямые продажи (Upwork, Telegram), не SEO.
4. Россия и местноязычные DE/PL — не приоритет на 3–6 мес.

Оговорка: частотности нет. Порядок держится на подсказках, составе топа и разнице цен, а не на объёмах.
До решения о вложениях стоит снять частотность в Google Keyword Planner или Search Console после индексации.

---

## 4. Как Polysheep может конкурировать (реалистично)

### 4.1 Текущее положение (наблюдение)
- /ru/ и /uk/: по одной странице на ~660 слов. Title уже коммерческий («разработка сайтов и лендингов от $100»).
- **H1 и H2 без ключей**: «Ваш бизнес заслуживает «вау». Я это умею.», «Один инженер. Стадо AI-агентов.». У всех конкурентов H1 = запрос.
- Разметка хорошая: ProfessionalService, Person, Offer/OfferCatalog/PriceSpecification, FAQPage, hreflang en/ru/uk/x-default.
- Lighthouse mobile /ru/: Perf 69, TBT 1,88 с.
- Отзывов нет, 3 реальных кейса, домен новый.

### 4.2 Какие запросы реальны

| Реально за 3–6 месяцев (при отдельных страницах и 1–2 упоминаниях на внешних площадках) | Нереально за 3–6 месяцев |
|---|---|
| «создание сайтов в Германии на русском», «сайт под ключ Германия цена в евро/долларах» | «разработка сайта под ключ», «розробка сайтів під ключ» |
| «создание сайта в Польше на русском / українською», «сайт для JDG» | «заказать лендинг», «замовити лендінг» |
| «замовити телеграм бота ціна», «telegram mini app разработка» (в SERP маркетплейсы и мало узких страниц; объём: нет данных) | «создание интернет-магазина» / «створення інтернет-магазину» (SaaS, wezom, diia.gov.ua) |
| «лендінг за $100 / $200», «сайт за $350 фиксированная цена» (узкие ценовые хвосты) | «заказать сайт недорого» (маркетплейсы olx, kabanchik + старые студии) |
| «сайт для [ниша]» из подсказок: «сайт для клініки», «для фотографа», «для юридической компании», «для строительной компании» | «сколько стоит создание сайта» как head-запрос (hostiq, wezom-блог, reddit), но статья-калькулятор может попасть в хвосты |
| «создание сайта с помощью ии» (подсказки есть в ru/ua, интент смешанный, часть самостоятельная) | всё, что требует отзывов, рейтингов и возраста |

### 4.3 Пробелы, которые оставляют конкуренты
1. **Фикс-цена в USD в title + что входит.** В топе фикс в $ есть только у dforce и itforce, и они начинают с $375 и $1 500. Ниже $300 с портфолио только webdesignmaxim (это блог).
2. **Скорость.** Лидеры seok (42) и webnauts (49) медленные, LCP 10–18 с. Но преимущество засчитается, только если свой сайт будет 90+. Сейчас 69.
3. **Мультиязычность для диаспоры.** Немецкие RU-страницы (d1ma, gorshtein) не дают UA, а польские не дают DE. Комбинация «один исполнитель, RU/UA/EN, клиенты в PL и DE, оплата в USD/EUR» в выдаче не встречена.
4. **AI-поиск и llms.txt.** Ни у одного из 30 страниц не смотрел llms.txt (нет данных). Блоки «отвечаем на вопрос» в начале страницы у топа отсутствуют, SEO-текст спрятан внизу.
5. **Telegram-боты и Mini Apps.** Узких студийных страниц мало (seok, dforce от 33 800 грн, netpeak). Маркетплейс показывает «3500 грн». Цена $120 + Mini App с оплатой в Stars заметно отличаются от остальных.
6. **Честный срок + владение кодом.** mx-studio выносит «Сайт принадлежит вам» в H2, dforce пишет «2–5 дней» в title. Это работает, и в 3 кейсах это можно доказать.

### 4.4 Что сделать (по порядку)
1. Разделить одностраничники на страницы услуг для каждого языка: `/ru/landing/`, `/ru/internet-magazin/`, `/ru/telegram-bot/`, `/ru/ceny/` (и uk-аналоги). Каждая страница: H1 = запрос, цена в title, 800–1 500 слов **полезного** текста: что входит, сроки, FAQ, кейс.
2. Две геостраницы: «Сайт для бизнеса в Германии — на русском/українською» и «…в Польше». Цена в USD **и** ориентир в EUR/PLN, честно о налоговых документах (TODO: фактура/Rechnung, Impressum, RODO/DSGVO, что реально может предоставить Ольга).
3. Довести Lighthouse mobile до 90+ (TBT 1,88 с → < 200 мс), только после этого использовать скорость как аргумент. Можно показать замеры конкурентов без имён.
4. H1/H2 переписать с ключом, сохранив голос: например «Разработка сайтов и лендингов от $100. Я это умею.»
5. Отзывы: собрать первые реальные отзывы по 3 кейсам (только реальные). AggregateRating не добавлять, пока отзывов нет.
6. Внешние сигналы: профили в каталогах из выдачи (rusorg.de, berlin24.ru, workspace.ru, flagma.pl, kabanchik.ua, freelancehunt). Без покупки ссылок. Решение и регистрация за Ольгой.
7. Search Console: через 4–6 недель снять реальные показы, только потом решать по рынкам.

### 4.5 Чего НЕ копировать
- Длинный «водяной» SEO-текст в конце страницы (itforce: «Заказать лендинг пейдж – значит получить идеальный маркетинг»; svitli «Что такое Landing Page…»). Это противоречит голосу «kind premium» и рискует нарваться на helpful content.
- Массовые гео-дубли «создание сайтов в [город]» (brainlab, limenet и др.). Делать только для реальных рынков (DE, PL), не для десятков городов.
- Фейковые или недоказуемые счётчики («400+ проектов», «рейтинг №…») и AggregateRating без реальных отзывов.
- Эмодзи-спам в description (svitli ⭐⚡️⏩✅☝, 2penguins ✅☎️).
- Тяжёлые страницы на 3–6 MB с 30–50 сторонними скриптами (wezom, webnauts, svitli).
- Цену «от 500 грн за шаблон» (masterhouse): у Polysheep другое позиционирование, не демпинг.
- Скрытые цены «свяжитесь с менеджером» (megasite): прозрачность и есть преимущество.

---

## 5. TODO (недостающие факты)
- TODO: частотность ключей по UA / PL / DE (Keyword Planner или Search Console).
- TODO: обратные ссылки конкурентов (нужен Ahrefs/Semrush или бесплатный аналог).
- TODO: может ли Ольга выставлять фактуру/Rechnung для клиентов в PL/DE; кто пишет тексты на польском и немецком.
- TODO: проверить дату регистрации polysheep.studio у регистратора (RDAP показал 2026-12-07).
- TODO: метрики artjoker.ua (страница закрыта Cloudflare для curl).
- TODO: выдача из реальной геолокации UA/PL/DE (VPN или Search Console), сейчас снято с параметрами gl/hl.
