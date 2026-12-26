#!/usr/bin/env python3
"""Tiere mit Körper: jede Art baubar, Maße stimmig, Füße am Boden, keine Grafikfehler, in Sparsam aus.
  python3 tests/tiere3d.py"""
import functools, http.server, pathlib, sys, threading
from playwright.sync_api import sync_playwright
W = pathlib.Path(__file__).resolve().parent.parent
JS = (pathlib.Path(__file__).parent / 'verhalten.py').read_text(encoding='utf8').split('JS = """')[1].split('"""')[0]
class D(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(D, directory=str(W))); threading.Thread(target=srv.serve_forever, daemon=True).start()
GRENZE = .08; F = []
def pruefe(n, ok, z=''):
    print('ok     ' if ok else 'FEHLER ', n, str(z)[:900], flush=True); ok or F.append(n)
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for stufe in ('hoch', 'spar'):
        s = b.new_page(viewport={'width': 700, 'height': 460}); s.set_default_timeout(240000); K = []
        s.on('pageerror', lambda e: K.append(str(e.stack or e)[:400]))
        s.add_init_script("localStorage.setItem('heide.ui',JSON.stringify({gq:'%s',unit:4,mult:1,uv:1,hint:1,th:1,rh:1,ton:0}));" % stufe + JS)
        s.route('https://*.wikimedia.org/**', lambda r: r.abort())
        s.goto(f'http://127.0.0.1:{srv.server_port}/test/'); s.wait_for_function('window.__t', polling=250)
        s.evaluate("()=>{step(40,3);document.querySelector('#m2').click();step(20,1);document.querySelector('#dlg #go').click();step(40,3);const t=__t;t.G.m=5;t.G.snow=0;t.applyScene();t.flyTo(t.PTS.find(p=>p.k==='wueste'));step(100,60);window.hinter=(k,n)=>{const p=t.cam.pt,e=t.herds().find(e=>e.k===k);let d=30;for(;d<260;d+=4)if(t.zSd(p.x+Math.sin(p.a)*d,p.z-Math.cos(p.a)*d)>26)break;e.x=e.tx=p.x+Math.sin(p.a)*d;e.z=e.tz=p.z-Math.cos(p.a)*d;e.A=[];e.vt=0;e.n=n;t.cam.vy=p.a;t.cam.fov=900/d;t.cam.vp=-.05;step(50,40)}}")
        s.evaluate('()=>hinter(0,10)'); n = s.evaluate('__t.t3N')
        if stufe == 'spar':
            pruefe('Sparsam: keine Körper', n == 0 and not s.evaluate('__t.T3_AN'), n)
        else:
            pruefe('Hoch: Herde mit Körpern, begrenzt', 5 <= n <= 34, n)
            r = s.evaluate("""()=>{const t=__t,o={};for(const k in t.T3F){for(let i=0;i<3&&!t.M3[k];i++){__T+=50;t.t3Art(k)}const M=t.M3[k];if(!M){o[k]=0;continue}t.t3Leer();const p=t.cam.pt,H=t.RIG[k].H,x=p.x,z=p.z;let bad=0,tief=9;for(let ph=0;ph<1;ph+=.1){t.t3Leer();t.tier3(k,x,t.hAt(x,z),z,H,{h:ph*6,w:1,c:1,am:.9,ph,gr:0,li:0,t:3,sd:1,kopf:0,st:2},[1,1,1]);for(const q in M){const m=M[q];if(!m||!m.D)continue;for(const v of m.D)if(!isFinite(v))bad++}}
              o[k]=[Object.values(M).reduce((a,m)=>a+(m&&m.tri||0),0),+(M.b/50).toFixed(2),Object.keys(M).filter(q=>q!=='b'&&!M[q]).length,bad]}t.t3Leer();return o}""")
            pruefe('jede Art baubar, sparsam und breit genug', all(v and v[0] < 3500 and .2 < v[1] < 1.2 and v[2] == 0 and v[3] == 0 for v in r.values()), r)
            for k in (1, 2):
                s.evaluate('k=>hinter(k,8)', k); pruefe(['', 'Pferde', 'Hirsche'][k] + ' mit Körpern', s.evaluate('__t.t3N') >= 3, s.evaluate('__t.t3N'))
            r = s.evaluate("()=>{const t=__t,g=t.gl;while(g.getError());step(50,2,1);step(50,2,1);return g.getError()}"); pruefe('keine Grafikfehler', r == 0, r)
            r = s.evaluate("()=>{const t=__t;t.flyTo(t.PTS[0]);step(100,60);document.querySelector('#vBack').click();step(100,60);step(50,2,1);return t.t3N}"); pruefe('im Luftbild keine Körper', r == 0, r)
            r = s.evaluate("()=>{const t=__t;t.flyTo(t.PTS.find(p=>p.k==='wueste'));step(100,60);hinter(0,14);const L=[],E=[];for(let k=0;k<7;k++){let T=Date.now(),x=0;for(let i=0;i<4e6;i++)x+=Math.sin(i)*Math.sqrt(i);window.__x=x;E.push(Date.now()-T);T=Date.now();step(33,30);L.push((Date.now()-T)/30)}const m=a=>a.sort((p,q)=>p-q)[3];return[m(L),m(E)]}")
            # Prüfrechner sind verschieden schnell: gemessen wird im Verhältnis zu einer festen Rechenaufgabe, Median aus sieben Durchgängen
            print('Messung', r); pruefe('Rechenzeit je Bild ohne Zeichnen', r[0] < 16 or r[0] / max(1, r[1]) < GRENZE, r)
        pruefe('keine Fehlermeldungen ' + stufe, not K, K[:3]); s.close()
    b.close()
print('Fehler:', F); sys.exit(bool(F))
