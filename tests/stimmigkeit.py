#!/usr/bin/env python3
"""Ökologische Stimmigkeit: Zeitgeschichte, Jahreszeit, Wetter, Räuber und Beute, Standorte der Pflanzen.
  python3 tests/stimmigkeit.py [--bilder ORDNER]"""
import pathlib, re, sys
q = (pathlib.Path(__file__).parent / 'verhalten.py').read_text(encoding='utf8')
JS = q.split('JS = """')[1].split('"""')[0]
import argparse, functools, http.server, threading
from playwright.sync_api import sync_playwright
W = pathlib.Path(__file__).resolve().parent.parent
p = argparse.ArgumentParser(); p.add_argument('--bilder'); o = p.parse_args()
class D(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(D, directory=str(W))); threading.Thread(target=srv.serve_forever, daemon=True).start()
F = []
def pruefe(n, ok, z=''):
    print('ok     ' if ok else 'FEHLER ', n, str(z)[:700]); ok or F.append(n)
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    s = b.new_page(viewport={'width': 900, 'height': 600}); s.set_default_timeout(180000); K = []
    s.on('pageerror', lambda e: K.append(str(e.stack or e)[:400]))
    s.add_init_script("localStorage.setItem('heide.ui',JSON.stringify({gq:'spar',unit:4,mult:1,uv:1,hint:1,th:1,rh:1}));" + JS)
    s.route('https://*.wikimedia.org/**', lambda r: r.abort())
    s.goto(f'http://127.0.0.1:{srv.server_port}/test/'); s.wait_for_function('window.__t', polling=250)
    s.evaluate("()=>{step(40,3);window.L=()=>{step(31000,1);return __t.moeglich().map(q=>q[0])};document.querySelector('#m1').click();step(40,2);__t.flyTo(__t.PTS[2]);step(100,60)}")
    # 1 Zeitgeschichte
    r = s.evaluate("()=>{const o={};for(const y of[1720,1800,1900,1940,1960,1985,2005,2026]){__t.hy=y;const l=L();o[y]=[...Object.keys(__t.EPOCHE),'galloway'].filter(k=>l.includes(k))}return o}")
    print('Arten je Jahr:', r)
    pruefe('Zeitgeschichte', not {'waschbaer', 'mantis', 'holzbiene', 'galloway'} & set(r['1900'] + r['1800'] + r['1940']) and 'mantis' in r['2026'] and 'holzbiene' in r['2026'] and 'rabe' not in r['1940'] and 'rabe' in r['1800'] and 'mantis' not in r['2005'])
    # 2 Jahreszeit und Wetter
    s.evaluate("()=>{document.querySelector('#bHome').click();document.querySelector('#m2').click();document.querySelector('#dlg #go').click();step(40,3);Object.defineProperty(__t.scene,'fall',{get:()=>window.__regen||'',set(){}});window.monat=(m,h)=>{__t.G.m=m;__t.acc=(14+h/24)/31;__t.applyScene();step(40,2)}}")
    r = s.evaluate("""()=>{const t=__t,o={};for(let m=0;m<12;m++){monat(m,12);const l=L(),ins=l.filter(k=>t.MAG[k]||t.FA[k][2]==='klein'||t.FA[k][2]==='flatter'&&t.MAG[k]);o[m]=[l.length,ins.length,ins.slice(0,4).join(' ')]}return o}""")
    print('Arten je Monat (alle, Kleintiere):', r)
    pruefe('im Winter höchstens der Stierkäfer', all(set(r[str(m)][2].split()) <= {'stierkaefer'} for m in (0, 1, 11)), {m: r[str(m)] for m in (0, 1, 11)})
    pruefe('im Sommer viele Kleintiere', r['6'][1] > 25)
    r = s.evaluate("""()=>{const t=__t,o={};for(const k in t.TI){if(!t.FA[k])continue;let ok=0;const[a,b]=t.TI[k][9];for(let m=0;m<12;m++){if(a<=b?m<a||m>b:m<a&&m>b)continue;const T=[1,2,5,10,15,18,20,19,15,10,5,2][m];for(const z of t.TI[k][10])if(T+({T:6,D:1,N:-3})[z]>=t.warmAb(k))ok++}if(!ok)o[k]=t.warmAb(k)}return o}""")
    pruefe('keine Art durch die Temperatur ausgesperrt', not r, r)
    r = s.evaluate("()=>{monat(6,12);const a=L();__regen='regen';const n=L();__regen='';return{trocken:a.length,regen:n.length,falter:n.filter(k=>__t.MAG[k]&&!__t.MAG[k].fest),eidechse:n.includes('eidechse'),unke:n.includes('rotbauchunke')}}")
    pruefe('Regen: keine Falter und Eidechsen, aber Unken', not r['falter'] and not r['eidechse'] and r['unke'], r)
    r = s.evaluate("()=>{const f=[];for(let m=0;m<12;m++){monat(m,12);f.push([5,3].map(k=>__t.herdeDa(k)))}return f}")
    pruefe('Kraniche und Schafe fehlen im Januar und Dezember', r[0] == [False, False] and r[11] == [False, False] and r[5] == [True, True], r)
    r = s.evaluate("""()=>{const t=__t,o=[0,0,0,0];t.ui.unit=1;monat(3,10.5);for(let q=1;q<200;q++){t.G.seed=q;const da=t.wetterF('grossfuchs')>0,warm=t.grad()>=10;o[warm?(da?0:1):(da?2:3)]++}t.ui.unit=4;return o}""")
    pruefe('Großer Fuchs fliegt nur an warmen Apriltagen', r[0] and r[3] and not r[1] and not r[2], r)
    # 3 Räuber und Beute: 13 Orte, je mehrere Minuten bei Tag, Dämmerung und Nacht
    r = s.evaluate("""()=>{const t=__t,x={},wer=new Set();let n=0;t.ui.unit=1;for(const p of t.PTS)for(const h of[12,21.3,23.5]){monat(5,h);t.GA.length=0;t.flyTo(p);step(100,50);for(let i=0;i<30;i++){for(const q in t.SPERR)t.SPERR[q]=0;step(1500,2);const A=t.GA.filter(g=>!g.fl);n++;for(const g of A){wer.add(g.k);for(const e of A)if(t.FB[g.k]&&t.FB[g.k][e.k])x[g.k+'+'+e.k]=1}}}t.ui.unit=4;return{blicke:n,arten:wer.size,zusammen:Object.keys(x)}}""")
    pruefe('Räuber und Beute nicht zugleich', not r['zusammen'] and r['arten'] > 40, r)
    # 4 Standorte aller gesetzten Pflanzen
    r = s.evaluate("""()=>{const t=__t,V={},Z={},F=[];monat(6,12);const schatten=(x,z)=>{let n=0;for(let i=0;i<t.iT.n;i++){const o=i*8;if(t.tb[o+4]<3&&Math.hypot(t.tb[o]-x,t.tb[o+2]-z)<14){n++;break}}return n};let farn=0,farnS=0;
     for(const p of t.PTS){t.flyTo(p);step(100,60);for(let i=0;i<t.iT.n;i++){const o=i*8,ty=t.tb[o+4],fo=Math.floor(Math.abs(t.tb[o+7])-.5),n=t.pflName(ty,fo,t.tb[o+5]);if(!/farn|fingerkraut|strohblume|thymian|skabiose|natternkopf|weidenroeschen|goldrute|erle|schilf/.test(n))continue;const c=t.cell(t.tb[o],t.tb[o+2]),h=t.hz(c),w=t.wetB[c];const k=h.F>.45?'Wald':w>.42?'nass':'offen';V[n]=V[n]||{};V[n][k]=(V[n][k]||0)+1;if(n==='farn'){farn++;farnS+=schatten(t.tb[o],t.tb[o+2])}}
      for(let i=0;i<t.iW.n;i++){const o=i*8,n=t.FK[t.wb[o+4]],c=t.cell(t.wb[o],t.wb[o+2]),h=t.hz(c),w=t.wetB[c],k=h.F>.45?'Wald':w>.42?'nass':'offen';Z[n]=Z[n]||{};Z[n][k]=(Z[n][k]||0)+1}}
     return{V,Z,farn,farnS}}""")
    print('Kräuter und Farn:', r['V']); print('Wildblumen:', r['Z'])
    pruefe('Farn steht im Schatten von Bäumen', r['farn'] == 0 or r['farnS'] / r['farn'] > .85 and set(r['V'].get('farn', {})) <= {'Wald', 'offen'} and r['V']['farn'].get('Wald', 0) == r['farn'], (r['farn'], r['farnS']))
    tr = [n for n in ('fingerkraut', 'strohblume', 'thymian', 'skabiose') if set(r['V'].get(n, {})) - {'offen'}]
    pruefe('Trockenrasenblumen nur im Offenen', not tr, tr)
    r = s.evaluate("""()=>{const t=__t,o={};let n=0,w=0,saum=0;for(const p of t.PTS){t.flyTo(p);step(100,60);for(let i=0;i<t.iW.n;i++){const q=i*8,k=t.FK[t.wb[q+4]];if(t.wb[q+4]>=t.FNK||k==='veilchen')continue;n++;const x=t.wb[q],z=t.wb[q+2];if(t.hz(t.cell(x,z)).F<.7)continue;const V=p.basis||p,dx=x-V.x,dz=z-V.z,d=Math.hypot(dx,dz),rand=d<38||d<210&&Math.abs(((Math.atan2(dx,-dz)-V.a)%6.2832+9.4248)%6.2832-3.1416)<.6;let b=0;for(let j=0;j<t.iT.n;j++){const u=j*8;if(t.tb[u+4]<3&&Math.hypot(t.tb[u]-x,t.tb[u+2]-z)<9)b++}if(b>1){if(rand)saum++;else{w++;o[k]=(o[k]||0)+1}}}}return[n,w,saum,o]}""")
    pruefe('Lichtblumen meiden den dichten Wald', r[1] / r[0] < .01, r)
    if o.bilder:
        for ort, m in (('nordheide', 0), ('nordheide', 6), ('wolfsberg', 6), ('ferbitz', 5)):
            s.evaluate("([o,m])=>{monat(m,12);__t.flyTo(__t.PTS.find(p=>p.k===o));step(100,60);step(50,1,1)}", [ort, m]); s.screenshot(path=f'{o.bilder}/ort-{ort}-{m}.png')
    pruefe('keine Fehlermeldungen', not K, K[:3]); b.close()
print(f'{len(F)} fehlerhaft'); sys.exit(bool(F))
