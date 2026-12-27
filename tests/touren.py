#!/usr/bin/env python3
"""Geführte Streifzüge: jede Tour läuft durch, Zeit, Tiere und Texte passen, danach ist alles wie vorher.
  python3 tests/touren.py [--bilder ORDNER] [--stufe spar|hoch|ultra] [--nur bruch]"""
import argparse, functools, http.server, pathlib, sys, threading
from playwright.sync_api import sync_playwright
W = pathlib.Path(__file__).resolve().parent.parent
JS = (pathlib.Path(__file__).parent / 'verhalten.py').read_text(encoding='utf8').split('JS = """')[1].split('"""')[0]
p = argparse.ArgumentParser(); p.add_argument('--bilder'); p.add_argument('--stufe', default='spar'); p.add_argument('--nur'); o = p.parse_args()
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
    s.add_init_script("if(!localStorage.getItem('heide.ui'))localStorage.setItem('heide.ui',JSON.stringify({gq:'%s',unit:1,mult:1,uv:1,hint:1,th:1,ton:0}));" % o.stufe + JS)
    s.route('https://*.wikimedia.org/**', lambda r: r.abort())
    s.goto(f'http://127.0.0.1:{srv.server_port}/test/'); s.wait_for_function('window.__t', polling=250); s.evaluate('()=>step(40,3)')
    def bild(n):
        if o.bilder: s.evaluate('()=>step(50,2,1)'); s.screenshot(path=f'{o.bilder}/{n}.png')
    lauf = lambda ms=100, n=10: s.evaluate(f'()=>step({ms},{n})')
    bild('start'); s.evaluate("()=>document.querySelector('#m5').click()")
    TK = s.evaluate('Object.keys(__t.TOUR)')
    pruefe('Auswahl zeigt alle', s.locator('#dlg [data-t]').count() == len(TK) >= 6, s.locator('#dlg [data-t] small').all_inner_texts()); bild('auswahl'); s.evaluate("()=>document.querySelector('#tT').click()"); s.wait_for_timeout(900); bild('tontest')
    pruefe('Orte und Stimmen gibt es', s.evaluate("""()=>{const o=[];for(const [k,T] of Object.entries(__t.TOUR))T.S.forEach((S,i)=>{if(S.herde==null&&!__t.PTS.find(p=>p.k===S.p))o.push(k+i+' Ort');for(const z of S.t)if(Array.isArray(z)){if(z[1].s&&!__t.VO[z[1].s])o.push(k+i+z[1].s);if(z[1].g&&!__t.TI[z[1].g])o.push(k+i+z[1].g)}});return o}""") == [])
    T0 = s.evaluate('JSON.stringify(__t.TOUR)')
    for n, k in enumerate([o.nur] if o.nur else TK):
        s.evaluate(f"()=>{{if(document.querySelector('#dlg').hidden)document.querySelector('#m5').click();document.querySelector('#dlg [data-t={k}]').click()}}"); L = []; Z = []; alt = None; shot = set()
        soll = s.evaluate(f"__t.TOUR['{k}'].S.map(S=>S.t.map(z=>Array.isArray(z)?z[0]:z)).flat()")
        for i in range(1500):
            lauf(100, 12)
            r = s.evaluate("""()=>{const R=__t.rest.tour,S=__t.TOUR[R.k].S[R.i];return{i:R.i,j:R.j,t:document.querySelector('#fT').textContent,f:R.fertig||0,h:R.h,m:__t.ZT.m,d:__t.ZT.d,hr:__t.scene.hr,fall:__t.scene.fall,neb:__t.scene.neb,snow:__t.scene.snow,gew:__t.scene.gew,gez:R.gez,g:__t.TOUR[R.k].S.reduce((a,s,x)=>a.concat(s.t.filter((z,y)=>Array.isArray(z)&&z[1].g&&(x<R.i||x===R.i&&y<=R.j)).map(z=>z[1].g)),[]).pop(),busy:__t.rest.busy,sicht:__t.rest.gz}}""")
            if r['f']: break
            if r['j'] >= 0 and (not L or L[-1] != r['t']):
                L.append(r['t']); Z.append((r['i'], r['j'], r['g'], None))
            if r['j'] >= 0 and r['gez'] and Z: Z[-1] = (*Z[-1][:3], r['gez'])
            if k == 'winter' and r['i'] == 0 and r['j'] == 1 and 'toast' not in shot:
                shot.add('toast'); q = s.evaluate("()=>{const e=document.querySelector('#toast'),b=e.getBoundingClientRect();return[e.hidden,b.height,b.bottom,document.querySelector('#fU').getBoundingClientRect().top]}"); pruefe('Hinweis verdeckt den Text nicht', q[0] or q[1] < 90 and q[2] < q[3], q)
            if r['j'] == 1 and r['i'] not in shot and not r['busy']:
                shot.add(r['i']); lauf(100, 25); bild(f"{k}-{r['i']}")
        gez = {x[3] for x in Z if x[3]}; want = {x[2] for x in Z if x[2]}
        pruefe(f'{k}: alle Zeilen laufen von selbst', L == soll and r['f'], (len(L), len(soll), r))
        pruefe(f'{k}: angekündigte Tiere gezeigt', len(want - gez) <= 1, dict(fehlt=sorted(want - gez), gezeigt=sorted(gez)))
        Tm = s.evaluate(f"[__t.TOUR['{k}'].m,__t.TOUR['{k}'].d]"); pruefe(f'{k}: Datum stimmt', [r['m'], r['d']] == Tm, (r['m'], r['d'], round(r['hr'], 2)))
        pruefe(f'{k}: Ende bietet Auswahl', s.is_visible('#fH') and not s.is_visible('#fW'))
        if n == 0:
            s.evaluate("()=>document.querySelector('#fH').click()"); lauf(100, 10); r = s.evaluate("()=>({w:!!__t.rest,t:__t.rest.tour,m:__t.ZT.m,b:document.querySelector('#fU').hidden})"); pruefe('Hier bleiben: Verweilen mit echter Uhr', r['w'] and not r['t'] and r['b'], r)
        s.evaluate("()=>{document.querySelector('#rB').click();step(100,3)}"); s.wait_for_timeout(1500); lauf(100, 5); pruefe(f'{k}: zurück im Start', s.evaluate("!__t.rest&&document.querySelector('#fU').hidden&&getComputedStyle(document.querySelector('#start')).display!=='none'"))
    s.evaluate("()=>document.querySelector('#m5').click()"); pruefe('Haken nach dem Ende', '✓' in s.inner_text('#dlg')); s.evaluate("()=>{document.querySelector('#dlg [data-t=brunft]').click();step(100,5)}"); s.wait_for_timeout(1500); lauf(100, 60)
    t = lambda: s.evaluate("()=>{const R=__t.rest.tour;return[R.i,R.j,!!R.halt]}")
    a = t(); s.evaluate("()=>{document.querySelector('#fP').click();step(100,300)}"); c = t(); pruefe('Anhalten hält an', c[:2] == a[:2] and c[2], (a, c))
    s.evaluate("()=>{document.querySelector('#fW').click();document.querySelector('#fW').click()}"); c = t(); pruefe('Weiter', c[1] == a[1] + 2, c); s.evaluate("()=>document.querySelector('#fB').click()"); pruefe('Zurück', t()[1] == a[1] + 1)
    s.evaluate("()=>{document.querySelector('#fP').click();step(100,5)}")
    for w, h in ((390, 780), (780, 390), (1366, 1024)):
        s.set_viewport_size({'width': w, 'height': h}); lauf(50, 4)
        r = s.evaluate("""()=>{const q=e=>{const b=document.querySelector(e).getBoundingClientRect();return[b.left,b.top,b.right,b.bottom].map(Math.round)},B=[...document.querySelectorAll('#fK button')].map(e=>{const b=e.getBoundingClientRect();return[Math.round(b.height),e.scrollWidth<=e.clientWidth+1]});return{f:q('#fU'),z:q('.rz'),B,w:innerWidth,h:innerHeight}}""")
        f, z = r['f'], r['z']; frei = z[3] <= f[1] or z[0] >= f[2]
        pruefe(f'Kasten passt ({w})', f[0] >= 0 and f[2] <= r['w'] and f[3] <= r['h'] and frei and all(x[0] >= 40 and x[1] for x in r['B']), r); bild(f'kasten-{w}')
    s.evaluate("()=>{document.querySelector('#fX').click();step(100,5)}"); pruefe('Beenden', s.evaluate("!__t.rest.tour&&!!__t.rest"))
    pruefe('Touren unverändert', s.evaluate('JSON.stringify(__t.TOUR)') == T0); pruefe('keine Skriptfehler', not K, K[:3]); b.close()
print(f'\n{len(F)} fehlerhaft'); sys.exit(1 if F else 0)
