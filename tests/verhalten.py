#!/usr/bin/env python3
"""Beobachtet jede Art eine Weile und prüft: passende Pflanzen, Flug, Sprünge, keine Ausreißer.
  python3 tests/verhalten.py [--bilder ORDNER]"""
import argparse, functools, http.server, json, pathlib, sys, threading
from playwright.sync_api import sync_playwright
W = pathlib.Path(__file__).resolve().parent.parent
p = argparse.ArgumentParser(); p.add_argument('--bilder'); p.add_argument('--nur', default=''); p.add_argument('--lang', type=int, default=90); o = p.parse_args()
class D(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(D, directory=str(W))); threading.Thread(target=srv.serve_forever, daemon=True).start()
JS = """
window.__q=[];window.__T=1000;window.requestAnimationFrame=f=>{window.__q.push(f);return 1};performance.now=()=>window.__T;
const gp=WebGL2RenderingContext.prototype;for(const k of['drawElements','drawArrays','drawArraysInstanced','drawElementsInstanced','blitFramebuffer']){const a=gp[k];gp[k]=function(...q){if(!window.__skip)return a.apply(this,q)}}
window.step=(ms,n=1,m=0)=>{for(let i=0;i<n;i++){window.__skip=!(m&&i===n-1);window.__T+=ms;const q=window.__q;window.__q=[];q.forEach(f=>f(window.__T))}};
/* setzt eine Art aus und beobachtet sie */
window.schau=(k,monat,orte,sek,uhr)=>{const t=__t,e={art:k,da:0};t.setSpeed&&t.setSpeed(0);for(const ort of orte){
  t.G.m=monat;t.acc=(14+(uhr||10.5)/24)/[31,28,31,30,31,30,31,31,30,31,30,31][monat];t.applyScene();
  /* Das Wetter hängt am Zufall des Spielstands. Hier zählt das Verhalten, also einen Tag wählen, an dem die Art auch unterwegs ist */
  for(let q=1;q<500&&t.grad()<t.warmAb(k)+2;q++)t.G.seed=q;
  t.flyTo(t.PTS.find(p=>p.k===ort));step(100,70);t.applyScene();step(50,2);
  let g=null;for(let v=0;v<60&&!g;v++){for(const q in t.SPERR)t.SPERR[q]=0;t.GA.length=0;g=nurArt(k);if(!g){t.cam.vy+=.35}}
  if(!g)continue;e.da++;e.ort=ort;const S=e.txt=e.txt||{};let n=e.n||0,letzt={},sprung=e.sprung||0,nan=e.nan||0,hoch=e.hoch||0,tief=e.tief||0,luft=e.luft||0,wege=e.wege||0;const o0=[g.x,g.z];
  for(let i=0;i<sek*20;i++){g.t0=__T;g.dau=1e9;for(let j=t.GA.length-1;j>=0;j--)if(t.GA[j]!==g)t.GA.splice(j,1);step(50,1);const H=t.hit.filter(h=>h.g===g);if(!H.length)continue;const h=H[0];n++;const b=t.hAt(h.x,h.z);if(!isFinite(h.x+h.y+h.z))nan++;
   const a=g.A&&g.A[0],s=h.txt||(a&&a.kl?(a.kl.sp?'springt':a.kl.sitz?'frisst im Baum':'klettert'):g.v);S[s]=(S[s]||0)+1;if(h.y-b>1.2)hoch++;if(h.y-b<-.4)tief++;if(g.um)luft++;
   if(letzt.x!=null){const d=Math.hypot(h.x-letzt.x,h.y-letzt.y,h.z-letzt.z);if(d>1.5)sprung++;wege+=d}letzt={x:h.x,y:h.y,z:h.z}}
  Object.assign(e,{n,sprung,nan,hoch,tief,luft,wege,kopf:g.n});if(e.da>1)break}
 return e};
window.nurArt=k=>{const t=__t,o={...t.SEL};let g=null;for(const q in t.FA)if(q!==k)t.SEL[q]=1e-12;t.SEL[k]=1e6;try{g=t.gast(1,0,null,1)}finally{for(const q in t.SEL)delete t.SEL[q];Object.assign(t.SEL,o)}if(g&&g.k!==k){t.GA.length=0;return null}return g};
"""
ORTE = {'w': ['ferbitz', 'graben', 'eichberg', 'upstall'], 'o': ['nordheide', 'hasenheide', 'wueste', 'upstall', 'priort'], 'b': ['hitzberge', 'plettenberg', 'wolfsberg', 'eichberg', 'upstall', 'graben']}
ART = {  # Art: Monat (0 = Januar), Orte, Uhrzeit
 'pfauenauge': (7, 'owb'), 'zitronenfalter': (6, 'bow'), 'samtfalter': (7, 'ob'), 'widder': (6, 'ob'), 'blaeuling': (6.6, 'w'), 'schwalbenschwanz': (6, 'ob'), 'feuerfalter': (6, 'ob'), 'schachbrett': (6, 'ob'), 'trauermantel': (6, 'bw'), 'grossfuchs': (3, 'bo'), 'schiller': (6, 'bw'), 'kaisermantel': (6, 'bow'), 'aurorafalter': (4, 'wb'), 'admiral': (8, 'bow'), 'distelfalter': (6, 'ob'), 'weinschwaermer': (5, 'owb', 21.9), 'hornisse': (7, 'b'), 'holzbiene': (5, 'ob'), 'erdhummel': (6, 'owb'), 'rosenkaefer': (5, 'bow'), 'prachtlibelle': (6, 'w'), 'plattbauch': (5, 'wo'), 'libelle': (7, 'wb'), 'widderbock': (5, 'bow'), 'eichenbock': (5, 'bow'), 'mantis': (8, 'ob'), 'heupferd': (7, 'ob'),
 'star': (8, 'owb'), 'kiebitz': (3, 'w'), 'heidelerche': (4, 'ob'), 'neuntoeter': (5, 'bo'), 'schwarzkehlchen': (5, 'ob'), 'stieglitz': (8, 'ob'), 'meise': (4, 'b'), 'haeher': (9, 'b'), 'rabe': (5, 'bo'), 'specht': (3, 'b'), 'goldammer': (5, 'bo'), 'wiedehopf': (5, 'ob'), 'graureiher': (5, 'w'), 'eichhoernchen': (5, 'b')}
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    s = b.new_page(viewport={'width': 700, 'height': 700}); s.set_default_timeout(600000); K = []
    s.on('pageerror', lambda e: K.append(str(e)[:400])); s.add_init_script("localStorage.setItem('heide.ui',JSON.stringify({gq:'hoch',unit:0,mult:1,uv:1,hint:1,th:1,rh:1}));" + JS)
    s.goto(f'http://127.0.0.1:{srv.server_port}/test/'); s.wait_for_function('window.__t', timeout=120000, polling=250)
    s.evaluate("step(40,2);document.getElementById('m2').click();[...document.querySelectorAll('#dlg button')].pop().click();step(40,2);Object.defineProperty(__t.scene,'fall',{get:()=>window.__regen||'',set(){}});0")
    schlecht = []
    for k, v in ART.items():
        if o.nur and k not in o.nur.split(','): continue
        orte = [q for z in v[1] for q in ORTE[z]]
        e = s.evaluate("([k,m,o,s,u])=>schau(k,m,o,s,u)", [k, int(v[0]), orte, o.lang, v[2] if len(v) > 2 else None])
        if not e['da'] or not e.get('n'): print(f'{k:16} -- kein passender Platz gefunden'); schlecht.append(k); continue
        n = e['n']; t = sorted(e['txt'].items(), key=lambda q: -q[1])
        print(f"{k:16} hoch {100*e['hoch']//n:3}%  Luft {100*e['luft']//n:3}%  Weg {e['wege']/n*20:5.2f} m/s  Sprünge {e['sprung']} NaN {e['nan']} tief {e['tief']} n={e['kopf']} | " + ', '.join(f'{a} {100*c//n}%' for a, c in t[:5]))
        if e['nan'] or e['tief'] > n*.02: schlecht.append(k)
        if o.bilder:
            s.evaluate('''k=>{const t=__t;for(let i=0;i<1200;i++){const h=t.hit.find(h=>h.k===k),a=h&&h.g&&h.g.A&&h.g.A[0];if(h&&(/saugt|legt|sammelt|sonnt|sitzt/.test(h.txt||'')||h.g.um&&h.g.um.art==='schwarm'&&__T-h.g.um.t0>4000||a&&a.kl&&(a.kl.sitz||a.kl.sp)||h.g&&h.g.v==='sitz'&&h.g.halm||h.g&&h.g.fest))break;if(h)h.g.t0=__T;step(50,1)}const h=t.hit.find(h=>h.k===k);if(!h)return;h.g.t0=__T;const p=t.cam.pt,d=Math.hypot(h.x-p.x,h.z-p.z),E=t.PO.e;t.cam.vy=Math.atan2(h.x-E[0],-(h.z-E[2]));t.cam.vp=Math.atan2(h.y+h.s/2-E[1],d);t.cam.fov=h.g.um&&h.g.n>5?38:Math.max(4,Math.min(40,h.s/d*57.3*6));step(50,1,1)}''', k); s.screenshot(path=f'{o.bilder}/v_{k}.png')
    if not o.nur:
        r = s.evaluate("()=>{const t=__t;t.G.m=6;t.acc=(14+10.5/24)/31;t.applyScene();t.flyTo(t.PTS.find(p=>p.k==='nordheide'));step(100,90);const z=()=>t.GA.filter(g=>t.MAG[g.k]&&!t.MAG[g.k].fest&&!g.fl).length;step(50,300);const a=z();window.__regen='regen';step(50,300);const b=z();window.__regen='';return [a,b]}")
        print('fliegende Insekten bei trockenem Wetter und bei Regen:', r)
        if not r[0] or r[1]: schlecht.append('Regen')
        l = s.evaluate("()=>{const f=[];for(const k in __t.MAG){const h=__t.lebText(k);if(!h||/undefined|NaN/.test(h))f.push(k)}for(const k of __t.FK){const h=__t.gaesteText(k);if(/undefined/.test(h))f.push('p:'+k)}return f}")
        print('Lexikontexte mit Fehlern:', l or 'keine'); schlecht += l
    print('Fehlermeldungen:', K[:4] or 'keine'); print('auffällig:', schlecht or 'nichts'); b.close()
sys.exit(bool(K or schlecht))
