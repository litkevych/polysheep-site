"""SEO / AI-search layer for the multi-page site build.

For every language it produces a fully pre-rendered page (text baked into the HTML, not only
swapped in by JavaScript), so Google, Bing and AI crawlers that don't run JS see real content:
  /       English (x-default)
  /uk/    Ukrainian
  /ru/    Russian
plus title/description, canonical + hreflang, Open Graph, and schema.org JSON-LD
(ProfessionalService with priced offers, Person, FAQPage), sitemap.xml, robots.txt and llms.txt.
"""
import html, json, re

SITE = 'https://polysheep.studio'
LANGS = ['en', 'uk', 'ru']
PATHS = {'en': '/', 'uk': '/uk/', 'ru': '/ru/'}
OG_LOCALE = {'en': 'en_US', 'uk': 'uk_UA', 'ru': 'ru_RU'}

META = {
    'en': {
        'title': 'Polysheep — website & landing page development from $100 | Olha Litkevych',
        'desc': 'Fast, beautiful websites, landing pages, online stores and Telegram bots from $100. '
                'Web studio of full-stack engineer Olha Litkevych: custom design, 3D, SEO and AI search, multilingual.',
        'name': 'Olha Litkevych', 'job': 'Full-stack engineer',
    },
    'uk': {
        'title': 'Polysheep — розробка сайтів і лендингів від $100 | Ольга Літкевич',
        'desc': 'Швидкі й красиві сайти, лендинги, інтернет-магазини та Telegram-боти від $100. '
                'Веб-студія full-stack інженерки Ольги Літкевич: свій дизайн, 3D, SEO та ШІ-пошук, мультимовність.',
        'name': 'Ольга Літкевич', 'job': 'Full-stack інженерка',
    },
    'ru': {
        'title': 'Polysheep — разработка сайтов и лендингов от $100 | Ольга Литкевич',
        'desc': 'Быстрые и красивые сайты, лендинги, интернет-магазины и Telegram-боты от $100. '
                'Веб-студия full-stack инженера Ольги Литкевич: свой дизайн, 3D, SEO и ИИ-поиск, мультиязычность.',
        'name': 'Ольга Литкевич', 'job': 'Full-stack инженер',
    },
}

SAME_AS = [
    'https://www.linkedin.com/in/olha-litkevych',
    'https://github.com/litkevych',
    'https://www.upwork.com/freelancers/~015fd6aed07d89f899',
    'https://t.me/olha_litkevych',
]

# (name key, description key, price in USD) — prices mirror the pricing section
OFFERS = [('p1n', 'p1d', 100), ('p2n', 'p2d', 200), ('p3n', 'p3d', 350),
          ('p4n', 'p4d', 700), ('p5n', 'p5d', 120), ('p6n', 'p6d', 1500)]


def parse_dict(page):
    """Read the D = {en:{...},uk:{...},ru:{...}} translation object out of page.html."""
    start = page.index('const D = {')
    out, cur = {}, None
    for line in page[start:page.index('\n};', start)].splitlines():
        m = re.match(r'\s*(en|uk|ru):\{', line)
        if m:
            cur = out.setdefault(m.group(1), {})
        if cur is not None:
            for k, v in re.findall(r'(\w+):"((?:[^"\\]|\\.)*)"', line):
                cur[k] = v
    # later overrides: Object.assign(D.en, { ... });
    for m in re.finditer(r'Object\.assign\(D\.(en|uk|ru),\s*\{(.*?)\}\);', page, re.S):
        for k, v in re.findall(r'(\w+):"((?:[^"\\]|\\.)*)"', m.group(2)):
            out.setdefault(m.group(1), {})[k] = v
    return out


def text(s):
    return html.unescape(re.sub(r'<[^>]+>', '', s)).replace('\xa0', ' ').strip()


def prerender(page, d):
    """Bake translated strings into every element that has data-i18n="key"."""
    pat = re.compile(r'(<(\w+)\b[^>]*\bdata-i18n="(\w+)"[^>]*>)(.*?)(</\2>)', re.S)
    return pat.sub(lambda m: m.group(1) + d.get(m.group(3), m.group(4)) + m.group(5), page)


def jsonld(lang, d):
    m = META[lang]
    url = SITE + PATHS[lang]
    service = {
        '@context': 'https://schema.org',
        '@type': 'ProfessionalService',
        '@id': SITE + '/#studio',
        'name': 'Polysheep',
        'url': url,
        'logo': SITE + '/assets/polysheep-mark.svg',
        'image': SITE + '/assets/og.jpg',
        'description': m['desc'],
        'email': 'mailto:litkevych.olha@gmail.com',
        'priceRange': '$100+',
        'areaServed': 'Worldwide',
        'availableLanguage': ['English', 'Ukrainian', 'Russian'],
        'sameAs': SAME_AS,
        'founder': {
            '@type': 'Person', '@id': SITE + '/#olha', 'name': m['name'], 'jobTitle': m['job'],
            'url': SITE, 'sameAs': SAME_AS,
            'knowsAbout': ['Web development', 'Landing pages', 'Angular', 'TypeScript', 'Go',
                           'Three.js', 'SEO', 'AI agents', 'Telegram bots'],
        },
        'hasOfferCatalog': {
            '@type': 'OfferCatalog', 'name': 'Polysheep',
            'itemListElement': [{
                '@type': 'Offer',
                'itemOffered': {'@type': 'Service', 'name': text(d[n]), 'description': text(d[ds])},
                'priceSpecification': {'@type': 'PriceSpecification', 'minPrice': p, 'priceCurrency': 'USD'},
            } for n, ds, p in OFFERS if n in d and ds in d],
        },
    }
    faq = {
        '@context': 'https://schema.org', '@type': 'FAQPage', 'inLanguage': lang,
        'mainEntity': [{'@type': 'Question', 'name': text(d[f'q{i}']),
                        'acceptedAnswer': {'@type': 'Answer', 'text': text(d[f'a{i}'])}}
                       for i in range(1, 9) if f'q{i}' in d and f'a{i}' in d],
    }
    site = {'@context': 'https://schema.org', '@type': 'WebSite', 'name': 'Polysheep', 'url': SITE + '/',
            'inLanguage': ['en', 'uk', 'ru'], 'publisher': {'@id': SITE + '/#studio'}}
    return '\n'.join('<script type="application/ld+json">' + json.dumps(x, ensure_ascii=False) + '</script>'
                     for x in (service, faq, site))


def head_tags(lang, d):
    m = META[lang]
    url = SITE + PATHS[lang]
    alt = ''.join(f'<link rel="alternate" hreflang="{l}" href="{SITE}{PATHS[l]}">' for l in LANGS)
    alt += f'<link rel="alternate" hreflang="x-default" href="{SITE}/">'
    t, ds = html.escape(m['title']), html.escape(m['desc'])
    return (f'<title>{t}</title>\n<meta name="description" content="{ds}">\n'
            f'<link rel="canonical" href="{url}">{alt}\n'
            '<meta name="robots" content="index,follow,max-image-preview:large">\n'
            '<link rel="ard" href="/.well-known/ard.json"><link rel="alternate" type="text/markdown" href="/llms.txt">\n'
            f'<meta property="og:type" content="website"><meta property="og:site_name" content="Polysheep">'
            f'<meta property="og:title" content="{t}"><meta property="og:description" content="{ds}">'
            f'<meta property="og:url" content="{url}"><meta property="og:image" content="{SITE}/assets/og.jpg">'
            '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'
            f'<meta property="og:locale" content="{OG_LOCALE[lang]}">'
            + ''.join(f'<meta property="og:locale:alternate" content="{OG_LOCALE[l]}">' for l in LANGS if l != lang)
            + f'\n<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{t}">'
            f'<meta name="twitter:description" content="{ds}"><meta name="twitter:image" content="{SITE}/assets/og.jpg">\n'
            '<meta name="theme-color" content="#0D0D17">\n'
            "<script>window.__routes={en:'/',uk:'/uk/',ru:'/ru/'}</script>\n"
            + jsonld(lang, d))


def localize(page, lang, D):
    d = D[lang]
    out = prerender(page, d)
    out = re.sub(r'<html lang="[^"]*"', f'<html lang="{lang}" data-page="{lang}"', out, count=1)
    out = re.sub(r'<title>.*?</title>\s*<meta name="description" content="[^"]*">', lambda _: head_tags(lang, d), out, count=1, flags=re.S)
    # the language switch shows the current page as pressed before JS runs
    out = re.sub(r'(<button type="button" data-l="(\w+)" aria-pressed=")(true|false)(")',
                 lambda m: m.group(1) + ('true' if m.group(2) == lang else 'false') + m.group(4), out)
    return out


def sitemap():
    urls = []
    for l in LANGS:
        alts = ''.join(f'<xhtml:link rel="alternate" hreflang="{x}" href="{SITE}{PATHS[x]}"/>' for x in LANGS)
        alts += f'<xhtml:link rel="alternate" hreflang="x-default" href="{SITE}/"/>'
        urls.append(f'  <url><loc>{SITE}{PATHS[l]}</loc>{alts}<changefreq>weekly</changefreq></url>')
    return ('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
            'xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + '\n'.join(urls) + '\n</urlset>\n')


ROBOTS = f"""# Polysheep — everyone is welcome, including AI search and assistant crawlers.
User-agent: *
Allow: /
Disallow: /api/

User-agent: Googlebot
Allow: /
User-agent: Bingbot
Allow: /
User-agent: GPTBot
Allow: /
User-agent: OAI-SearchBot
Allow: /
User-agent: ChatGPT-User
Allow: /
User-agent: ClaudeBot
Allow: /
User-agent: Claude-SearchBot
Allow: /
User-agent: Claude-User
Allow: /
User-agent: PerplexityBot
Allow: /
User-agent: Perplexity-User
Allow: /
User-agent: Google-Extended
Allow: /
User-agent: Applebot
Allow: /
User-agent: Applebot-Extended
Allow: /
User-agent: DuckAssistBot
Allow: /
User-agent: YandexBot
Allow: /

Sitemap: {SITE}/sitemap.xml
Agentmap: {SITE}/.well-known/ard.json
"""


def llms_txt(D):
    e = D['en']
    offers = '\n'.join(f'- {text(e[n])} — {text(e[ds])}: from ${p}' for n, ds, p in OFFERS if n in e)
    faq = '\n'.join(f'- **{text(e[f"q{i}"])}** {text(e[f"a{i}"])}' for i in range(1, 9) if f'q{i}' in e)
    return f"""# Polysheep

> Polysheep (polysheep.studio) is the web studio of Olha Litkevych, a full-stack engineer with 5+ years in product teams. She builds fast, custom-designed websites, landing pages, online stores, web apps and Telegram bots for small and growing businesses, from $100, working solo with AI agents and reviewing every line herself. Sites are multilingual (English, Ukrainian, Russian), SEO- and AI-search-ready, with optional 3D scenes.

## Services and prices
{offers}
- A 3D scene for any package: +$100. Fixed price and timeline after a short brief.

## How it works
- One engineer leads the project personally; AI agents do drafts, Olha reviews every line.
- Concept before development, two rounds of edits included, 30 days of free fixes after launch.
- Stack: Angular, TypeScript, Go, Three.js, Cloudflare; Telegram bots and Mini Apps.

## FAQ
{faq}

## Contact
- Telegram: https://t.me/olha_litkevych
- Email: litkevych.olha@gmail.com
- Upwork: https://www.upwork.com/freelancers/~015fd6aed07d89f899
- LinkedIn: https://www.linkedin.com/in/olha-litkevych
- GitHub: https://github.com/litkevych

## Pages
- [English]({SITE}/)
- [Українська]({SITE}/uk/)
- [Русский]({SITE}/ru/)
"""


def services_jsonld(D):
    """Machine-readable service catalog (schema.org), the same data as on the page."""
    import json as _j
    blocks = jsonld('en', D['en']).split('</script>')
    return _j.dumps(json.loads(blocks[0].split('>', 1)[1]), ensure_ascii=False, indent=2)


def ard_json():
    """Agentic Resource Discovery manifest: tells AI agents where the machine-readable resources are."""
    return json.dumps({
        "specVersion": "0.91",
        "entries": [
            {
                "identifier": "urn:air:polysheep.studio:site:guide",
                "displayName": "Polysheep — studio guide for AI assistants",
                "type": "text/markdown",
                "url": SITE + "/llms.txt",
                "description": "Who Polysheep is, services and prices (from $100), how projects run, FAQ and contacts.",
                "tags": ["web development", "landing pages", "3D websites", "Telegram bots"],
                "representativeQueries": [
                    "who can build a landing page for my small business",
                    "affordable 3D website developer",
                    "how much does a website from Polysheep cost",
                    "web developer for Telegram bots and online stores",
                ],
            },
            {
                "identifier": "urn:air:polysheep.studio:catalog:services",
                "displayName": "Polysheep — services and prices (schema.org)",
                "type": "application/ld+json",
                "url": SITE + "/services.jsonld",
                "description": "ProfessionalService with an OfferCatalog: landing pages, company websites, online stores, Telegram bots, web apps.",
                "capabilities": ["ServiceCatalog", "PriceList"],
                "representativeQueries": [
                    "price of a company website with a blog",
                    "online store development with payments and Google Shopping",
                    "Telegram bot for orders and notifications price",
                ],
            },
        ],
    }, ensure_ascii=False, indent=2)


NOT_FOUND = """<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Not found — Polysheep</title><link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><meta name="robots" content="noindex">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0D0D17;color:#F5F2EB;font:16px/1.5 system-ui,sans-serif;text-align:center}a{color:#9B85FF}</style></head>
<body><div><h1>This sheep wandered off.</h1><p>The page doesn't exist. <a href="/">Back to Polysheep</a></p></div></body></html>
"""
