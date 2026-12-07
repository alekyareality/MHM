#!/usr/bin/env python3
"""Builds ONE self-contained HTML file from dist/ (all pages, CSS, JS, images, fonts inlined).
Usage:  npm run build && python3 scripts/make-standalone.py [out.html]
Needs rolldown (installed with Astro 7; run `npm install` first). Pages sit inside an iframe; links between them are handled by the wrapper."""
import re, json, base64, subprocess, sys, pathlib, mimetypes
root = pathlib.Path(__file__).resolve().parent.parent
dist = root / 'dist'
out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else root / 'standalone_website.html'
bundler = root / 'node_modules' / '.bin' / 'rolldown'
MIME = {'.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp4': 'video/mp4'}
cache = {}
def uri(path):
    p = dist / path.lstrip('/')
    if path not in cache:
        cache[path] = f'data:{MIME[p.suffix]};base64,' + base64.b64encode(p.read_bytes()).decode()
    return cache[path]
ASSET = re.compile(r'/(?:_astro/[A-Za-z0-9_.\-]+\.(?:webp|png|jpg|svg|woff2|woff)|video/[a-z\-]+\.(?:mp4|jpg)|logo-sketch\.svg|painted/[a-z\-]+\.svg|favicon-32\.png|apple-touch-icon\.png)')
def inline_assets(text): return ASSET.sub(lambda m: uri(m.group(0)), text)

def bundle(src):
    entry = dist / src.lstrip('/')
    tmp = root / '.standalone-tmp.js'
    subprocess.run([str(bundler), str(entry), '-f', 'iife', '-m', '-o', str(tmp)], capture_output=True, text=True, check=True)
    code = tmp.read_text(encoding='utf8'); tmp.unlink()
    return code.replace('</script', '<\\/script')

pages = {'home': 'index.html', 'menu': 'menu/index.html', 'privacy': 'privacy/index.html', 'terms': 'terms/index.html'}
LINK = {'/': 'index.html', '/menu/': 'menu.html', '/privacy/': 'privacy.html', '/terms/': 'terms.html'}
P = {}; titles = {}
for key, rel in pages.items():
    h = (dist / rel).read_text(encoding='utf8')
    titles[key] = re.search(r'<title>(.*?)</title>', h).group(1)
    def css(m):
        c = (dist / m.group(1).lstrip('/')).read_text(encoding='utf8')
        return '<style>' + inline_assets(c) + '</style>'
    h = re.sub(r'<link rel="stylesheet" href="([^"]+\.css)"\s*/?>', css, h)
    h = re.sub(r'<script type="module" src="([^"]+)"\s*></script>', lambda m: '<script>' + bundle(m.group(1)) + '</script>', h)
    h = re.sub(r'<link rel="(?:manifest|canonical|alternate)"[^>]*>', '', h)
    h = inline_assets(h)
    def fix(m):
        u = m.group(1); path, _, frag = u.partition('#')
        return 'href="' + LINK[path or '/'] + ('#' + frag if frag else '') + '"' if (path or '/') in LINK else m.group(0)
    h = re.sub(r'href="(/[^"]*)"', fix, h)
    h = h.replace('</body>', "<script>document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var m=(a.getAttribute('href')||'').match(/^(index|menu|privacy|terms)\\.html(#.*)?$/);if(!m)return;e.preventDefault();parent.postMessage({mhmGo:m[1],hash:m[2]||''},'*')});</script></body>")
    P[key] = h
    print(key, round(len(h) / 1e6, 2), 'MB')
payload = json.dumps(P).replace('</', '<\\/')
wrapper = f'''<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>{titles['home']}</title><meta name="theme-color" content="#512325"><style>html,body{{margin:0;height:100%;background:#512325}}iframe{{display:block;width:100%;height:100%;border:0}}</style></head><body><iframe id="v" title="MHM Kuruk Thindi"></iframe><script>
var P={payload};
var f=document.getElementById('v'),cur='';
var titles={json.dumps(titles)};
function go(k,hash,push){{if(k==='index')k='home';
  if(!P[k])k='home';
  var land=function(){{var h=hash&&hash.slice(1);if(!h)return;try{{var el=f.contentDocument.getElementById(h);if(el)el.scrollIntoView()}}catch(e){{}}}};
  if(k===cur){{land();return}}
  cur=k;document.title=titles[k];
  f.onload=function(){{land();try{{f.contentWindow.focus()}}catch(e){{}}}};
  f.srcdoc=P[k];
  if(push!==false)history.pushState({{k:k}},'','#'+k+(hash||''));
}}
addEventListener('message',function(e){{if(e.data&&e.data.mhmGo)go(e.data.mhmGo,e.data.hash)}});
addEventListener('popstate',function(){{var m=location.hash.slice(1).split('#')[0];go(m||'home','',false)}});
var m=location.hash.slice(1).split('#')[0];go(P[m]?m:'home','',false);
</script></body></html>'''
out.write_text(wrapper, encoding='utf8')
print('wrote', out, round(out.stat().st_size / 1e6, 1), 'MB')
