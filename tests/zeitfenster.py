#!/usr/bin/env python3
"""Zeitfenster: Bilder je Jahr, Schieber, Abspielen, und danach ist alles wie vorher.
  python3 tests/zeitfenster.py [--bilder ORDNER] [--stufe spar|hoch|ultra]"""
import argparse, functools, http.server, pathlib, sys, threading
from playwright.sync_api import sync_playwright
W = pathlib.Path(__file__).resolve().parent.parent
JS = (pathlib.Path(__file__).parent / 'verhalten.py').read_text(encoding='utf8').split('JS = """')[1].split('"""')[0]
p = argparse.ArgumentParser(); p.add_argument('--bilder'); p.add_argument('--stufe', default='spar'); o = p.parse_args()
class D(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(D, directory=str(W))); threading.Thread(target=srv.serve_forever, daemon=True).start()
F = []
def pruefe(n, ok, z=''):
    print('ok     ' if ok else 'FEHLER ', n, str(z)[:900], flush=True); ok or F.append(n)
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    s = b.new_page(viewport={'width': 1106, 'height': 718}); s.set_default_timeout(240000); K = []
    s.on('pageerror', lambda e: K.append(str(e.stack or e)[:400]))
    s.add_init_script("localStorage.setItem('heide.ui',JSON.stringify({gq:'%s',unit:1,mult:1,uv:1,hint:1,th:1,rh:1,ton:0}));" % o.stufe + JS)
    s.route('https://*.wikimedia.org/**', lambda r: r.abort())
    s.goto(f'http://127.0.0.1:{srv.server_port}/test/'); s.wait_for_function('window.__t', polling=250); s.evaluate('()=>step(40,3)')
    def bild(n):
        if o.bilder: s.evaluate("()=>{if(!__t.zf.an)step(50,2,1)}"); s.screenshot(path=f'{o.bilder}/{n}.png')
    def fertig(): s.evaluate('()=>{step(40,2);window.__skip=false}'); s.wait_for_timeout(120); s.wait_for_function("document.querySelector('#zfT .zt')", polling=100)
    s.evaluate("()=>{document.querySelector('#m2').click();step(20,1);document.querySelector('#dlg #go').click();step(40,3);window.hin=k=>{__t.flyTo(__t.PTS.find(p=>p.k===k));step(100,60)};window.stand=()=>{const t=__t;return JSON.stringify([t.herds().map(h=>[h.k,Math.round(h.x),Math.round(h.z),h.A&&h.A.length]),t.scene.y,t.scene.m,t.scene.snow,t.scene.fall,t.scene.cl,t.scene.hr,t.G.m,t.G.y,t.G.snow,t.G.money,t.gm&&t.gm()])}}")
    s.evaluate("()=>hin('ferbitz')")
    pruefe('Knopf ist da', s.is_visible('#vZeit') and s.is_visible('#vNext')); bild('leiste'); r0 = s.evaluate('stand()')
    s.evaluate("()=>document.querySelector('#vZeit').click()"); fertig()
    r = s.evaluate("""()=>{const z=__t.zf,B=document.querySelectorAll('#zfB canvas'),px=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let s=0,q=0,n=0;for(let i=0;i<d.length;i+=404){const v=d[i]+d[i+1]+d[i+2];s+=v;q+=v*v;n++}return[Math.round(s/n),Math.round(Math.sqrt(q/n-(s/n)**2))]};return{l:z.l,r:z.r,n:B.length,bilder:[...B].map(px),ms:Object.values(z.B).map(b=>Math.round(b.ms)),w:Object.fromEntries(Object.entries(z.B).map(([k,b])=>[k,b.w])),dorf:__t.iV.H.length}}""")
    pruefe('zwei verschiedene, nicht leere Bilder', r['n'] == 2 and all(x[1] > 25 for x in r['bilder']) and r['bilder'][0] != r['bilder'][1], r)
    pruefe('Dorf Ferbitz steht 1750', r['dorf'] >= 4, r['dorf']); bild('zf-ferbitz')
    s.evaluate("()=>{const e=document.querySelector('#zfR');e.value=1000;e.dispatchEvent(new Event('input'))}"); bild('zf-dorf')
    s.evaluate("()=>{const e=document.querySelector('#zfR');e.value=250;e.dispatchEvent(new Event('input'))}")
    pruefe('Schieber bewegt die Grenze', '75' in s.evaluate("document.querySelectorAll('#zfB canvas')[1].style.clipPath") and s.evaluate("document.querySelector('#zfK').style.left") == '25%')
    s.evaluate("()=>document.querySelector('#zfC [data-s=l][data-j=\"2026\"], #zfC [data-s=l][data-j=\"1940\"]').click()"); fertig()
    pruefe('Jahr wählen', s.inner_text('#zfL') in ('1940', 'Heute'), s.inner_text('#zfL'))
    s.evaluate("()=>document.querySelector('#zfZ').click()"); s.evaluate('()=>step(0,1)')
    r = s.evaluate('stand()'); pruefe('danach ist alles wie vorher', r == r0 and s.evaluate("document.querySelector('#zf').hidden"), (r0[:300], r[:300]) if r != r0 else '')
    s.evaluate("()=>hin('wueste')"); r0 = s.evaluate('stand()')
    werte = s.evaluate("""()=>{const o={};for(const p of __t.PTS){__t.flyTo(p);step(100,45);__t.zf.B={};const e={};for(const j of[1750,1900,1985,2005,2026])if(p.k==='wueste'||j===1750||j===2026)e[j]=__t.zfBild(j).w;o[p.k]=e}__t.zf.B={};return o}""")
    w = werte['wueste']; pruefe('Werte je Jahr plausibel', all(abs(sum(v.values()) - 100) <= 2 for e in werte.values() for v in e.values()) and w['1900']['wald'] <= w['1750']['wald'], werte)
    s.evaluate("()=>{hin('wueste');__t.zeitfenster(1900,2026)}"); fertig(); bild('zf-wueste')
    s.evaluate("()=>document.querySelector('#zfD').click()"); fertig(); pruefe('Drehen zeichnet neu', s.evaluate("Object.keys(__t.zf.B).length") == 2); bild('zf-gedreht')
    s.evaluate("()=>{window.__skip=false;document.querySelector('#zfP').click()}"); J = []
    for i in range(130):
        s.wait_for_timeout(250); j = s.inner_text('#zfL') if s.is_visible('#zfL') else ''
        if j and j not in J: J.append(j)
        if not s.evaluate('__t.zf.lauf'): break
    pruefe('Abspielen zeigt alle Jahre', J[:6] == ['1750', '1900', '1940', '1985', '2005', 'Heute'], J); fertig()
    s.keyboard.press('Escape'); pruefe('Escape schließt', s.evaluate("document.querySelector('#zf').hidden"))
    for w, h in ((390, 780), (1366, 1024)):
        s.set_viewport_size({'width': w, 'height': h}); s.evaluate("()=>{step(50,4);__t.openTab(null);step(50,2)}")
        r = s.evaluate("()=>{const R=[...document.querySelectorAll('#viewbar button')].map(b=>b.getBoundingClientRect());return[R.map(r=>[Math.round(r.left),Math.round(r.right)]),innerWidth]}")
        pruefe(f'Leiste passt ({w})', r[0][-1][1] <= r[1] and all(a[1] <= c[0] for a, c in zip(r[0], r[0][1:])), r); bild(f'leiste-{w}')
        s.evaluate("()=>document.querySelector('#vZeit').click()"); fertig()
        r = s.evaluate("()=>{const a=document.querySelector('#zf .zu').getBoundingClientRect();return[Math.round(a.top/innerHeight*100),document.querySelector('#zf').scrollWidth<=innerWidth]}")
        pruefe(f'Bild behält Platz ({w})', r[0] > 50 and r[1], r); bild(f'zf-{w}'); s.evaluate("()=>document.querySelector('#zfZ').click()")
    s.evaluate("()=>{step(50,2);document.querySelector('#vBack').click();step(100,60);__t.openTab(null)}"); s.evaluate("()=>__t.zeitfenster(1750,2005)"); fertig(); bild('zf-luftbild'); s.evaluate("()=>__t.zfZu()")
    s.reload(); s.wait_for_function('window.__t', polling=250); s.evaluate("()=>{step(40,3);document.querySelector('#m1').click();step(40,3);__t.openTab('wandel');document.querySelector('#wZf').click()}"); fertig(); s.evaluate("()=>{__t.zfZu();step(40,2)}")
    pruefe('Zeitreise: aus „Wandel“ geöffnet, Jahr bleibt', s.inner_text('#date') == '1713', s.inner_text('#date'))
    pruefe('keine Fehlermeldungen', not K, K[:3]); b.close()
print('Fehler:', F); sys.exit(bool(F))
