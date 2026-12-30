#!/usr/bin/env python3
"""Schautafel: Fotokreise am Standort, ohne Überlappung, anklickbar, passend zu Ort und Jahr.
  python3 tests/schautafel.py [--bilder ORDNER] [--stufe spar|hoch|ultra]"""
import argparse, functools, http.server, json, pathlib, sys, threading
from playwright.sync_api import sync_playwright
W = pathlib.Path(__file__).resolve().parent.parent
JS = (pathlib.Path(__file__).parent / 'verhalten.py').read_text(encoding='utf8').split('JS = """')[1].split('"""')[0]
p = argparse.ArgumentParser(); p.add_argument('--bilder'); p.add_argument('--stufe', default='spar'); o = p.parse_args()
class D(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(D, directory=str(W))); threading.Thread(target=srv.serve_forever, daemon=True).start()
F = []
def pruefe(n, ok, z=''):
    print('ok     ' if ok else 'FEHLER ', n, str(z)[:6000], flush=True); ok or F.append(n)
LAGE = """()=>{const q=[...document.querySelectorAll('#taf .tk')].map(e=>{const r=e.getBoundingClientRect(),i=e.firstChild.getBoundingClientRect();return{k:e.dataset.k,x:i.left+i.width/2,y:i.top+i.height/2,r:i.width/2,o:r.top,u:r.bottom,l:i.left,re:i.right,L:r}}),f=[],R=s=>document.querySelector(s).getBoundingClientRect();
 for(const a of q){for(const b of q)if(a.k<b.k){if(Math.hypot(a.x-b.x,a.y-b.y)<a.r+b.r+2)f.push(a.k+' / '+b.k);const A=a.L,B=b.L;if(A.left<B.right-1&&B.left<A.right-1&&A.top<B.bottom-1&&B.top<A.bottom-1)f.push('Schrift '+a.k+' / '+b.k)}
  for(const s of['#viewbar','#taf .tf','#side','#date','#sub']){const S=R(s);if(S.width&&a.L.left<S.right-1&&S.left<a.L.right-1&&a.L.top<S.bottom-1&&S.top<a.L.bottom-1)f.push(a.k+' '+s)}if(a.l<0||a.re>innerWidth||a.r<22)f.push(a.k+' Rand/Größe '+Math.round(a.r))}return{n:q.length,f,r:q.map(a=>Math.round(a.r))}}"""
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    s = b.new_page(viewport={'width': 390, 'height': 780}); s.set_default_timeout(240000); K = []
    s.on('pageerror', lambda e: K.append(str(e.stack or e)[:400]))
    s.add_init_script("localStorage.getItem('heide.ui')||localStorage.setItem('heide.ui',JSON.stringify({gq:'%s',unit:3,mult:1,uv:1,hint:1,th:1,rh:1,ton:0}));" % o.stufe + JS)
    # Fehlt ein Foto im Ordner bilder/, fragt die App Commons. Das wird hier nachgestellt.
    s.route('https://*.wikimedia.org/**', lambda r: r.fulfill(json={'query': {'pages': [{'imageinfo': [{'thumburl': 'https://upload.wikimedia.org/x.svg', 'thumbwidth': 500, 'thumbheight': 333, 'user': 'Test', 'descriptionurl': 'https://commons.wikimedia.org/wiki/File:X.jpg', 'extmetadata': {}}]}]}}, headers={'Access-Control-Allow-Origin': '*'}) if 'api.php' in r.request.url else r.fulfill(body='<svg xmlns="http://www.w3.org/2000/svg" width="500" height="333"><rect width="500" height="333" fill="#486"/></svg>', headers={'Content-Type': 'image/svg+xml'}))
    s.goto(f'http://127.0.0.1:{srv.server_port}/test/'); s.wait_for_function('window.__t', polling=250); s.evaluate('()=>step(40,3)')
    def bild(n):
        if o.bilder: s.wait_for_timeout(500); s.evaluate("()=>step(50,2,1)"); s.screenshot(path=f'{o.bilder}/{n}.png')
    s.evaluate("()=>{document.querySelector('#m2').click();step(20,1);document.querySelector('#dlg #go').click();step(40,3);window.hin=k=>{__t.flyTo(__t.PTS.find(p=>p.k===k));step(100,60)}}")
    s.evaluate("()=>hin('wueste')")
    pruefe('ohne Wahl keine Kreise, Knopf ist da', s.evaluate("document.querySelector('#taf').hidden") and s.is_visible('#bTaf')); 
    s.evaluate("()=>{document.querySelector('#bTaf').click();step(50,2)}"); s.wait_for_timeout(700)
    r = s.evaluate("[...document.querySelectorAll('#taf .tk')].map(e=>[e.dataset.k,e.classList.contains('da')])")
    pruefe('Kreise mit Fotos', len(r) == 5 and all(x[1] for x in r), r); bild('tafel-wueste')
    ort = s.evaluate("()=>{const o={};for(const p of __t.PTS)o[p.k]=__t.tafWahl(p,7,0);return o}")
    pruefe('jeder Standort hat sieben verschiedene Arten', all(len(set(v)) == 7 for v in ort.values()), json.dumps(ort))
    r = s.evaluate("()=>{__t.tafWahl(__t.PTS[0],5,0);const P=__t.taf.werte.P;return Object.fromEntries(__t.PTS.map(p=>[p.k,[Object.fromEntries(Object.entries(P[p.k].A).map(([a,v])=>[a,Math.round(v*100)])),__t.TAF_ORT[p.k].split(' ').map(k=>k+' '+Math.round(P[p.k].S[k]*100))]]))}")
    pruefe('Leitarten passen zum Gelände', all(float(x.split()[1]) >= 1 for v in r.values() for x in v[1]), json.dumps(r))
    pruefe('Standorte unterscheiden sich', len({tuple(sorted(v)) for v in ort.values()}) >= 11)
    fehl = s.evaluate("()=>{const o={};for(const p of __t.PTS)for(let i=0;i<6;i++){const L=__t.tafWahl(p,5,i);if(L.length!==5||new Set(L).size!==5)o[p.k+i]=L}return o}")
    pruefe('Weiterblättern bleibt voll', not fehl, fehl)
    a = s.evaluate("__t.taf.L.join()"); s.evaluate("()=>{document.querySelector('#tafN').click();step(50,2)}"); c = s.evaluate("__t.taf.L.join()")
    pruefe('Andere Tiere', not set(a.split(',')) & set(c.split(',')), (a, c))
    s.click('#taf .tk >> nth=0'); s.wait_for_timeout(700)
    pruefe('Antippen öffnet die Erklärung mit Foto und Urheber', s.is_visible('#dlg h2') and 'Wikimedia Commons' in s.inner_text('#dlg')); bild('tafel-info'); s.evaluate("()=>{document.querySelector('#iX').click();step(40,2)}")
    pruefe('danach steht die Tafel noch', s.evaluate("!document.querySelector('#taf').hidden"))
    for k in ('schwarzstorch', 'pirol'):
        s.evaluate("k=>__t.info('t:'+k)", k); pruefe(f'Erklärung {k}', len(s.inner_text('#dlg')) > 500 and 'undefined' not in s.inner_text('#dlg')); s.evaluate("()=>document.querySelector('#iX').click()")
    s.evaluate("()=>{hin('graben');step(50,2)}"); s.wait_for_timeout(900)
    r = s.evaluate("[...document.querySelectorAll('#taf .tk')].map(e=>[e.dataset.k,e.classList.contains('da')])"); pruefe('Am Großen Graben die drei Arten der Auwald-Tafel', {'schwarzstorch', 'pirol', 'rotbauchunke'} <= {x[0] for x in r} and all(x[1] for x in r), r)
    for w, h in ((390, 780), (375, 600), (430, 860), (820, 1100), (1106, 718), (1366, 950), (844, 390)):
        s.set_viewport_size({'width': w, 'height': h}); s.evaluate("()=>{step(50,4);__t.openTab(null);step(50,3)}"); E = {}
        for k in ('turm', 'wueste', 'ferbitz', 'graben', 'hasenheide', 'plettenberg'):
            s.evaluate("k=>{hin(k);step(50,2)}", k); r = s.evaluate(LAGE)
            if r['f'] or r['n'] < 3: E[k] = r
            if k in ('ferbitz', 'graben') : bild(f'tafel-{w}-{k}')
        pruefe(f'nichts überlappt ({w}x{h})', not E, E or r)
    s.set_viewport_size({'width': 390, 'height': 780}); s.evaluate("()=>{step(50,4);document.querySelector('#vBack').click();step(100,60)}")
    pruefe('im Luftbild verborgen', s.evaluate("document.querySelector('#taf').hidden") and not s.is_visible('#bTaf'))
    s.evaluate("()=>hin('turm')"); pruefe('bleibt für den nächsten Standort an', s.evaluate("!document.querySelector('#taf').hidden"))
    s.evaluate("()=>{document.querySelector('#bTaf').click();step(50,2)}"); pruefe('wieder aus', s.evaluate("document.querySelector('#taf').hidden"))
    s.evaluate("()=>{document.querySelector('#bHome').click();step(40,3)}"); bild('tafel-start'); s.evaluate("()=>{document.querySelector('#m6').click();step(100,60)}")
    pruefe('Start aus dem Menü', s.evaluate("!document.querySelector('#taf').hidden") and s.inner_text('#date').startswith('2026'), s.inner_text('#date')); bild('tafel-menue')
    r = s.evaluate("()=>{const da=j=>{__t.hy=j;return Object.keys(__t.TI).filter(k=>__t.tafDa(k))};return[da(1900),da(2026)]}")
    pruefe('Zeit zählt: 1900 ohne Wisent und Waschbär', not {'wisent', 'waschbaer', 'pferd'} & set(r[0]) and {'wisent', 'waschbaer', 'pferd'} <= set(r[1]))
    r = s.evaluate("()=>{const o=[];for(const j of[1900,2026]){__t.hy=j;step(50,3);o.push(__t.taf.L.join())}return o}"); pruefe('Tafel folgt dem Jahr', r[0] != r[1], r)
    pruefe('keine Fehlermeldungen', not K, K[:3]); b.close()
print('Fehler:', F); sys.exit(bool(F))
