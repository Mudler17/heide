#!/usr/bin/env python3
"""Abstände in und zwischen den Herden, Ton in allen Ansichten.
  python3 tests/dichte_ton.py [--bilder ORDNER]"""
import argparse, functools, http.server, pathlib, sys, threading
from playwright.sync_api import sync_playwright
W = pathlib.Path(__file__).resolve().parent.parent
JS = (pathlib.Path(__file__).parent / 'verhalten.py').read_text(encoding='utf8').split('JS = """')[1].split('"""')[0]
p = argparse.ArgumentParser(); p.add_argument('--bilder'); o = p.parse_args()
class D(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(D, directory=str(W))); threading.Thread(target=srv.serve_forever, daemon=True).start()
F = []
def pruefe(n, ok, z=''):
    print('ok     ' if ok else 'FEHLER ', n, str(z)[:900], flush=True); ok or F.append(n)
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=user-gesture-required'])
    s = b.new_page(viewport={'width': 1106, 'height': 718}); s.set_default_timeout(180000); K = []
    s.on('pageerror', lambda e: K.append(str(e.stack or e)[:400]))
    s.add_init_script("localStorage.setItem('heide.ui',JSON.stringify({gq:'spar',unit:2,mult:1,uv:1,hint:1,th:1,rh:1}));" + JS)
    s.route('https://*.wikimedia.org/**', lambda r: r.abort())
    s.goto(f'http://127.0.0.1:{srv.server_port}/test/'); s.wait_for_function('window.__t', polling=250); s.evaluate('()=>step(40,3)'); s.wait_for_timeout(800)
    s.evaluate("()=>{window.klick=q=>document.querySelector(q).dispatchEvent(new MouseEvent('click',{bubbles:true}));window.pegel=async(sek)=>{const c=__t.AU.c,a=c.createAnalyser(),f=c.createBiquadFilter(),h=c.createAnalyser();a.fftSize=h.fftSize=8192;__t.AU.lim.connect(a);f.type='highpass';f.frequency.value=1800;__t.AU.lim.connect(f);f.connect(h);const H=[];const d=new Float32Array(8192);let m=0,su=0,n=0;const e=c.currentTime+sek;while(c.currentTime<e){a.getFloatTimeDomainData(d);let q=0;for(const v of d)q+=v*v;q=Math.sqrt(q/8192);m=Math.max(m,q);su+=q;n++;h.getFloatTimeDomainData(d);q=0;for(const v of d)q+=v*v;H.push(Math.sqrt(q/8192));await new Promise(j=>setTimeout(j,90))}H.sort((x,y)=>x-y);return{hell:[H[H.length>>1],H[H.length-1]].map(v=>+v.toFixed(4)),mittel:+(su/n).toFixed(4),spitze:+m.toFixed(4),da:Object.keys(__t.KLA_)}}}")
    pruefe('Startmenü nennt den Stand der Fassungen', 'Stand' in s.inner_text('[data-fs]'), s.inner_text('[data-fs]'))
    pruefe('im Startmenü noch still', not s.evaluate('__t.AU.on'))
    s.mouse.click(5, 5)
    s.evaluate("()=>{document.querySelector('#m2').click();step(20,1);klick('#dlg #go');step(40,3)}"); s.wait_for_timeout(300)
    pruefe('Ton startet nach dem Tippen von selbst', s.evaluate("[__t.AU.on,__t.AU.c&&__t.AU.c.state]") == [True, 'running'], s.evaluate("[__t.AU.on,__t.AU.c&&__t.AU.c.state]"))
    pruefe('Lautsprecherknopf sichtbar', s.is_visible('#bTon'))
    r = s.evaluate('()=>pegel(5)'); pruefe('Luftbild: Wind hörbar', r['mittel'] > .004, r)
    s.evaluate("()=>{__t.G.m=0;__t.acc=.0125;__t.applyScene();__t.flyTo(__t.PTS.find(p=>p.k==='wueste')||__t.PTS[1]);step(120,60)}")
    r = s.evaluate('()=>pegel(24)'); pruefe('Aussichtspunkt im Januar: Wind und Stimmen', r['mittel'] > .004 and r['hell'][1] > r['hell'][0] * 1.8, r)
    if o.bilder: s.evaluate('()=>step(50,2,1)'); s.screenshot(path=o.bilder + '/ausblick.png')
    s.evaluate("()=>klick('#bTon')"); s.wait_for_timeout(2500); r = s.evaluate('()=>pegel(1)'); pruefe('Knopf schaltet stumm', r['mittel'] < .001, r)
    s.evaluate("()=>klick('#vNext')"); pruefe('bleibt stumm bei weiterem Tippen', not s.evaluate('__t.AU.on')); s.evaluate("()=>{step(120,60);klick('#bTon')}")
    # Abstände über alle Orte
    r = s.evaluate("""()=>{const t=__t,o={},H=[];let mx={};for(const p of t.PTS){t.flyTo(p);step(120,40);for(const e of t.herds())if(e.k<3&&e.A&&e.A.length>1){const q=o[e.k]=o[e.k]||[];mx[e.k]=Math.max(mx[e.k]||0,e.A.length);for(const a of e.A){if(a.jung)continue;let m=1e9;for(const b of e.A)if(a!==b&&!b.jung)m=Math.min(m,Math.hypot(a.x-b.x,a.z-b.z));if(m<1e8)q.push(m)}}const L=t.herds().filter(e=>e.k<3||e.k===4);let m=1e9;for(const a of L)for(const b of L)if(a!==b)m=Math.min(m,Math.hypot(a.x-b.x,a.z-b.z));H.push(Math.round(m))}
     const O={};for(const k in o){const q=o[k].sort((a,b)=>a-b);O[['wisent','pferd','hirsch'][k]]={eng:+(q.filter(v=>v<3).length/q.length).toFixed(3),n:q.length,mittel:+q[q.length>>1].toFixed(1),weit:+q[q.length*.9|0].toFixed(1),kopf:mx[k]}}return[O,H,t.herds().length]}""")
    pruefe('Tiere stehen locker', all(v['mittel'] > 5 and v['eng'] < .06 and v['kopf'] <= 18 for v in r[0].values()), r[0])
    pruefe('Herden halten Abstand', min(r[1]) >= 200, (r[1], r[2]))
    r = s.evaluate("""()=>{const t=__t,f=[];for(const p of t.PTS.slice(0,4)){t.flyTo(p);step(100,60);step(1000,600);for(const e of t.herds())if(e.k<3&&e.A)for(let i=1;i<e.A.length;i++)for(let j=0;j<i;j++){const a=e.A[i],b=e.A[j];if(!a.jung&&!b.jung&&Math.hypot(e.x-t.cam.pt.x,e.z-t.cam.pt.z)<650)f.push(Math.hypot(a.x-b.x,a.z-b.z))}}f.sort((a,b)=>a-b);return[f.length,f[0],f.filter(v=>v<2.5).length]}""")
    pruefe('auch nach zehn Minuten kein Gedränge', r[2] <= max(2, r[0] * .01), r)
    s.evaluate("()=>{klick('#bRest');step(50,3)}"); s.wait_for_timeout(1600); s.evaluate('()=>step(50,40)'); s.wait_for_timeout(1200)
    r = s.evaluate('()=>pegel(4)'); pruefe('Verweilen: Ton läuft weiter', s.evaluate('!!__t.rest&&__t.AU.on') and r['mittel'] > .004 and s.is_visible('#rK'), r)
    if o.bilder: s.evaluate('()=>step(50,2,1)'); s.screenshot(path=o.bilder + '/verweilen.png')
    pruefe('keine Fehlermeldungen', not K, K[:3]); b.close()
print('Fehler:', F); sys.exit(bool(F))
