"""Favicon files for polysheep.studio from assets/polysheep-mark.svg.

usage: python3 tools/favicons.py          (needs playwright + chromium)
writes static/favicon.svg, favicon.ico (16/32/48), favicon-48x48.png, favicon-96x96.png,
       favicon-192x192.png, apple-touch-icon.png (180), site.webmanifest

Google Search shows a favicon only from a crawlable URL (not a data: URI), square, a multiple of 48 px.
The mark sits on an ink (#0D0D17) tile so the white wool reads on both light and dark result pages.
"""
import io, json, re, struct
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'static'
INK = '#0D0D17'

mark = (ROOT / 'assets' / 'polysheep-mark.svg').read_text()
inner = re.search(r'<svg[^>]*>(.*)</svg>', mark, re.S).group(1)


def tile(rx):
    # 40x40 mark, scaled into a 48-unit tile with a little air around it
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">'
            f'<rect width="48" height="48" rx="{rx}" fill="{INK}"/>'
            f'<g transform="translate(4 3.5)">{inner}</g></svg>')


def render(svg, size):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': size, 'height': size})
        pg.set_content(f'<style>html,body{{margin:0;background:transparent}}svg{{display:block;width:{size}px;height:{size}px}}</style>{svg}')
        png = pg.screenshot(omit_background=True, type='png'); b.close()
    return png


def ico(pngs):
    """ICO container with PNG entries (supported by every current browser and by Google)"""
    head = struct.pack('<HHH', 0, 1, len(pngs)); off = 6 + 16 * len(pngs); dirs = b''; data = b''
    for size, png in pngs:
        dirs += struct.pack('<BBBBHHII', size % 256, size % 256, 0, 0, 1, 32, len(png), off + len(data)); data += png
    return head + dirs + data


OUT.mkdir(exist_ok=True)
rounded, square = tile(10), tile(0)
(OUT / 'favicon.svg').write_text(rounded)
for s in (48, 96, 192): (OUT / f'favicon-{s}x{s}.png').write_bytes(render(rounded, s))
(OUT / 'apple-touch-icon.png').write_bytes(render(square, 180))  # iOS rounds the corners itself
(OUT / 'favicon.ico').write_bytes(ico([(s, render(rounded, s)) for s in (16, 32, 48)]))
(OUT / 'site.webmanifest').write_text(json.dumps({
    'name': 'Polysheep', 'short_name': 'Polysheep', 'start_url': '/', 'display': 'standalone',
    'background_color': INK, 'theme_color': INK,
    'icons': [{'src': '/favicon-192x192.png', 'sizes': '192x192', 'type': 'image/png'}]}, indent=1) + '\n')
print('favicons ->', OUT)
