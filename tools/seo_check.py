"""Checks the built site (public/) for SEO regressions. Exit code 1 on any error.

usage: python3 tools/build.py && python3 tools/seo_check.py [public]
"""
import json, re, sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse

SITE = 'https://polysheep.studio'
root = Path(sys.argv[1] if len(sys.argv) > 1 else 'public')
errors, warns = [], []
err = lambda p, m: errors.append(f'{p}: {m}')
warn = lambda p, m: warns.append(f'{p}: {m}')


class Page(HTMLParser):
    def __init__(self):
        super().__init__(); self.h1 = 0; self.links = []; self.imgs = []; self.lang = None; self.alts = {}
        self.canon = None; self.title = ''; self._t = False; self.desc = None; self.ld = []; self._ld = False; self._buf = ''
        self.robots = ''

    def handle_starttag(self, t, a):
        a = dict(a)
        if t == 'html': self.lang = a.get('lang')
        if t == 'h1': self.h1 += 1
        if t == 'a' and a.get('href'): self.links.append(a['href'])
        if t == 'img': self.imgs.append(a)
        if t == 'title': self._t = True
        if t == 'meta' and a.get('name') == 'description': self.desc = a.get('content', '')
        if t == 'meta' and a.get('name') == 'robots': self.robots = a.get('content', '')
        if t == 'link' and a.get('rel') == 'canonical': self.canon = a.get('href')
        if t == 'link' and a.get('rel') == 'alternate' and a.get('hreflang'): self.alts[a['hreflang']] = a['href']
        if t == 'script' and a.get('type') == 'application/ld+json': self._ld = True; self._buf = ''

    def handle_endtag(self, t):
        if t == 'title': self._t = False
        if t == 'script' and self._ld: self.ld.append(self._buf); self._ld = False

    def handle_data(self, d):
        if self._t: self.title += d
        if self._ld: self._buf += d


def url_of(f):
    rel = '/' + str(f.relative_to(root)).replace('index.html', '')
    return SITE + rel


def exists(path):
    path = path.split('#')[0].split('?')[0]
    if not path: return True
    p = root / path.lstrip('/')
    return p.is_file() or (p / 'index.html').is_file()


pages = {}
for f in sorted(root.rglob('*.html')):
    if f.name == '404.html': continue
    P = Page(); P.feed(f.read_text(encoding='utf-8')); u = url_of(f); pages[u] = P
    src = f.read_text(encoding='utf-8')
    if P.h1 != 1: err(u, f'{P.h1} <h1>')
    if not P.title.strip(): err(u, 'no <title>')
    elif len(P.title) > 60: warn(u, f'title {len(P.title)} chars')
    if not P.desc: err(u, 'no meta description')
    elif len(P.desc) > 160: warn(u, f'description {len(P.desc)} chars')
    if P.canon != u: err(u, f'canonical {P.canon}')
    if 'noindex' in P.robots: err(u, 'noindex')
    exp_lang = u.split('/')[3] if u.split('/')[3] in ('uk', 'ru') else 'en'
    if P.lang != exp_lang: err(u, f'lang={P.lang}, expected {exp_lang}')
    for b in P.ld:
        try: json.loads(b)
        except Exception as e: err(u, f'bad JSON-LD: {e}')
    for i in P.imgs:
        if not i.get('alt'): err(u, f'img without alt: {i.get("src", "")[:60]}')
    for h in P.links:
        pu = urlparse(h)
        if pu.scheme in ('mailto', 'tel', 'javascript'): continue
        if pu.netloc and pu.netloc != 'polysheep.studio': continue
        if h.startswith('#') or not pu.path: continue
        if not exists(pu.path): err(u, f'broken internal link {h}')
    if re.search(r'Prototype\.|Прототип\.', src): err(u, '"Prototype" text on a public page')
    if re.search(r'\+\s?\d{3}[\s-]?\d{2,3}[\s-]?\d{2,3}[\s-]?\d{2,4}', re.sub(r'<script.*?</script>|<style.*?</style>|<svg.*?</svg>', '', src, flags=re.S)):
        err(u, 'looks like a phone number')
    if 'TODO' in re.sub(r'<script.*?</script>', '', src, flags=re.S): err(u, 'TODO text on the page')

# hreflang: every alternate exists, is reciprocal, and lists itself
for u, P in pages.items():
    if P.alts and P.alts.get(P.lang) != u: err(u, 'hreflang does not include itself')
    for l, href in P.alts.items():
        if l == 'x-default': continue
        if href not in pages: err(u, f'hreflang {l} -> missing page {href}'); continue
        if pages[href].alts.get(P.lang) != u: err(u, f'hreflang {l} not reciprocal ({href})')

# sitemap == indexable pages
sm = (root / 'sitemap.xml').read_text()
locs = set(re.findall(r'<loc>([^<]+)</loc>', sm))
for u in pages:
    if u not in locs: err('sitemap.xml', f'missing {u}')
for l in locs - set(pages): err('sitemap.xml', f'lists a non-page {l}')
if 'Sitemap: https://polysheep.studio/sitemap.xml' not in (root / 'robots.txt').read_text(): err('robots.txt', 'no Sitemap line')
for f in ('favicon.ico', 'favicon.svg', 'apple-touch-icon.png', 'llms.txt'):
    if not (root / f).is_file(): err(f, 'missing')

for w in warns: print('WARN ', w)
for e in errors: print('ERROR', e)
print(f'{len(pages)} pages checked, {len(errors)} errors, {len(warns)} warnings')
sys.exit(1 if errors else 0)
