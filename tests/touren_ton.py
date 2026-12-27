#!/usr/bin/env python3
"""Jeder in den Streifzügen angekündigte Ruf muss wirklich zu hören sein: gemessen wird das Tonsignal am Ausgang.
  python3 tests/touren_ton.py"""
import functools, http.server, math, pathlib, re, sys, threading, time
from playwright.sync_api import sync_playwright
W = pathlib.Path(__file__).resolve().parent.parent
JS = (pathlib.Path(__file__).parent / 'verhalten.py').read_text(encoding='utf8').split('JS = """')[1].split('"""')[0]
class D(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(D, directory=str(W))); threading.Thread(target=srv.serve_forever, daemon=True).start()
F = []
def pruefe(n, ok, z=''):
    print('ok     ' if ok else 'FEHLER ', n, str(z)[:600], flush=True); ok or F.append(n)
MESS = """async ms=>{const t=__t,A=t.AU;if(!window.__an){__an=A.c.createAnalyser();__an.fftSize=4096;const f=A.c.createBiquadFilter();f.type='highpass';f.frequency.value=120;A.lim.connect(f);f.connect(__an)}
 const d=new Float32Array(4096),L=[],E=Date.now()+ms;while(Date.now()<E){__an.getFloatTimeDomainData(d);let s=0;for(const v of d)s+=v*v;L.push(Math.sqrt(s/4096));await new Promise(r=>setTimeout(r,80))}return L}"""
db = lambda v: round(20 * math.log10(max(v, 1e-6)), 1)
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    s = b.new_page(viewport={'width': 900, 'height': 600}); s.set_default_timeout(240000); K = []; s.on('pageerror', lambda e: K.append(str(e.stack or e)[:400]))
    s.add_init_script("if(!localStorage.getItem('heide.ui'))localStorage.setItem('heide.ui',JSON.stringify({gq:'spar',unit:1,mult:1,uv:1,hint:1,th:1}));" + JS)
    s.route('https://*.wikimedia.org/**', lambda r: r.abort())
    s.goto(f'http://127.0.0.1:{srv.server_port}/test/'); s.wait_for_function('window.__t', polling=250); s.evaluate('()=>step(40,3)'); s.wait_for_timeout(500)
    P = s.evaluate("Object.entries(__t.TOUR).flatMap(([k,T])=>T.S.flatMap((S,i)=>S.t.map((z,j)=>[k,i,j,Array.isArray(z)?z[1].s||'':'',Array.isArray(z)?z[0]:z])))")
    # Wörter, die einen Laut ankündigen, brauchen auch einen
    ohne = [q[:3] for q in P if not q[3] and re.search(r'\b(Diese Rufe|Dieses Röhren|Der Gesang|rufen|zirpen|singt|Hör )', q[4])]
    pruefe('Jeder angekündigte Laut hat eine Stimme', not ohne, ohne)
    alt = None
    for k, i, j, v, t in [q for q in P if q[3]]:
        if alt != k:
            if alt: s.evaluate("()=>{document.querySelector('#rB').click();step(100,3)}"); s.wait_for_timeout(1500); s.evaluate('()=>step(100,3)')
            s.evaluate(f"()=>{{document.querySelector('#m5').click();document.querySelector('#dlg [data-t={k}]').click();step(100,3)}}"); s.wait_for_timeout(1500); alt = k
        s.evaluate(f"()=>{{step(100,3);__t.tourStation({i})}}"); s.wait_for_timeout(1800); s.evaluate('()=>step(100,3)')
        for _ in range(j): s.evaluate('()=>__t.tourVor()')
        s.evaluate('()=>{__t.rest.tour.ruhe=1e12;__t.klStill()}')  # ohne zufällige Stimmen vergleichen
        s.wait_for_timeout(16000 if any(q[:2] == [k, i] and q[2] < j and q[3] for q in P) else 3000); vor = s.evaluate(MESS, 1200)
        # Vorausladen läuft seit dem Start der Tour; der Text davor steht über zehn Sekunden
        T = time.time(); s.wait_for_function("v=>!__t.KLQ||!__t.KLQ[v]||__t.KB[v]&&__t.KB[v].b", arg=v, polling=200, timeout=12000); warte = round(time.time() - T, 1)
        # Zwei fremde Stimmen laufen schon: früher blieb der Ruf dann stumm
        s.evaluate("()=>{for(const q of['meise','rabe'])__t.VO[q]()}"); s.wait_for_timeout(300)
        s.evaluate("()=>{__t.tourVor();step(50,1)}"); L = s.evaluate(MESS, 7000)
        g = sorted(vor)[len(vor) // 2]; laut = sorted(L)[int(len(L) * .85)]; ab = next((n for n, x in enumerate(L) if x > max(.012, g * 1.8)), None)
        r = s.evaluate("()=>({j:__t.rest.tour.j,ruf:__t.rest.tour.ruf,k:Object.keys(__t.KLA_),knopf:document.querySelector('#fS').textContent+document.querySelector('#fS').hidden,st:__t.AU.c.state,da:!!(__t.KB[__t.rest.tour.ruf]||{}).b})")
        pruefe(f'{k} {i + 1}/{j + 1} {v}', r['j'] == j and r['ruf'] == v and laut > .02 and laut > g * 2 and ab is not None and ab * .08 < 4, (f'Hintergrund {db(g)} dB, Ruf {db(laut)} dB, nach {None if ab is None else round(ab * .08, 1)} s', r['k'], 'gewartet', warte, r['st']))
    s.evaluate("()=>document.querySelector('#rK').click()"); s.evaluate('()=>step(50,2)'); pruefe('Ton aus: Knopf bietet Einschalten an', s.evaluate("!document.querySelector('#fS').hidden&&document.querySelector('#fS').textContent==='Ton einschalten'"))
    s.evaluate("()=>document.querySelector('#fS').click()"); s.wait_for_timeout(1500); L = s.evaluate(MESS, 3000); pruefe('Einschalten holt den Ruf nach', max(L) > .02, db(max(L)))
    pruefe('keine Skriptfehler', not K, K[:3]); b.close()
print(f'\n{len(F)} fehlerhaft'); sys.exit(1 if F else 0)
