# International SEO: аудит polysheep.studio (EN / UK / RU)

Дата: 2026-12-08 · Это черновик агента. Код не менялся, всё внедряется только после OK Ольги.
Что проверено: снимок сборки `/private/tmp/claude-501/s/703911240994/scratchpad/before/` (index.html, uk/, ru/, sitemap.xml, _headers),
`tools/seo.py`, `functions/`, документация Google Search Central и Cloudflare Pages.
Уже было проверено до меня, здесь не повторялось: /ru/ и /uk/ отдаются пре-рендером, hreflang взаимный,
переключатель языков сделан на `<button>`, www отвечает 200.

---

## 0. Главное за минуту

| # | Решение | Приоритет |
|---|---|---|
| 1 | EN оставить на `/` как x-default. Переезд на `/en/` не нужен. Но EN-версии сервисных страниц делать вместе с RU и UK (`/landing-page/` и т. д.) | высокий |
| 2 | hreflang писать только кодами языка (`en`, `uk`, `ru`) плюс `x-default`, без регионов | высокий |
| 3 | В кластер входят только равнозначные страницы. Если EN-аналога ещё нет, кластер `uk`↔`ru` без `en`. x-default ставится на EN-аналог, а пока его нет, вообще не ставится | высокий |
| 4 | Переключатель переделать на `<a href hreflang>`, ссылка ведёт на равнозначную страницу. Авто-редиректов по IP или Accept-Language не делать (их сейчас и нет) | высокий |
| 5 | Английские слаги под /ru/ и /uk/ допустимы, решение зафиксировать до запуска. Везде использовать слеш на конце | средний |
| 6 | Исправить локализацию: «вебстудія», AI/ШІ, имя, alt и aria на английском, «Прототип» в футере, длина title и description | высокий |
| 7 | Цены: в схеме остаётся USD. Справа показывать «≈ грн / € / zł» по курсу НБУ или ЕЦБ на дату сборки, с датой и пометкой «ориентировочно» | средний |
| 8 | www → apex через 301 (Cloudflare Redirect Rule) | средний |
| 9 | Google Business Profile: сейчас не подходит (нет точки, куда приходят клиенты). Не регистрировать | инфо |

---

## 1. Стратегия hreflang для новых страниц

### 1.1 EN на `/`: согласна, но с EN-сервисными страницами
- Корень на английском с x-default уже работает, hreflang взаимный. Если перенести EN на `/en/`, придётся делать 301, переписывать hreflang и ждать переиндексации, а пользы для Google от этого нет. Google не определяет язык по URL: «We don't use any code-level language information such as `lang` attributes, or the URL» ([Managing multi-regional sites](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites)).
- Не согласна, что EN-версии сервисных страниц можно отложить. Причины:
  1. EN основной язык сайта. Клиенты из Польши и Германии, которые не говорят по-русски или по-украински, ищут на английском, а польских и немецких страниц нет. Значит, EN это единственный вход для них.
  2. Если есть равнозначная EN-страница, кластер `en/uk/ru + x-default` полный, а x-default указывает на реальный аналог.
  3. Путь: `/landing-page/`, `/business-website/`, `/online-store/`, `/telegram-bot/`, `/web-app/`, `/portfolio/`, `/pricing/` в корне. Слаги те же, что в RU и UK.

### 1.2 Какие alternates указывать
Требование Google: «Each language version must list itself as well as all other language versions», а теги без обратной ссылки игнорируются ([Localized versions](https://developers.google.com/search/docs/specialty/international/localized-versions)).

Правила для генератора (`tools/seo.py`):
1. В кластер входят только равнозначные страницы, то есть та же услуга на другом языке. Нельзя указывать `hreflang="en"` на главную `/`, если EN-аналога `/landing-page/` нет. Это не перевод страницы, и такой сигнал запутывает Google. Документация разрешает, чтобы у разных страниц был разный набор языков: «you can omit some languages on some pages».
2. Каждая страница кластера перечисляет все страницы кластера, включая себя, абсолютными каноническими URL со слешем на конце. Каждая из них отвечает 200 и canonical указывает на саму себя.
3. x-default:
   - EN-аналог есть: `x-default` = EN-страница (`/landing-page/`). Так же сделано на главной.
   - EN-аналога пока нет: x-default не ставить. Это значение нужно, «when no other language/region matches the user's browser setting». Подставлять вместо него RU или UK значит выбирать язык за немца или поляка, и ни один вариант не лучше другого.
   - Не ставить x-default на `/`, если `/` не аналог страницы.
4. Таблица соответствий одна, в коде: `SERVICES = {'landing-page': ['en','uk','ru'], ...}`. Генератор строит из неё head, sitemap и переключатель. Ручных списков быть не должно.

### 1.3 Регионы (`uk-UA`, `ru-UA`, `ru-PL`, `ru-DE`) или только язык
Рекомендация: только язык, `uk` и `ru`.
- Google разрешает язык без региона: «you can specify a language code by itself». Регион без языка не допускается. Код Украины `UA` подходит только как регион, язык при этом `uk`. `hreflang="ua"` будет ошибкой.
- Региональные коды нужны, когда контент для разных стран действительно разный: валюта, условия, адрес. У Polysheep одна RU-страница на все страны. Если поставить `ru-UA`, `ru-PL`, `ru-DE` на один и тот же URL, это технически допустимо, но ничего не добавит. Хуже того, `ru-UA` вместо `ru` отрежет от страницы русскоязычных из остальных стран, если других `ru-*` нет.
- Отдельные страницы под регионы (`/ru-pl/…`) будут почти одинаковыми и попадут под признаки doorway: «pages targeted at specific regions or cities that funnel users to one page» ([Spam policies](https://developers.google.com/search/docs/essentials/spam-policies)). Не делать, как и городские страницы «Сайт в Варшаве / Берлине / Киеве».
- `og:locale` (`ru_RU`, `uk_UA`) Google как гео-сигнал не использует. Можно оставить. Если `ru_RU` не нравится по смыслу, можно сменить на `ru_UA`, на поиск это не влияет.

### 1.4 RU-контент, Россия и аудитория в Украине и ЕС
- hreflang не исключает страны. `ru` показывается всем русскоязычным пользователям Google, в том числе в России, и через hreflang, sitemap или схему это не убрать. Инструмента «таргетинг на страну» в Search Console больше нет (отчёт International targeting выведен из эксплуатации).
- Рекомендация: таргетировать `ru` без региона, а аудиторию задавать содержанием, не разметкой:
  - формулировка в RU-тексте, если Ольга это подтвердит: «Работаю с клиентами из Украины и ЕС». TODO: решение Ольги. Без него ничего не пишется;
  - валюты USD, EUR, UAH, PLN. RUB не указывать;
  - способы оплаты, доступные из Украины и ЕС. TODO: Ольге перечислить реальные способы;
  - Яндекс, VK и RU-каталоги не продвигать. Задача поиск Google.
- Реальный риск небольшой. Доля Google в РФ низкая, и заявки оттуда отсекаются брифом и способом оплаты. Риск для репутации снимается фразой о географии работы.
- Юридический TODO (не юридическая консультация): если Polysheep или Ольга зарегистрированы в Украине (ФОП), стоит сверить ст. 27 Закона «Про забезпечення функціонування української мови як державної» о языке сайтов. В пересказах (DOU, Interfax) с 16.07.2022 требуется стартовая страница на украинском. Сейчас корень на EN, и для пользователей из Украины это может быть вопросом. Нужно проверить текст на zakon.rada.gov.ua. Решать это гео-редиректом нельзя, см. п. 2.3.

---

## 2. Переключатель языков

### 2.1 Сейчас
`<button data-l="uk">` и JS `location.href = ROUTES[...]`. Google: «Generally, Google can only crawl your link if it's an `<a>` HTML element with an `href` attribute» ([Crawlable links](https://developers.google.com/search/docs/crawling-indexing/links-crawlable)). Получается, что языковые версии связаны только hreflang и sitemap, без внутренних ссылок. Google рекомендует «adding hyperlinks to other language versions of a page» ([Managing multi-regional sites](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites)).

### 2.2 Как надо
```html
<nav class="lang" aria-label="Мова / Язык / Language">
  <a href="/landing-page/" hreflang="en" lang="en">EN</a>
  <a href="/uk/landing-page/" hreflang="uk" lang="uk" aria-current="page">УКР</a>
  <a href="/ru/landing-page/" hreflang="ru" lang="ru">РУС</a>
</nav>
```
- Ссылка ведёт на равнозначную страницу текущей, а не на главную языка. Данные берутся из той же таблицы `SERVICES`, что и hreflang.
- Если равнозначной страницы нет (например, EN ещё не готов), ссылка ведёт на главную языка (`/`) с другой подписью, например «EN · home». Битой или «серой» ссылки быть не должно. Тег hreflang в `<head>` в этом случае не ставится.
- Подпись «UA» обозначает страну, а не язык. Лучше «УКР» или «Українська». То же для «RU» → «РУС».
- Внешний вид сохраняется: `.lang a` получает стили `.lang button`, `aria-pressed` меняется на `aria-current="page"`. В `localStorage` выбор можно хранить только как подсказку интерфейсу. На его основе нельзя перенаправлять.

### 2.3 Без авто-редиректа
- Google: «Avoid automatically redirecting» и не перенаправлять «based on what you think the user's language may be» ([Managing multi-regional sites](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites)). Googlebot ходит в основном из США без Accept-Language. При редиректе он не увидит RU и UK.
- Проверено в репозитории: `functions/` содержит только `api/lead.js` и `api/tg-*`, `_redirects` нет, `_headers` без редиректов. В JS при наличии `window.__routes` язык берётся из `data-page`, `localStorage` на редирект не влияет. Сейчас всё правильно, так и оставить.
- Допустимо: ненавязчивая плашка вида «Є українська версія →», которая появляется по `navigator.language`, закрывается и ничего не делает автоматически.

---

## 3. URL-слаги

### 3.1 Английские слаги под /ru/ и /uk/ или транслит
Позиция Google: «Use words in your audience's language in the URL (and, if applicable, transliterated words)» ([URL structure](https://developers.google.com/search/docs/crawling-indexing/url-structure)) и «It's fine to use localized words in the URL». Формально Google склоняется к языку аудитории.

Рекомендация: английские слаги допустимы, план владельца поддерживаю. Причины:
- Слова в URL слабый сигнал по сравнению с title, H1 и текстом, которые будут на RU и UK.
- Один набор слагов на три языка проще поддерживать: таблица соответствий для hreflang и переключателя тривиальна, меньше ошибок при сборке.
- При транслите набора было бы два (`/ru/sozdanie-sajta/` и `/uk/stvorennia-saitu/`), а для запросов вроде «лендинг» RU- и UK-варианты совпали бы и всё равно потребовали отдельного решения. Кириллица в URL при шаринге превращается в `%D0%BB…`.
- Слабое место: при английских слагах теряется небольшое совпадение URL с запросом. Компенсировать текстом H1 и title на языке страницы.
- Решить нужно до запуска. Смена URL после индексации потребует 301 и переиндексации.

Правила слагов: только строчные (Google: «URL handling is case sensitive»), дефис вместо `_`, без `.html`. `portfolio` и `pricing` подходят.

### 3.2 Слеш на конце и Cloudflare Pages
- Pages отдаёт `dir/index.html` по адресу `/dir/`. По документации: «`/about/index.html` will be redirected to `/about/`», «`/contact.html` will be redirected to `/contact`» ([Serving Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/)). Как обрабатывается `/about` без слеша, документация прямо не говорит. На практике Pages отвечает редиректом на `/about/`, но это нужно проверить командой `curl -sI https://polysheep.studio/ru` (ожидается 308 на `/ru/`). TODO.
- Следствие: генерировать страницы как `ru/landing-page/index.html`, а canonical, hreflang, sitemap и все внутренние `<a href>` писать только со слешем на конце. Иначе каждая внутренняя ссылка будет проходить через редирект.
- 404: в корне есть `404.html`, поэтому SPA-fallback отключён и несуществующие URL отдают настоящий 404. Это правильно. Желательно сделать локализованные `uk/404.html` и `ru/404.html`: Pages ищет ближайший 404 вверх по дереву.
- www: сейчас `www.polysheep.studio` отвечает 200, это дубль. Нужен 301 на apex через Cloudflare Redirect Rule или Bulk Redirect. `_redirects` в Pages не умеет перенаправлять между хостами. Canonical частично спасает, но 301 надёжнее. В Search Console использовать Domain property.

---

## 4. Качество локализации (живой текст /uk/ и /ru/)

Пре-рендер совпадает с тем, что подставляет JS: базовый словарь `D` и `Object.assign`-оверрайды в `page.html` дают одинаковый итог, расхождения между HTML и отрендеренным DOM я не нашла.

### 4.1 Общее для UK и RU
1. **«Прототип. Клікніть по овечці…» / «Прототип. Кликните по овечке…»** в футере продакшн-сайта. Подрывает доверие, а это E-E-A-T. Убрать или заменить на нейтральное «Клікніть по овечці — вона підстрибне». Текст `fDemo` («форма запрацює після підключення бота») тоже проверить.
2. **Имя пишется по-разному.** В видимом тексте UK и RU стоит латиница «Olha Litkevych», в title, description и schema `founder.name` кириллица: «Ольга Літкевич» в UK, «Ольга Литкевич» в RU. При этом `@id` `#olha` один и тот же. Получается одна сущность с тремя разными `name`.
   - Рекомендация: в schema `name: "Olha Litkevych"` на всех языках (совпадает с LinkedIn, GitHub и Upwork в `sameAs`) и `alternateName: ["Ольга Літкевич", "Ольга Литкевич"]`.
   - В видимом тексте UK писать «Ольга Літкевич», в RU «Ольга Литкевич», латиницу один раз в скобках в блоке «Про мене». Так совпадёт с title, и правило «schema = видимый контент» будет соблюдено ([SD policies](https://developers.google.com/search/docs/appearance/structured-data/sd-policies)).
3. **alt и aria на английском** на UK и RU: `alt="Olha Litkevych"`, `alt="Olha Litkevych, founder of Polysheep"`, `aria-label="Polysheep home"`, `"Main"`, `"Language"`, `"Chapters"`. Нужно вынести в словарь `D`. Например, UK: «Ольга Літкевич, засновниця Polysheep», RU: «Ольга Литкевич, основательница Polysheep».
4. **AI и ШІ/ИИ вперемешку**: «AI-агентів», «AI-інструментами», но «ШІ-пошук». В RU так же: «AI-агентов» и «ИИ-поиск». Выбрать одно. Для UK и RU в нише веб-студий чаще встречается «ШІ» / «ИИ» в пользовательских текстах и «AI» у разработчиков. TODO: Ольге выбрать и заменить по всему словарю.
5. **title и description длиннее лимитов проекта** (≤ 60 / ≤ 155). UK title «Polysheep — розробка сайтів і лендингів від $100 | Ольга Літкевич» около 65 символов, RU около 67. UK и RU description около 170–175. Варианты:
   - UK: «Розробка сайтів і лендингів від $100 — Polysheep» (≈ 47)
   - RU: «Разработка сайтов и лендингов от $100 — Polysheep» (≈ 49)
6. **Калька с английского** (звучит как машинный перевод):
   - «Гортайте, щоб дослідити» / «Листайте, чтобы исследовать» (Scroll to explore) → «Гортайте далі» / «Листайте ниже»
   - «Ласкаво просимо всередину» / «Добро пожаловать внутрь» (Welcome inside) → «Зазирніть усередину» / «Загляните внутрь»
   - «Докази, а не обіцянки» / «Доказательства, а не обещания» нормально. Но пункт меню «Докази» / «Доказательства» звучит странно → «Роботи» / «Кейсы»
   - «фід Google Shopping», «рев’ю коду», «дашборди», «продакшн» допустимы для B2B, но на страницах для малого бизнеса их стоит пояснять.

### 4.2 Украинский (UK)
| Где | Сейчас | Проблема | Предложение |
|---|---|---|---|
| description | «Веб-студія» | По правопису 2019 года `веб` пишется слитно (вебсайт, вебзастосунок). На сайте при этом уже «вебзастосунок», выходит непоследовательно | «вебстудія». Для поиска это не критично, Google сопоставляет варианты |
| FAQ a3 | «два кола правок» | калька с рус. «два круга правок» | «два раунди правок» / «дві ітерації правок» |
| stat s3 | «оцінка швидкості Google у магазину, який я зробила» | громоздко, «у магазину» читается как русизм | «оцінка Google PageSpeed для магазину, який я зробила» |
| «лендинг» | «Лендинг «Старт»» | По «правилу дев'ятки» после «д» пишется «и», то есть «лендинг» нормативно. В запросах встречается и «лендінг» | Оставить «лендинг» в H1 и title. На странице `/uk/landing-page/` один раз естественно упомянуть «лендінг (landing page, односторінковий сайт)». TODO: проверить спрос в Keyword Planner или GSC, цифры не придумывать |
| «інженерка», «засновниця» | ok | Фемінітиви корректны и последовательны | оставить |
| «строк» | ok | Норма для сроков в договорах | оставить |
| ключевые формулировки | «розробка сайтів» | В UK-запросах часто «створення сайту», «замовити сайт», «сайт під ключ» | На сервисных страницах использовать в H2 и тексте, без переспама. TODO: данные GSC после запуска |

### 4.3 Русский (RU)
| Где | Сейчас | Заметка |
|---|---|---|
| «Full-stack инженер», «Основатель», «Один инженер» | мужской род рядом с «отвечу сама», «я сделала» | Для русского это допустимо. Если нужна последовательность с UK, можно «основательница». Решение Ольги |
| «Стадо AI-агентов» | «стадо» нейтрально, «отара» как в UK звучит образнее | Вопрос стиля, по-русски тоже «отара» |
| «Веб-студия», «веб-приложение» | орфография корректна | ok |
| «в цену входят два круга правок» | естественно | ok |
| Запросы | «разработка сайтов», «создание сайта», «заказать лендинг», «сайт под ключ» | TODO: проверить по GSC и Keyword Planner для UA, PL и DE с языком «русский» |

### 4.4 Валюта в тексте
«$100» в UK и RU понятно. Типографская норма для обоих языков «100 $» или «від 100 USD», но «$100» привычно и встречается в выдаче, менять не обязательно. Главное, чтобы видимый текст, `priceSpecification` и CTA совпадали.

---

## 5. Валюта и гео-сигналы

### 5.1 Цены
Google называет валюту одним из сигналов страны: «local addresses and phone numbers on the pages, the use of local language and currency» ([Managing multi-regional sites](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites)).

Предложение без выдуманных курсов:
1. Базовая цена остаётся в USD. Она в `Offer.priceSpecification.priceCurrency: "USD"`, как сейчас.
2. Рядом показывать мелким шрифтом справочные суммы: «≈ X грн · ≈ Y € · ≈ Z zł · курс на ДД.ММ.ГГГГ».
   - Курс берётся на этапе сборки (`tools/build.py`) из официальных источников: НБУ (`bank.gov.ua/NBUStatService/v1/statdirectory/exchange?json`) для UAH и референсные курсы ЕЦБ (eurofxref-daily.xml) для EUR и PLN. TODO: сверить эндпоинты перед внедрением.
   - Округлять (например, до 10 грн / 5 € / 10 zł), дату курса выводить на странице.
   - Если источник недоступен, сборка не падает, а пересчёт просто не выводится. Последнее значение не подставлять.
   - Пересчитывать при каждой сборке. Рядом подпись «Оплата в USD/EUR, сума фіксується в рахунку» (TODO: формулировку утверждает Ольга по реальным способам оплаты).
3. Пересчёт в schema не добавлять. Структурированные данные должны отражать основную видимую цену, а справочная сумма к ней не относится.
4. Валюту не переключать на клиенте по IP. Googlebot из США увидит другое, чем пользователь.
5. Бизнес-вопрос (TODO, Ольга): для ЕС, возможно, правильнее сделать нативный прайс в EUR (например, «от 100 €»), а не пересчёт. Тогда это будет второй `Offer` с `priceCurrency: "EUR"` и видимая цена в EUR.

### 5.2 Schema: areaServed, контакты
- Сейчас `"areaServed": "Worldwide"` строкой. Это корректно и правдиво для удалённой студии. Если Ольга подтвердит фокус, можно сделать списком:
  ```json
  "areaServed": [{"@type":"Country","name":"Ukraine"},{"@type":"Country","name":"Poland"},{"@type":"Country","name":"Germany"},{"@type":"Place","name":"European Union"}]
  ```
  На ранжирование это заметно не влияет, это уточнение сущности. Указывать только реально обслуживаемые регионы. TODO: решение Ольги.
- `availableLanguage: ["English","Ukrainian","Russian"]` правильно.
- Телефон, адрес и дату рождения не добавлять: в разметке их нет, правило соблюдено. Контакты: email, Telegram и `sameAs` (LinkedIn, GitHub, Upwork, Telegram).
- `ProfessionalService` относится к подтипам LocalBusiness. Без адреса он не даёт rich result, но как описание сущности безвреден, и CLAUDE.md его требует. Оставить.
- `FAQPage`: rich results FAQ Google с 2023 года показывает только авторитетным гос- и медсайтам. Разметка не вредит и совпадает с видимым текстом. Оставить, но не ждать сниппета.
- На новых страницах добавить: `Offer` (или `Service` + `offers`) с ценой пакета из видимого текста, `BreadcrumbList`, `inLanguage` (`"uk"` / `"ru"`). На `/portfolio/` для каждого кейса `CreativeWork` с реальными данными. Отзывов и `AggregateRating` нет и не будет, пока нет реальных одобренных отзывов.

### 5.3 Google Business Profile
- Требования Google: у бизнеса должна быть «physical location that customers can visit» или выезд к клиентам. Виртуальный офис «isn't eligible», service-area бизнес должен «receive customers during its stated hours» ([GBP guidelines](https://support.google.com/business/answer/3038177)).
- Polysheep работает удалённо, без офиса и выездов, а домашний адрес публиковать нельзя. Под требования не подпадает. Регистрировать не нужно: риск блокировки профиля, пользы для органики по запросам вроде «создание сайта» без гео почти нет.
- Вместо этого: согласованные профили в `sameAs` (LinkedIn, Upwork, GitHub, Telegram), каталоги фрилансеров и студий в UA и ЕС с реальными данными (TODO: список, решение Ольги).

---

## 6. Sitemap с xhtml:link для новых страниц

Требования Google ([Localized versions → Sitemap](https://developers.google.com/search/docs/specialty/international/localized-versions)): каждый `<url>` содержит `xhtml:link` на все версии кластера, включая себя. Набор ссылок одинаковый у всех членов кластера.

### 6.1 Кластер с EN (целевой вариант)
```xml
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url>
    <loc>https://polysheep.studio/landing-page/</loc>
    <lastmod>2026-12-15</lastmod>
    <xhtml:link rel="alternate" hreflang="en" href="https://polysheep.studio/landing-page/"/>
    <xhtml:link rel="alternate" hreflang="uk" href="https://polysheep.studio/uk/landing-page/"/>
    <xhtml:link rel="alternate" hreflang="ru" href="https://polysheep.studio/ru/landing-page/"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="https://polysheep.studio/landing-page/"/>
  </url>
  <url>
    <loc>https://polysheep.studio/uk/landing-page/</loc>
    <lastmod>2026-12-15</lastmod>
    <!-- те же 4 xhtml:link -->
  </url>
  <url>
    <loc>https://polysheep.studio/ru/landing-page/</loc>
    <lastmod>2026-12-15</lastmod>
    <!-- те же 4 xhtml:link -->
  </url>
</urlset>
```

### 6.2 Кластер без EN (временный вариант)
```xml
<url>
  <loc>https://polysheep.studio/uk/telegram-bot/</loc>
  <xhtml:link rel="alternate" hreflang="uk" href="https://polysheep.studio/uk/telegram-bot/"/>
  <xhtml:link rel="alternate" hreflang="ru" href="https://polysheep.studio/ru/telegram-bot/"/>
</url>
<url>
  <loc>https://polysheep.studio/ru/telegram-bot/</loc>
  <xhtml:link rel="alternate" hreflang="uk" href="https://polysheep.studio/uk/telegram-bot/"/>
  <xhtml:link rel="alternate" hreflang="ru" href="https://polysheep.studio/ru/telegram-bot/"/>
</url>
```
Без `en` и без `x-default`, пока EN-аналога нет.

### 6.3 Правила генератора
- Sitemap и `<link rel="alternate">` в `<head>` строятся из одной таблицы `SERVICES`, чтобы не расходились. Достаточно одного метода, но если используются оба, они должны совпадать.
- Только канонические URL: https, apex, слеш на конце, статус 200.
- `<changefreq>` (сейчас стоит `weekly`) убрать: Google игнорирует `changefreq` и `priority` ([Build a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)). Вместо него ставить `<lastmod>`, но только реальную дату изменения контента страницы (например, из git log по исходнику), а не дату сборки.
- Страницы `/log/` (еженедельные сводки) добавлять в sitemap после редактуры Ольгой, по одной в неделю. Ежедневный дневник в sitemap не попадает.
- В `robots.txt` должна быть строка `Sitemap: https://polysheep.studio/sitemap.xml` (проверить).

---

## 7. Контент новых страниц: как не попасть под scaled content abuse
- Google относит к scaled content abuse «automated transformations like synonymizing, translating» ([Spam policies](https://developers.google.com/search/docs/essentials/spam-policies)). 21 страница (7 × 3 языка) это немного, но каждую нужно вычитать человеком, а UK и RU писать как локализацию, а не как машинный перевод EN.
- На каждой странице: один H1, в первом абзаце кто, что, цена «от» и контакт, затем что входит в пакет, сроки, ссылка на реальный кейс (`/portfolio/`) и CTA. Внутренние ссылки: услуга ↔ кейс ↔ «Про мене».
- Цифры только реальные: 984 товара, Lighthouse 100 у BikeClub и т. п. Чего нет, помечать TODO.
- Городских и региональных клонов не делать.

---

## TODO для Ольги (решения, которых нет в репозитории)
1. Делать EN-сервисные страницы одновременно с RU и UK (рекомендация: да).
2. Формулировка географии работы на RU и UK («Україна та ЄС»?) и отношение к клиентам из РФ.
3. Нативные цены в EUR или справочный пересчёт; реальные способы оплаты.
4. AI или ШІ/ИИ в текстах; написание имени в видимом тексте.
5. Регистрация (ФОП в Украине?) и проверка ст. 27 закона о языке.
6. `curl -sI https://polysheep.studio/ru` и `/ru/landing-page`: подтвердить 308 на версию со слешем.
7. 301 www → apex в Cloudflare.

## Источники
- Google: [Localized versions (hreflang)](https://developers.google.com/search/docs/specialty/international/localized-versions)
- Google: [Managing multi-regional and multilingual sites](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites)
- Google: [URL structure](https://developers.google.com/search/docs/crawling-indexing/url-structure)
- Google: [Crawlable links](https://developers.google.com/search/docs/crawling-indexing/links-crawlable)
- Google: [Spam policies](https://developers.google.com/search/docs/essentials/spam-policies)
- Google: [Structured data general guidelines](https://developers.google.com/search/docs/appearance/structured-data/sd-policies)
- Google: [Build a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- Google Business Profile: [Guidelines](https://support.google.com/business/answer/3038177)
- Cloudflare: [Serving Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/)
- Закон о языке, ст. 27 (пересказы, первоисточник проверить на zakon.rada.gov.ua): [kodeksy.com.ua](https://kodeksy.com.ua/pro_zabezpechennya_funktsionuvannya_ukrayins_koyi_movi_yak_derzhavnoyi/27.htm), [Interfax](https://interfax.com.ua/news/general/846182.html), [DOU](https://dou.ua/goto/7ZLs)
