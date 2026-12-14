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
        'title': 'Polysheep — web & app development studio, from $100',
        'desc': 'Websites, landing pages, online stores, web apps and Telegram bots from $100. '
                'Product-team quality, a fixed price and 50/50 payment.',
        'name': 'Olha Litkevych', 'job': 'Founder & CEO, full-stack engineer',
    },
    'uk': {
        'title': 'Polysheep — розробка сайтів і застосунків під ключ від $100',
        'desc': 'Сайти, лендінги, інтернет-магазини, вебзастосунки й Telegram-боти від $100. '
                'Якість продуктової команди, фіксована ціна, оплата 50/50.',
        'name': 'Ольга Літкевич', 'job': 'Засновниця і CEO, full-stack інженерка',
    },
    'ru': {
        'title': 'Polysheep — разработка сайтов и приложений под ключ от $100',
        'desc': 'Сайты, лендинги, интернет-магазины, веб-приложения и Telegram-боты от $100. '
                'Качество продуктовой команды, фиксированная цена, оплата 50/50.',
        'name': 'Ольга Литкевич', 'job': 'Основательница и CEO, full-stack инженер',
    },
}

# Fill in after the owner creates the properties. Empty = nothing is loaded or emitted.
ANALYTICS = {
    'ga4': '',          # e.g. G-XXXXXXX  (Google Analytics 4)
    'clarity': '',      # Microsoft Clarity project id
    'gsc': '',          # google-site-verification content (only if not verifying by DNS)
    'bing': '',         # msvalidate.01 content (Bing Webmaster Tools)
}


def analytics_tags():
    a, out = ANALYTICS, []
    if a['gsc']: out.append(f'<meta name="google-site-verification" content="{a["gsc"]}">')
    if a['bing']: out.append(f'<meta name="msvalidate.01" content="{a["bing"]}">')
    if a['ga4']:
        out.append(f'<script async src="https://www.googletagmanager.com/gtag/js?id={a["ga4"]}"></script>'
                   f"<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments)}}gtag('js',new Date());gtag('config','{a['ga4']}');</script>")
    if a['clarity']:
        out.append('<script>(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};'
                   't=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];'
                   f'y.parentNode.insertBefore(t,y)}})(window,document,"clarity","script","{a["clarity"]}");</script>')
    # one tiny helper so every page reports the same conversion events
    out.append("<script>window.psTrack=function(n,p){try{p=Object.assign({page_path:location.pathname},p||{});window.gtag&&gtag('event',n,p);window.clarity&&clarity('event',n)}catch(e){}};"
               "document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a');if(!a)return;var h=a.getAttribute('href')||'';"
               "if(h.indexOf('t.me/')>-1)psTrack('telegram_click');else if(h.indexOf('mailto:')===0)psTrack('email_click');"
               "else if(a.dataset.ev)psTrack(a.dataset.ev);else if(h==='#contact')psTrack('cta_click')})</script>")
    return '\n'.join(out)


SAME_AS = [
    'https://www.linkedin.com/in/olha-litkevych',
    'https://github.com/litkevych',
    'https://www.upwork.com/freelancers/~015fd6aed07d89f899',
    'https://t.me/olha_litkevych',
]

# (name key, description key, price in USD) — prices mirror the pricing section
OFFERS = [('p1n', 'p1d', 100), ('p2n', 'p2d', 200), ('p3n', 'p3d', 350),
          ('p4n', 'p4d', 700), ('p5n', 'p5d', 120), ('p6n', 'p6d', 1500)]


def js_unescape(v):
    return re.sub(r'\\(.)', r'\1', v)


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
                cur[k] = js_unescape(v)
    # later overrides: Object.assign(D.en, { ... });
    for m in re.finditer(r'Object\.assign\(D\.(en|uk|ru),\s*\{(.*?)\}\);', page, re.S):
        for k, v in re.findall(r'(\w+):"((?:[^"\\]|\\.)*)"', m.group(2)):
            out.setdefault(m.group(1), {})[k] = js_unescape(v)
    return out


def text(s):
    return html.unescape(re.sub(r'<[^>]+>', '', s)).replace('\xa0', ' ').strip()


def prerender(page, d):
    """Bake translated strings into every element that has data-i18n="key"."""
    pat = re.compile(r'(<(\w+)\b[^>]*\bdata-i18n="(\w+)"[^>]*>)(.*?)(</\2>)', re.S)
    page = pat.sub(lambda m: m.group(1) + d.get(m.group(3), m.group(4)) + m.group(5), page)
    alt = re.compile(r'alt="[^"]*"(\s+data-i18n-alt="(\w+)")')
    return alt.sub(lambda m: f'alt="{html.escape(text(d.get(m.group(2), "")), quote=True)}"{m.group(1)}' if d.get(m.group(2)) else m.group(0), page)


def jsonld(lang, d):
    m = META[lang]
    url = SITE + PATHS[lang]
    service = {
        '@context': 'https://schema.org',
        '@type': 'ProfessionalService',
        '@id': SITE + '/#studio',
        'name': 'Polysheep',
        'url': SITE + '/',
        'mainEntityOfPage': url,
        'logo': SITE + '/favicon-192x192.png',
        'image': SITE + '/assets/og.jpg',
        'description': m['desc'],
        'email': 'litkevych.olha@gmail.com',
        'priceRange': '$100+',
        'areaServed': 'Worldwide',
        'availableLanguage': ['English', 'Ukrainian', 'Russian'],
        'contactPoint': {'@type': 'ContactPoint', 'contactType': 'sales', 'email': 'litkevych.olha@gmail.com',
                         'url': 'https://t.me/olha_litkevych', 'availableLanguage': ['English', 'Ukrainian', 'Russian']},
        'founder': {
            '@type': 'Person', '@id': SITE + '/#olha', 'name': 'Olha Litkevych',
            'alternateName': ['Ольга Літкевич', 'Ольга Литкевич'], 'jobTitle': m['job'],
            'url': SITE, 'sameAs': SAME_AS,
            'knowsAbout': ['Web development', 'Landing pages', 'Angular', 'TypeScript', 'Go',
                           'Three.js', 'SEO', 'AI agents', 'Telegram bots'],
        },
        'hasOfferCatalog': {
            '@type': 'OfferCatalog', 'name': 'Polysheep',
            'itemListElement': [{
                '@type': 'Offer',
                'itemOffered': {'@type': 'Service', 'name': text(d[n]), 'description': text(d[ds])},
                'priceSpecification': ({'@type': 'PriceSpecification', 'price': p, 'priceCurrency': 'USD'} if n == 'p1n'
                                       else {'@type': 'PriceSpecification', 'minPrice': p, 'priceCurrency': 'USD'}),
            } for n, ds, p in OFFERS if n in d and ds in d],
        },
    }
    faq = {
        '@context': 'https://schema.org', '@type': 'FAQPage', 'inLanguage': lang,
        'mainEntity': [{'@type': 'Question', 'name': text(d[f'q{i}']),
                        'acceptedAnswer': {'@type': 'Answer', 'text': text(d[f'a{i}'])}}
                       for i in range(1, 9) if f'q{i}' in d and f'a{i}' in d],
    }
    site = {'@context': 'https://schema.org', '@type': 'WebSite', '@id': SITE + '/#website', 'name': 'Polysheep', 'url': SITE + '/',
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
            '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Polysheep">'
            f'<meta property="og:locale" content="{OG_LOCALE[lang]}">'
            + ''.join(f'<meta property="og:locale:alternate" content="{OG_LOCALE[l]}">' for l in LANGS if l != lang)
            + f'\n<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{t}">'
            f'<meta name="twitter:description" content="{ds}"><meta name="twitter:image" content="{SITE}/assets/og.jpg"><meta name="twitter:image:alt" content="Polysheep">\n'
            '<meta name="theme-color" content="#FAFAF7">\n' + analytics_tags() + '\n'
            "<script>window.__routes={en:'/',uk:'/uk/',ru:'/ru/'}</script>\n"
            + jsonld(lang, d))


def localize(page, lang, D):
    d = D[lang]
    out = prerender(page, d)
    out = re.sub(r'<html lang="[^"]*"', f'<html lang="{lang}" data-page="{lang}"', out, count=1)
    out = re.sub(r'<title>.*?</title>\s*<meta name="description" content="[^"]*">', lambda _: head_tags(lang, d), out, count=1, flags=re.S)
    # the language switch shows the current page as pressed before JS runs
    out = re.sub(r'<a data-l="(\w+)" ([^>]*?)( aria-current="page")?>',
                 lambda m: f'<a data-l="{m.group(1)}" {m.group(2)}' + (' aria-current="page"' if m.group(1) == lang else '') + '>', out)
    return out


def _git_date(*paths):
    import subprocess, datetime
    try:
        d = subprocess.run(['git', 'log', '-1', '--format=%cs', '--', *paths], capture_output=True, text=True, cwd=__import__('pathlib').Path(__file__).resolve().parent.parent).stdout.strip()
    except Exception: d = ''
    return d or datetime.date.today().isoformat()


# lastmod = last commit that touched the page's sources (not the build date)
LASTMOD = _git_date('src/page.html', 'tools/seo.py')


def sitemap():
    urls = []
    for l in LANGS:
        alts = ''.join(f'<xhtml:link rel="alternate" hreflang="{x}" href="{SITE}{PATHS[x]}"/>' for x in LANGS)
        alts += f'<xhtml:link rel="alternate" hreflang="x-default" href="{SITE}/"/>'
        urls.append(f'  <url><loc>{SITE}{PATHS[l]}</loc>{alts}<lastmod>{LASTMOD}</lastmod></url>')
    import pages  # service pages: /uk/<slug>/, /ru/<slug>/
    sub = _git_date('content/site/pages', 'src/subpage.html', 'tools/pages.py')
    for loc, alts in pages.sitemap_urls():
        x = ''.join(f'<xhtml:link rel="alternate" hreflang="{h}" href="{u}"/>' for h, u in alts)
        urls.append(f'  <url><loc>{loc}</loc>{x}<lastmod>{sub}</lastmod></url>')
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
# Agent resource discovery: {SITE}/.well-known/ard.json (also sent as an HTTP Link header)
"""


def llms_txt(D):
    e = D['en']
    offers = '\n'.join(f'- {text(e[n])} — {text(e[ds])}: from ${p}' for n, ds, p in OFFERS if n in e)
    faq = '\n'.join(f'- **{text(e[f"q{i}"])}** {text(e[f"a{i}"])}' for i in range(1, 9) if f'q{i}' in e)
    return f"""# Polysheep

> Polysheep (polysheep.studio) is an AI-native web and app development studio founded by Olha Litkevych (founder & CEO, full-stack engineer with 5+ years in product teams). A team of specialised AI agents led by a senior engineer designs, builds and tests landing pages, company websites, online stores, web apps, Telegram bots and AI integrations for small and growing businesses, from $100. Sites are multilingual (English, Ukrainian, Russian) and SEO- and AI-search-ready.

## Services and prices
{offers}
- Final price, scope and deadline are agreed in writing after a short brief. Payment 50/50.
- After launch: 30 days of free fixes; then $10 per small edit or $25/hour for larger work, estimated upfront.

## How it works
- Specialised AI agents do design, build, content, SEO and QA work; the lead engineer makes the decisions and reviews every line.
- Concept before development, two rounds of edits included. If the design still doesn't fit, half of the prepayment is returned.
- The client gets the code, domain and all access, plus a guide to edit the site themselves.
- Stack: Angular, TypeScript, Go, Cloudflare; Telegram bots and Mini Apps.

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
{__import__('pages').llms_lines()}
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
