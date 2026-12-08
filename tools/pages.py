"""Service / pricing / portfolio pages for the RU and UK versions of polysheep.studio.

Texts live in content/site/pages/<lang>.json (human-edited, one file per language, so each
language has its own wording, keywords and FAQ, not a machine copy). tools/build.py calls render_all().

URL scheme: /<lang>/<slug>/  e.g. /ru/landing-page/, /uk/online-store/
hreflang: a page links only to the languages where the same page exists (ru <-> uk). The EN home is not an
equivalent of a service page, so it is not listed as an alternate (and there is no x-default for them).
"""
import html, json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = 'https://polysheep.studio'
LANGS = ['uk', 'ru']
SLUGS = ['landing-page', 'business-website', 'online-store', 'telegram-bot', 'web-app', 'pricing', 'portfolio']
HOME = {'en': '/', 'uk': '/uk/', 'ru': '/ru/'}
OG_LOCALE = {'en': 'en_US', 'uk': 'uk_UA', 'ru': 'ru_RU'}

esc = lambda s: html.escape(str(s), quote=True)


def load():
    d = ROOT / 'content' / 'site' / 'pages'
    return {l: json.loads((d / f'{l}.json').read_text()) if (d / f'{l}.json').exists() else {'pages': {}, 'ui': {}} for l in LANGS}


def url(lang, slug=None):
    return SITE + HOME[lang] + (f'{slug}/' if slug else '')


def plain(s):
    return html.unescape(re.sub(r'<[^>]+>', '', s)).strip()


def mark_svg():
    svg = (ROOT / 'assets' / 'polysheep-mark.svg').read_text()
    return re.sub(r'<svg[^>]*>', '<svg viewBox="0 0 40 40" aria-hidden="true">', svg, count=1)


# ---------- sections ----------
def section(s, P):
    k = f'<span class="k">{esc(s["k"])}</span>' if s.get('k') else ''
    h = f'<h2>{esc(s["h2"])}</h2>' if s.get('h2') else ''
    t, body = s['type'], ''
    if t == 'prose':
        body = '<div class="prose">' + ''.join(f'<p>{p}</p>' for p in s['p']) + '</div>'
    elif t == 'list':
        body = '<ul class="list">' + ''.join(f'<li>{i}</li>' for i in s['items']) + '</ul>'
    elif t == 'steps':
        body = '<ol class="steps">' + ''.join(f'<li><b>{esc(a)}</b><span>{b}</span></li>' for a, b in s['items']) + '</ol>'
    elif t == 'cards':
        body = '<div class="grid">' + ''.join(card(c, P) for c in s['items']) + '</div>'
    elif t == 'table':
        head = ''.join(f'<th scope="col">{esc(c)}</th>' for c in s['head'])
        rows = ''.join('<tr>' + ''.join(cell(c, P, j == len(r) - 1) for j, c in enumerate(r)) + '</tr>' for r in s['rows'])
        body = f'<div class="tablewrap"><table><thead><tr>{head}</tr></thead><tbody>{rows}</tbody></table></div>'
        if s.get('note'): body += f'<div class="prose" style="margin-top:16px"><p>{s["note"]}</p></div>'
    elif t == 'faq':
        body = '<div class="faq">' + ''.join(f'<details><summary>{esc(q)}</summary><p>{a}</p></details>' for q, a in s['items']) + '</div>'
    elif t == 'related':
        body = '<div class="rel">' + ''.join(f'<a href="{P["href"](x)}">{esc(P["name"](x))}</a>' for x in s['items']) + '</div>'
    return f'<section{(" id=" + chr(34) + s["id"] + chr(34)) if s.get("id") else ""}><div class="wrap">{k}{h}{body}</div></section>'


def card(c, P):
    title = esc(c['h3'])
    if c.get('slug'): title = f'<a href="{P["href"](c["slug"])}">{title}</a>'
    elif c.get('url'): title = f'<a href="{esc(c["url"])}" rel="noopener">{title} ↗</a>'
    v = f'<span class="v">{esc(c["v"])}</span>' if c.get('v') else ''
    return f'<div class="card"><h3>{title}</h3><p>{c["p"]}</p>{v}</div>'


def cell(c, P, last):
    if isinstance(c, dict) and c.get('slug'): return f'<td><a href="{P["href"](c["slug"])}">{esc(c["t"])}</a></td>'
    return f'<td class="v">{esc(c)}</td>' if last else f'<td>{c}</td>'


# ---------- head + schema ----------
def head(lang, slug, pg, data):
    u = url(lang, slug)
    alts = ''.join(f'<link rel="alternate" hreflang="{l}" href="{url(l, slug)}">' for l in LANGS if slug in data[l]['pages'])
    t, d = esc(pg['title']), esc(pg['desc'])
    return (f'<title>{t}</title>\n<meta name="description" content="{d}">\n<link rel="canonical" href="{u}">{alts}\n'
            '<meta name="robots" content="index,follow,max-image-preview:large">\n'
            f'<meta property="og:type" content="website"><meta property="og:site_name" content="Polysheep"><meta property="og:title" content="{t}">'
            f'<meta property="og:description" content="{d}"><meta property="og:url" content="{u}"><meta property="og:image" content="{SITE}/assets/og.jpg">'
            f'<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Polysheep"><meta property="og:locale" content="{OG_LOCALE[lang]}">\n'
            f'<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{t}"><meta name="twitter:description" content="{d}"><meta name="twitter:image" content="{SITE}/assets/og.jpg"><meta name="twitter:image:alt" content="Polysheep">\n'
            '<meta name="theme-color" content="#0D0D17">\n' + __import__('seo').analytics_tags() + '\n' + jsonld(lang, slug, pg, data))


def jsonld(lang, slug, pg, data):
    ui, u = data[lang]['ui'], url(lang, slug)
    crumbs = {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': 1, 'name': 'Polysheep', 'item': url(lang)},
        {'@type': 'ListItem', 'position': 2, 'name': pg['crumb'], 'item': u}]}
    page = {'@context': 'https://schema.org', '@type': pg.get('schemaPage', 'WebPage'), '@id': u + '#page', 'url': u,
            'name': pg['title'], 'description': pg['desc'], 'inLanguage': lang,
            'isPartOf': {'@id': SITE + '/#website'}, 'about': {'@id': SITE + '/#studio'}}
    out = [crumbs, page]
    if pg.get('service'):
        sv = pg['service']
        out.append({'@context': 'https://schema.org', '@type': 'Service', '@id': u + '#service', 'name': sv['name'],
                    'serviceType': sv['type'], 'description': pg['desc'], 'url': u, 'inLanguage': lang,
                    'provider': {'@type': 'ProfessionalService', '@id': SITE + '/#studio', 'name': 'Polysheep', 'url': SITE + '/'}, 'areaServed': ui['areaServed'],
                    'offers': {'@type': 'Offer', 'url': u, 'priceCurrency': 'USD',
                               'priceSpecification': {'@type': 'PriceSpecification', 'minPrice': sv['minPrice'], 'priceCurrency': 'USD'}}})
    if pg.get('cases'):
        out.append({'@context': 'https://schema.org', '@type': 'ItemList', 'name': pg['h1'], 'itemListElement': [
            {'@type': 'ListItem', 'position': i + 1, 'item': {'@type': 'CreativeWork', 'name': c['name'], 'url': c['url'],
             'description': c['desc'], c.get('role', 'contributor'): {'@id': SITE + '/#olha'}}} for i, c in enumerate(pg['cases'])]})
    faq = [s for s in pg['sections'] if s['type'] == 'faq']
    if faq:
        out.append({'@context': 'https://schema.org', '@type': 'FAQPage', 'inLanguage': lang, 'mainEntity': [
            {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': plain(a)}} for q, a in faq[0]['items']]})
    return '\n'.join('<script type="application/ld+json">' + json.dumps(x, ensure_ascii=False) + '</script>' for x in out)


# ---------- page ----------
def render(lang, slug, data, tpl, turnstile=''):
    L, ui = data[lang], data[lang]['ui']
    pg = L['pages'][slug]
    P = {'href': lambda s: HOME[lang] + f'{s}/', 'name': lambda s: L['pages'][s]['crumb']}
    nav = ''.join(f'<a href="{P["href"](s)}"' + (' aria-current="page"' if s == slug else '') + f'>{esc(L["pages"][s]["crumb"])}</a>' for s in ui['nav'])
    langs = ''.join(f'<a href="{HOME[l]}{slug}/" hreflang="{l}" lang="{l}"' + (' aria-current="page"' if l == lang else '') + f'>{"UA" if l == "uk" else "RU"}</a>'
                    for l in LANGS if slug in data[l]['pages'])
    langs = f'<a href="/" hreflang="en" lang="en">EN</a>' + langs
    crumbs = f'<li><a href="{HOME[lang]}">Polysheep</a></li><li aria-current="page">{esc(pg["crumb"])}</li>'
    price = f'<p class="price">{esc(pg["price"][0])} <b>{esc(pg["price"][1])}</b></p>' if pg.get('price') else ''
    trust = ''.join(f'<li>{esc(x)}</li>' for x in ui['trust'])
    sections = ''.join(section(s, P) for s in pg['sections'])
    related = [s for s in SLUGS if s != slug and s in L['pages']]
    sections += section({'type': 'related', 'k': ui['relK'], 'items': related}, P)
    foot = f'<a href="{HOME[lang]}">{esc(ui["home"])}</a>' + ''.join(f'<a href="{P["href"](s)}">{esc(L["pages"][s]["crumb"])}</a>' for s in SLUGS if s in L['pages'])
    foot += f'<a href="{HOME[lang]}#faq">{esc(ui["faqLink"])}</a>'
    i18n = {k: ui[k] for k in ('fReq', 'fWait', 'fOk', 'fErr')}; i18n['turnstileKey'] = turnstile
    rep = {'lang': lang, 'head': head(lang, slug, pg, data), 'home': HOME[lang], 'mark': mark_svg(), 'navLabel': esc(ui['navLabel']),
           'nav': nav, 'langs': langs, 'cta': esc(ui['cta']), 'tg': esc(ui['tg']), 'crumbs': crumbs, 'h1': esc(pg['h1']),
           'lead': pg['lead'], 'price': price, 'trust': trust, 'sections': sections, 'contactK': esc(ui['contactK']),
           'contactH': esc(ui['contactH']), 'contactP': ui['contactP'], 'fN': esc(ui['fN']), 'fC': esc(ui['fC']),
           'fM': esc(ui['fM']), 'fMv': esc(pg.get('formPrefill', '')), 'fS': esc(ui['fS']), 'footLabel': esc(ui['footLabel']),
           'footnav': foot, 'footNote': esc(ui['footNote']), 'i18n': json.dumps(i18n, ensure_ascii=False)}
    return re.sub(r'\{\{(\w+)\}\}', lambda m: rep[m.group(1)], tpl)


def render_all(out, turnstile=''):
    data, tpl = load(), (ROOT / 'src' / 'subpage.html').read_text()
    made = []
    for l in LANGS:
        for s in data[l]['pages']:
            assert s in SLUGS, s
            d = Path(out) / l / s; d.mkdir(parents=True, exist_ok=True)
            (d / 'index.html').write_text(render(l, s, data, tpl, turnstile), encoding='utf-8')
            made.append(HOME[l] + s + '/')
    return made


def sitemap_urls():
    """[(loc, [(hreflang, href)])] for sitemap.xml"""
    data = load(); out = []
    for l in LANGS:
        for s in data[l]['pages']:
            out.append((url(l, s), [(x, url(x, s)) for x in LANGS if s in data[x]['pages']]))
    return out


def llms_lines():
    data = load(); lines = []
    for l in LANGS:
        lines.append(f'\n## {"Українською" if l == "uk" else "На русском"}\n')
        for s in data[l]['pages']:
            p = data[l]['pages'][s]
            lines.append(f'- [{p["h1"]}]({url(l, s)}): {p["desc"]}')
    return '\n'.join(lines)
