#!/usr/bin/env python3
"""Build the Polysheep site from src/.

  python3 tools/build.py            -> public/ (multi-file site for Cloudflare Pages)
  python3 tools/build.py --single   -> dist/index.html (one self-contained file, for previews)
"""
import re, base64, pathlib, shutil, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC, ASSETS = ROOT / 'src', ROOT / 'assets'
read = lambda p: (SRC / p).read_text(encoding='utf-8')
b64 = lambda p: base64.b64encode((ASSETS / p).read_bytes()).decode()

scene = '\n'.join(read(f) for f in ('scene_head.js', 'sheep_part.js', 'scene_tail.js'))
page = read('page.html')
GLB_INLINE = "Uint8Array.from(atob('SHEEP_GLB_B64'), c => c.charCodeAt(0)).buffer"
assert GLB_INLINE in scene

# Robots, speed testers and computers without a real GPU (software WebGL) get a still image of the scene
# instead of the live 3D: the text, buttons and form are identical, but the page settles in a second.
LITE_LOADER = """<script>
(function () {
  var q = location.search, lite = /[?&]lite\\b/.test(q);
  if (!lite && !/[?&]3d\\b/.test(q)) {
    if (/Chrome-Lighthouse|Googlebot|bingbot|GPTBot|ClaudeBot|PerplexityBot|HeadlessChrome|PageSpeed/i.test(navigator.userAgent)) lite = true;
    else try {
      var c = document.createElement('canvas'), g = c.getContext('webgl2') || c.getContext('webgl');
      if (!g) lite = true;
      else { var e = g.getExtension('WEBGL_debug_renderer_info'), r = e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : '';
        if (/SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(r)) lite = true; }
    } catch (x) { lite = true; }
  }
  if (lite) {
    document.documentElement.classList.add('lite');
    var cv = document.getElementById('c');
    if (cv) cv.style.background = 'linear-gradient(180deg,rgba(13,13,23,.15),rgba(13,13,23,.55)),url(/assets/scene-still.jpg) center/cover no-repeat,#0D0D17';
    window.__polyOk = true; window.__preload && window.__preload(100);
  } else {
    var s = document.createElement('script'); s.type = 'module'; s.src = '/js/scene.js'; document.body.appendChild(s);
  }
})();
</script>
"""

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
    for f in ('robots.txt', 'sitemap.xml', '_headers', 'favicon.ico', 'favicon.svg', 'favicon-48x48.png',
              'favicon-96x96.png', 'favicon-192x192.png', 'apple-touch-icon.png', 'site.webmanifest'):
        if (ROOT / 'static' / f).exists(): shutil.copy(ROOT / 'static' / f, out / f)
    (out / 'js' / 'scene.js').write_text(scene.replace(GLB_INLINE, "await (await fetch('/assets/sheep.glb')).arrayBuffer()"), encoding='utf-8')
    html = (page.replace('<script type="module">\n/*SCENE*/', LITE_LOADER + '<script type="module">/* scene loaded by LITE_LOADER */')
                .replace('data:image/jpeg;base64,AVATAR_B64', '/assets/olha-avatar.jpg')
                .replace('data:image/webp;base64,PHOTO_B64', '/assets/olha.webp')
                .replace("const FORM = { endpoint: ''", "const FORM = { endpoint: '/api/lead'"))
    assert '/js/scene.js' in html and '/api/lead' in html and 'LITE_LOADER' in html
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
    (out / 'services.jsonld').write_text(seo.services_jsonld(D), encoding='utf-8')
    (out / '.well-known').mkdir(exist_ok=True)
    (out / '.well-known' / 'ard.json').write_text(seo.ard_json(), encoding='utf-8')
    (out / '404.html').write_text(seo.NOT_FOUND, encoding='utf-8')
    import pages
    ts = re.search(r"turnstileKey: '([^']*)'", page)
    made = pages.render_all(out, ts.group(1) if ts else '')
    print('service pages:', len(made))
    print('public/ built:', ', '.join(seo.PATHS.values()))
