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
MESS = """async ms=>{const e=__t.TA.e,c=__t.AU.c,an=c.createAnalyser(),d=new Float32Array(4096),L=[],S=e.captureStream();an.fftSize=4096;let q=null,m=null;const E=Date.now()+ms;while(Date.now()<E){const T=S.getAudioTracks().filter(x=>x.readyState==='live').pop();if(T&&T!==q){if(m)m.disconnect();q=T;m=c.createMediaStreamSource(new MediaStream([T]));m.connect(an)}an.getFloatTimeDomainData(d);let s=0;for(const v of d)s+=v*v;L.push(Math.sqrt(s/4096));await new Promise(r=>setTimeout(r,80))}if(m)m.disconnect();S.getTracks().forEach(x=>x.stop());return L}"""
db = lambda v: round(20 * math.log10(max(v, 1e-6)), 1)
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    s = b.new_page(viewport={'width': 900, 'height': 600}); s.set_default_timeout(240000); K = []; s.on('pageerror', lambda e: K.append(str(e.stack or e)[:400]))
    s.add_init_script("if(!localStorage.getItem('heide.ui'))localStorage.setItem('heide.ui',JSON.stringify({gq:'spar',unit:1,mult:1,uv:1,hint:1,th:1}));" + JS)
    s.on('response', lambda r: r.status >= 400 and '/klang/' in r.url and F.append(r.url)); s.route('https://*.wikimedia.org/**', lambda r: r.abort())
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
        s.evaluate("()=>{for(const q of['meise','rabe'])__t.VO[q]()}")  # fremde Stimmen dürfen den Ruf nicht verdrängen
        s.evaluate("()=>{__t.tourVor();step(50,1)}"); L = s.evaluate(MESS, 3500); laut = sorted(L)[int(len(L) * .85)]
        r = s.evaluate("()=>{step(50,1);const R=__t.rest.tour,e=__t.TA.e;return{j:R.j,ruf:R.ruf,src:__t.TA.k,zeit:e.currentTime,laut:__t.TA.laut,muted:e.muted,vol:e.volume,titel:document.querySelector('#fN').textContent,knopf:document.querySelector('#fS').textContent,da:!document.querySelector('#fS').hidden}}")
        pruefe(f'{k} {i + 1}/{j + 1} {v}', r['j'] == j and r['ruf'] == r['src'] == v and r['zeit'] > 1.5 and r['laut'] and not r['muted'] and r['vol'] == 1 and r['da'] and 'Du hörst' in r['titel'] and laut > .05, (f'{db(laut)} dB', r))
    s.evaluate("()=>{const e=__t.TA.e;window.__p=e.play;e.play=()=>Promise.reject(new DOMException('x','NotAllowedError'));document.querySelector('#fS').click()}"); s.wait_for_timeout(300)
    pruefe('Gesperrter Ton wird gemeldet', s.evaluate("document.querySelector('#fS').textContent==='Ton einschalten'")); s.evaluate("()=>{delete __t.TA.e.play;document.querySelector('#fS').click()}"); s.wait_for_timeout(1500); pruefe('Tippen gibt ihn frei', s.evaluate('__t.TA.laut===1'))
    s.evaluate("()=>document.querySelector('#fP').click()"); pruefe('Anhalten stoppt den Ruf', s.evaluate('__t.TA.e.paused')); s.evaluate("()=>document.querySelector('#fP').click()")
    s.evaluate("()=>document.querySelector('#rK').click()"); s.evaluate('()=>step(50,2)'); pruefe('Ton aus: Knopf bietet Einschalten an', s.evaluate("!document.querySelector('#fS').hidden&&document.querySelector('#fS').textContent==='Ton einschalten'"))
    s.evaluate("()=>document.querySelector('#fS').click()"); s.wait_for_timeout(1500); pruefe('Einschalten holt den Ruf nach', s.evaluate('__t.TA.laut===1&&!__t.TA.e.paused'))
    s.evaluate("()=>{document.querySelector('#rB').click();step(100,3)}"); s.wait_for_timeout(1500); pruefe('Verlassen stoppt den Ruf', s.evaluate('__t.TA.e.paused')); s.evaluate("()=>{step(100,3);document.querySelector('#m5').click();document.querySelector('#tT').click()}"); s.wait_for_timeout(1500); pruefe('Ton testen in der Auswahl', 'Du hörst: Kranich' in s.inner_text('#tH'), s.inner_text('#tH'))
    pruefe('keine Skriptfehler', not K, K[:3]); b.close()
print(f'\n{len(F)} fehlerhaft'); sys.exit(1 if F else 0)
