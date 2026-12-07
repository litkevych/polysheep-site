#!/usr/bin/env python3
"""Build the Polysheep site from src/.

  python3 tools/build.py            -> public/ (multi-file site for Cloudflare Pages)
  python3 tools/build.py --single   -> dist/index.html (one self-contained file, for previews)
"""
import base64, pathlib, shutil, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC, ASSETS = ROOT / 'src', ROOT / 'assets'
read = lambda p: (SRC / p).read_text(encoding='utf-8')
b64 = lambda p: base64.b64encode((ASSETS / p).read_bytes()).decode()

scene = '\n'.join(read(f) for f in ('scene_head.js', 'sheep_part.js', 'scene_tail.js'))
page = read('page.html')
GLB_INLINE = "Uint8Array.from(atob('SHEEP_GLB_B64'), c => c.charCodeAt(0)).buffer"
assert GLB_INLINE in scene

if '--single' in sys.argv:
    out = ROOT / 'dist'; out.mkdir(exist_ok=True)
    html = (page.replace('/*SCENE*/', scene.replace('SHEEP_GLB_B64', b64('sheep.glb')))
                .replace('data:image/jpeg;base64,AVATAR_B64', 'data:image/jpeg;base64,' + b64('olha-avatar.jpg'))
                .replace('data:image/webp;base64,PHOTO_B64', 'data:image/webp;base64,' + b64('olha.webp')))
    (out / 'index.html').write_text(html, encoding='utf-8')
    print('dist/index.html', len(html) // 1024, 'KB')
else:
    out = ROOT / 'public'
    if out.exists(): shutil.rmtree(out)
    (out / 'js').mkdir(parents=True)
    shutil.copytree(ASSETS, out / 'assets')
    for f in ('robots.txt', 'sitemap.xml', '_headers'):
        if (ROOT / 'static' / f).exists(): shutil.copy(ROOT / 'static' / f, out / f)
    (out / 'js' / 'scene.js').write_text(scene.replace(GLB_INLINE, "await (await fetch('/assets/sheep.glb')).arrayBuffer()"), encoding='utf-8')
    html = (page.replace('<script type="module">\n/*SCENE*/', '<script type="module" src="/js/scene.js">')
                .replace('data:image/jpeg;base64,AVATAR_B64', '/assets/olha-avatar.jpg')
                .replace('data:image/webp;base64,PHOTO_B64', '/assets/olha.webp')
                .replace("const FORM = { endpoint: ''", "const FORM = { endpoint: '/api/lead'"))
    assert '/js/scene.js' in html and '/api/lead' in html
    sys.path.insert(0, str(ROOT / 'tools'))
    import seo
    D = seo.parse_dict(page)
    assert all(l in D and len(D[l]) > 50 for l in seo.LANGS), {l: len(D.get(l, {})) for l in seo.LANGS}
    for l in seo.LANGS:
        dst = out / seo.PATHS[l].strip('/') / 'index.html' if l != 'en' else out / 'index.html'
        dst.parent.mkdir(parents=True, exist_ok=True)
        dst.write_text(seo.localize(html, l, D), encoding='utf-8')
    (out / 'sitemap.xml').write_text(seo.sitemap(), encoding='utf-8')
    (out / 'robots.txt').write_text(seo.ROBOTS, encoding='utf-8')
    (out / 'llms.txt').write_text(seo.llms_txt(D), encoding='utf-8')
    print('public/ built:', ', '.join(seo.PATHS.values()))
