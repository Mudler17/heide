#!/usr/bin/env python3
"""Wetter, Spuren, Suche und Menügruppen.
  python3 tests/wetter_spuren.py [--bilder ORDNER]"""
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
        if o.bilder: s.evaluate("()=>{document.querySelector('#toast').hidden=true;step(50,2,1)}"); s.screenshot(path=f'{o.bilder}/{n}.png')
    s.evaluate("()=>{document.querySelector('#m2').click();step(20,1);document.querySelector('#dlg #go').click();step(40,3);window.zeit=(m,d,h,seed)=>{const t=__t;t.ui.unit=1;if(seed!=null)t.G.seed=seed;t.G.m=m;t.acc=(d+h/24)/[31,28,31,30,31,30,31,31,30,31,30,31][m];t.setClock();step(40,1)}}")
    r = s.evaluate("""()=>{const t=__t,o={};for(let m=0;m<12;m++){const c={neb:0,gew:0,sch:0,reif:0,regen:0,n:0};for(let q=0;q<25;q++)for(let d=0;d<28;d+=3)for(const h of[7,12,16.5]){t.G.seed=q*37;t.G.m=m;t.ui.unit=1;t.acc=(d+h/24)/[31,28,31,30,31,30,31,31,30,31,30,31][m];const w=t.wetter();c.n++;w.neb>.45&&c.neb++;w.gew>.5&&c.gew++;w.s==='Schauer'&&c.sch++;w.reif>.4&&c.reif++;w.rain&&c.regen++;if(w.gew>.6&&!w.rain)c.falsch=1}for(const k in c)if(k!=='n')c[k]=Math.round(c[k]/c.n*100);o[m]=c}return o}""")
    pruefe('Wetter passt zur Jahreszeit (Prozent der Zeitpunkte)', r['0']['gew'] == 0 and r['6']['gew'] > 0 and r['6']['reif'] == 0 and r['0']['reif'] > 10 and r['9']['neb'] > r['6']['neb'] and all(r[str(m)]['regen'] < 45 for m in range(12)) and not any(v.get('falsch') for v in r.values()), r)
    r = s.evaluate("""()=>{const t=__t;let a=0,n=0;t.ui.unit=0;for(let q=0;q<12;q++){t.G.seed=q*91;t.G.m=6;let v=null;for(let h=0;h<24*8;h+=.05){t.acc=(h/24)/31;const w=t.wetter();if(v!=null)a=Math.max(a,Math.abs(w.cl-v));v=w.cl}}return +a.toFixed(3)}""")
    pruefe('Wolken ziehen ohne Sprünge auf', r < .2, r)
    r = s.evaluate("""()=>{const t=__t;for(let q=0;q<4000;q++){t.G.seed=q;t.G.m=6;t.ui.unit=1;for(let d=1;d<9;d++){t.acc=(d+16/24)/31;const w=t.wetter();if(w.gew>.9&&w.rain){t.setClock();const a=t.scene.nass;t.acc=(d+18.5/24)/31;t.setClock();const b=t.scene.nass,rg=t.scene.fall;t.acc=(d+1+15/24)/31;t.setClock();return{q,d,imRegen:a,danach:b,regen:rg,tagsDrauf:t.scene.nass}}}}}""")
    pruefe('Pfützen bleiben nach dem Regen und trocknen', r['danach'] > .3 and r['tagsDrauf'] < r['danach'], r)
    g = r
    r = s.evaluate("""g=>{const t=__t;t.flyTo(t.PTS.find(p=>p.k==='wueste'));step(100,60);zeit(6,g.d,16,g.q);const L=[];let v=0;for(let i=0;i<3000;i++){step(50,1);if(t.scene.blitz!==v&&t.scene.blitz>0){v=t.scene.blitz;L.push(v)}}return{n:L.length,abstand:Math.min(...L.slice(1).map((x,i)=>x-L[i]))}}""", g)
    pruefe('Blitze selten und einzeln', r['n'] > 2 and r['abstand'] >= 9000, r); bild('gewitter')
    s.evaluate("g=>zeit(6,g.d,18.5,g.q)", g); bild('pfuetzen')
    s.evaluate("()=>{zeit(9,12,8.3,5);Object.assign(__t.scene,{neb:1,cl:.2,fall:''});step(0,0)}"); 
    if o.bilder:
        s.evaluate("()=>{const t=__t;for(let q=0;q<3000;q++){t.G.seed=q;t.G.m=9;t.acc=(12+8.4/24)/31;if(t.wetter().neb>.7)break}zeit(9,12,8.4);t.flyTo(t.PTS.find(p=>p.k==='ferbitz'));step(100,60)}"); bild('nebel')
        s.evaluate("()=>{const t=__t;for(let q=0;q<9000;q++){t.G.seed=q;t.G.m=0;t.acc=(12+9.4/24)/31;const w=t.wetter();if(w.reif>.9&&w.neb<.1&&w.cl<.4)break}t.G.snow=0;zeit(0,12,9.4);t.applyScene();t.flyTo(t.PTS.find(p=>p.k==='wueste'));step(100,60)}"); bild('reif')
        s.evaluate("()=>{const t=__t;for(let q=0;q<9000;q++){t.G.seed=q;t.G.m=4;t.acc=(12+14/24)/31;const w=t.wetter();if(w.fern&&w.cl<.5)break}zeit(4,12,14);t.flyTo(t.PTS.find(p=>p.k==='wueste'));step(100,60);__t.cam.vy=Math.PI*2*t.scene.fr+.1;__t.cam.vp=.08}"); bild('ferner-schauer')
    # Spuren
    r = s.evaluate("""()=>{const t=__t,o={},F=[],leer=[];for(const m of[0,1,3,6,9]){t.G.m=m;for(let d=1;d<27;d+=8){t.G.snow=m<2&&d%2?.6:0;zeit(m,d,11);t.applyScene();for(const p of t.PTS){t.flyTo(p);step(100,45);t.spurenSetzen();const L=t.iY.F;if(p.h<11&&!L.length)leer.push(p.k);for(const f of L){o[f.k]=(o[f.k]||0)+1;const S=t.SPUR[f.k],sd=t.zSd(f.x,f.z),[a,b]=S[2];if(S[3]&&sd*S[3]<0)F.push(f.k+' falsche Zone');if(a<=b?m<a||m>b:m<a&&m>b)F.push(f.k+' falscher Monat '+m);const c=t.cls[t.cell(f.x,f.z)];if(c===6)F.push(f.k+' im Wasser');if(Math.hypot(f.x-p.x,f.z-p.z)<2)F.push(f.k+' zu nah');for(const P of f.P)if(!isFinite(P[1])||S[3]===0&&t.zSd(P[0],P[2])*sd<0)F.push(f.k+' durch den Zaun')}}}}return{o,F:[...new Set(F)],leer:leer.length,fehlt:Object.keys(t.SPUR).filter(k=>!o[k]&&!/^(f_wisent|f_pferd|f_hirsch|losung_hirsch)$/.test(k))}}""")
    pruefe('Spuren liegen richtig, jede kommt vor', not r['F'] and not r['fehlt'], r)
    r = s.evaluate("()=>{const t=__t,f=[];for(const k in t.SPUR){const S=t.SPUR[k];for(const a of[S[1],...S[7]])if(!t.TI[a])f.push(k+':'+a);if(S[7].includes(S[1]))f.push(k)}return f}")
    pruefe('alle Antworten sind Arten der App', not r, r)
    s.evaluate("()=>{const t=__t;t.G.snow=0;let ok=0;for(let d=1;d<28&&!ok;d++)for(const p of t.PTS){zeit(6,d,11);t.applyScene();t.flyTo(p);step(100,45);if(t.iY.F.length&&t.iY.F.some(f=>f.k.startsWith('f_'))){ok=1;break}}}")
    r = s.evaluate("""()=>{const t=__t,f=t.iY.F.find(f=>f.k.startsWith('f_')),p=t.cam.pt;t.cam.vy=Math.atan2(f.x-p.x,-(f.z-p.z));t.cam.vp=-Math.atan2(p.eye[1]-f.y,Math.hypot(f.x-p.x,f.z-p.z));t.cam.fov=40;step(50,3);const q=t.proj(...f.P[f.P.length>>1]);return{k:f.k,x:q[0],y:q[1],getroffen:(t.spurBei(q[0],q[1])||{}).k}}""")
    pruefe('Spur lässt sich antippen', r['getroffen'] == r['k'], r); bild('spur-' + r['k'])
    s.evaluate("k=>{const t=__t;t.spurKarte(t.iY.F.find(f=>f.k===k))}", r['k']); bild('frage')
    q = s.evaluate("""k=>{const S=__t.SPUR[k],D=document.querySelector('#dlg');D.querySelector('[data-w='+S[7][0]+']').click();const a=D.querySelector('#sW').textContent;D.querySelector('[data-w='+S[1]+']').click();return[a,D.querySelector('h2').textContent,!!__t.funde[k],!!JSON.parse(localStorage['heide.funde'])[k]]}""", r['k'])
    pruefe('Bestimmen: falsch, dann richtig, gemerkt', 'passt nicht' in q[0] and q[2] and q[3], q); bild('antwort'); s.evaluate("()=>document.querySelector('#iX').click()")
    if o.bilder:
        for k in ('geweih', 'losung_wisent', 'suhle'):
            ok = s.evaluate("""k=>{const t=__t,ms=k==='geweih'?[2]:[6,3];for(const m of ms)for(let d=0;d<28;d++)for(const p of t.PTS){if(p.h>10)continue;zeit(m,d,11);t.applyScene();t.flyTo(p);step(100,42);const f=t.iY.F.find(f=>f.k===k);if(f){t.cam.vy=Math.atan2(f.x-p.x,-(f.z-p.z));const l=Math.hypot(f.x-p.x,f.z-p.z);t.cam.vp=-Math.atan2(p.eye[1]-f.y,l);t.cam.fov=Math.max(5,Math.min(45,f.s/l*57*(k.startsWith('f_')?4:2.6)));step(50,2);return p.k}}return 0}""", k)
            if ok: bild('fund-' + k)
    # Kernzone: nur im Verweilen, dort auf der Karte gewählt
    s.evaluate("()=>{__t.verweilen();step(100,15)}"); s.wait_for_timeout(1300); s.evaluate("()=>step(100,10)")
    K_ = s.evaluate("()=>{const t=__t,L=[];for(let i=0;i<4000&&L.length<30;i++){const x=3000+Math.random()*3000,z=1500+Math.random()*4000,c=t.cell(x,z);if(t.zSd(x,z)>60&&t.cls[c]!==6&&t.hz(c).F<.4&&t.hz(c).D>.1)L.push([x,z])}window.KP=L;return L.length}")
    kern = {}
    for i in range(min(K_, 26)):
        s.evaluate("i=>{const[x,z]=KP[i];const y=__t.hAt(x,z);__t.place({k:'k'+i,n:'',x,z,h:2.3,a:i,eye:[x,y+2.3,z],t:''})}", i); s.wait_for_timeout(1200); s.evaluate("()=>step(100,12)")
        for f in s.evaluate("()=>{__t.spurenSetzen();return __t.iY.F.map(f=>f.k)}"):
            if f not in kern:
                kern[f] = i
                if o.bilder and f in ('f_wisent', 'f_pferd', 'f_hirsch', 'geweih', 'losung_hirsch'):
                    s.evaluate("k=>{const t=__t,f=t.iY.F.find(f=>f.k===k),p=t.cam.pt,l=Math.hypot(f.x-p.x,f.z-p.z);step(50,2);t.cam.vy=Math.atan2(f.x-p.x,-(f.z-p.z));t.cam.vp=-Math.atan2(p.eye[1]-f.y,l);t.cam.fov=Math.max(5,Math.min(45,f.s/l*57*(k.startsWith('f_')?5:2.6)))}", f); bild('kern-' + f)
    pruefe('Kernzone im Verweilen: Wisent, Pferd und Hirsch', {'f_wisent', 'f_pferd', 'f_hirsch'} <= set(kern), kern)
    s.evaluate("()=>document.querySelector('#rB').click()"); s.wait_for_function('!__t.rest', polling=250); s.wait_for_timeout(600); s.evaluate("()=>step(100,10)")
    # Suche
    r = s.evaluate("""()=>{const t=__t;zeit(5,14,11);t.flyTo(t.PTS.find(p=>p.k==='wueste'));step(100,60);document.querySelector('#vHerd').click();const B=[...document.querySelectorAll('#suchW button')].map(b=>b.textContent),o={};for(const k of['vogel','klein'])for(let i=0;i<6;i++){let g=null;t.finde(h=>g=h,t.SUCH[k][1]);step(60,12);if(g)(o[k]=o[k]||[]).push([g.k,t.SUCH[k][1](g.k)])}return[B,o]}"""); s.wait_for_timeout(300)
    pruefe('Suche fragt nach und findet das Richtige', r[0] == ['Große Tiere', 'Vögel', 'Kleine Tiere', 'Spuren'] and all(len(v) and all(x[1] for x in v) for v in r[1].values()), r); bild('suche')
    s.evaluate("()=>document.querySelector('#suchW [data-s=gross]').click()"); s.wait_for_timeout(200); s.evaluate("()=>step(100,20)"); t = s.inner_text('#toast')
    pruefe('große Tiere: Herde oder Wildtier', any(w in t for w in ('Wisent', 'Wildpferd', 'Pferd', 'Hirsch', 'hirsch', 'Reh', 'Schaf', 'Wildschwein', 'wild', 'Galloway', 'Büffel', 'Schnucke', 'Wolf', 'Konik')), t)
    # Haushalt
    r = s.evaluate("""()=>{const t=__t,o=[];const m0=t.G.money;for(const m of[400000,0,-200000]){t.G.money=m;t.measure(t.G);o.push([m,Math.round(t.G.parts.Haushalt*100)])}t.G.money=m0;return o}""")
    pruefe('Haushalt: Minus im Jahr kostet Punkte', r[0][1] < 80 and r[0][1] > r[1][1] >= r[2][1], r)
    for w, h in ((390, 780), (1106, 718)):
        s.set_viewport_size({'width': w, 'height': h}); s.evaluate("()=>{step(50,4);__t.openTab('spuren');step(50,2);__t.finde}")
        r = s.evaluate("""()=>{const R=q=>document.querySelector(q).getBoundingClientRect(),t=document.querySelector('#toast');t.textContent='Rechts von dir, etwa 10 Meter: Stierkäfer. Tippe an für mehr.';t.hidden=false;const a=R('#toast'),o=q=>{const b=R(q);return b.width&&!(a.right<b.left||a.left>b.right||a.bottom<b.top||a.top>b.bottom)};return{top:o('#top')||false,side:o('#side')||false,leiste:o('#viewbar')||false,reiter:[...document.querySelectorAll('#tabs button')].map(b=>b.textContent).join(' '),unter:[...document.querySelectorAll('#tabs2 button')].map(b=>b.textContent).join(' ')}}"""); print(w, r)
        pruefe(f'Meldung verdeckt nichts ({w})', w > 500 and not (r['top'] or r['side'] or r['leiste']) or w < 500 and not r['leiste'], r); bild(f'menue-{w}')
    pruefe('keine Fehlermeldungen', not K, K[:3]); b.close()
print('Fehler:', F); sys.exit(bool(F))
