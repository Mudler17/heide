#!/usr/bin/env python3
"""Startet die Testfassung in einem echten Browser und prüft Start, Gelände, Klang, Suche und Mikrowelt.

  python3 tests/pruefen.py [--daten ORDNER] [--bilder ORDNER] [--stufe spar|hoch|ultra] [--breite 412 --hoehe 860]
"""
import argparse, functools, http.server, io, json, math, pathlib, struct, sys, threading, time, wave
from playwright.sync_api import sync_playwright
W = pathlib.Path(__file__).resolve().parent.parent
p = argparse.ArgumentParser(); p.add_argument('--daten'); p.add_argument('--bilder'); p.add_argument('--stufe', default='spar')
p.add_argument('--breite', type=int, default=412); p.add_argument('--hoehe', type=int, default=860); p.add_argument('--ohne-netz', action='store_true'); p.add_argument('--live', action='store_true', help='prüft index.html statt test/index.html'); o = p.parse_args()
class Dienst(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, w):
        if o.daten and w.startswith('/daten/'): return str(pathlib.Path(o.daten) / w.split('?')[0][7:])
        return super().translate_path(w)
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Dienst, directory=str(W))); threading.Thread(target=srv.serve_forever, daemon=True).start()
def ton():
    b = io.BytesIO()
    with wave.open(b, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(22050)
        w.writeframes(b''.join(struct.pack('<h', int(9000*math.sin(i*.4)*(1 if 5 < i/22050 < 9 else .1))) for i in range(22050*18)))
    return b.getvalue()
fehler, ok = [], []
def pruefe(name, gut, info=''):
    (ok if gut else fehler).append(name); print(('ok      ' if gut else 'FEHLER  ') + name, info)
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    s = b.new_page(viewport={'width': o.breite, 'height': o.hoehe}); s.set_default_timeout(180000); konsole = []
    s.on('pageerror', lambda e: konsole.append(str(e.stack or e)[:500])); s.on('console', lambda m: konsole.append(m.text[:300]) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
    s.route('https://upload.wikimedia.org/**', lambda r: r.abort() if o.ohne_netz else r.fulfill(body=ton(), headers={'Content-Type': 'audio/wav', 'Access-Control-Allow-Origin': '*'}))
    # Wikimedia Commons wird nachgestellt: ein Bild, ein Urheber mit HTML, eine Lizenz
    from urllib.parse import urlparse, parse_qs
    def commons(r):
        if o.ohne_netz: return r.abort()
        t = parse_qs(urlparse(r.request.url).query)['titles'][0]; gefragt.append(t)
        r.fulfill(json={'query': {'pages': [{'title': t, 'imageinfo': [{'thumburl': 'https://upload.wikimedia.org/bild.svg', 'thumbwidth': 500, 'thumbheight': 333, 'descriptionurl': 'https://commons.wikimedia.org/wiki/File:X.jpg', 'extmetadata': {'Artist': {'value': '<a href="//x">Erika <b>Muster</b></a><img src=x onerror=alert(1)>'}, 'LicenseShortName': {'value': 'CC BY-SA 4.0'}, 'LicenseUrl': {'value': 'https://creativecommons.org/licenses/by-sa/4.0'}}}]}]}}, headers={'Access-Control-Allow-Origin': '*'})
    gefragt = []; s.route('https://commons.wikimedia.org/w/api.php**', commons)
    s.route('https://upload.wikimedia.org/bild.svg', lambda r: r.fulfill(body='<svg xmlns="http://www.w3.org/2000/svg" width="500" height="333"><rect width="500" height="333" fill="#486"/></svg>', headers={'Content-Type': 'image/svg+xml'}))
    s.add_init_script("localStorage.getItem('heide.ui')||localStorage.setItem('heide.ui',JSON.stringify({gq:'%s',unit:0,mult:1,uv:1,hint:1,th:1,rh:1}))" % o.stufe +
      """;window.__q=[];window.__T=1000;window.requestAnimationFrame=f=>{window.__q.push(f);return 1};performance.now=()=>window.__T;const gp=WebGL2RenderingContext.prototype;for(const k of['drawElements','drawArrays','drawArraysInstanced','drawElementsInstanced','blitFramebuffer']){const a=gp[k];gp[k]=function(...q){window.__z=(window.__z||0)+(k==='drawElements'?q[1]/3:0);if(!window.__skip)return a.apply(this,q)}}window.step=(ms,n=1,malen=0)=>{for(let i=0;i<n;i++){window.__skip=!(malen&&i===n-1);window.__T+=ms;const q=window.__q;window.__q=[];q.forEach(f=>f(window.__T))}}""")
    s.goto(f'http://127.0.0.1:{srv.server_port}/' + ('' if o.live else 'test/')); t0=time.time(); s.wait_for_function('window.__t', timeout=120000, polling=250)
    print('Startzeit', round(time.time()-t0,1), 's')
    def bild(n):
        if o.bilder: s.evaluate('__t.applyScene();step(40,2);__t.applyScene();step(40,1,1)'); s.screenshot(path=f'{o.bilder}/{n}.png')
    gel = s.evaluate('__t.GEL&&{b:__t.GEL.b,h:__t.GEL.h,tief:__t.GEL.tief,hoch:__t.GEL.hoch,GS:__t.GS,dreiecke:__t.nIdx/3}')
    print('Gelände:', gel or 'geschätztes Relief (daten/gelaende.json fehlt)')
    s.evaluate("step(40,2);document.getElementById('m2').click();[...document.querySelectorAll('#dlg button')].pop().click();step(40,2);while(__t.G.m!=5)__t.adv(.25);document.getElementById('toast').hidden=true;0")
    pruefe('Simulation startet', s.evaluate('__t.G.m') == 5); bild('luft')
    o_ = s.evaluate("""()=>{const o={};for(const p of __t.PTS){__t.flyTo(p);step(100,40);window.__z=0;step(40,1);o[p.k]=[Math.round((p.eye[1]-__t.hAt(p.x,p.z)-p.h)*100)/100,Math.round(window.__z/1000),document.querySelector('canvas').getContext('webgl2').getError(),__t.hit.filter(h=>!isFinite(h.x+h.y+h.z)).length,Math.max(0,...__t.hit.filter(h=>h.a&&!(h.g&&h.g.fl)).map(h=>Math.abs(h.y-__t.hAt(h.x,h.z))).filter(v=>v<5))]}return o}""")
    pruefe('alle Aussichtspunkte ohne Grafikfehler', all(v[2] == 0 and v[3] == 0 for v in o_.values()), {k: v[1] for k, v in o_.items()})
    pruefe('Augenhöhe passt zum Gelände', all(abs(v[0]) < .05 for v in o_.values()), {k: v[0] for k, v in o_.items()})
    for k in ('wueste', 'turm', 'hasenheide'):
        if o.bilder: s.evaluate(f"__t.flyTo(__t.PTS.find(p=>p.k==='{k}'));step(100,60)"); bild(k)
    m = s.evaluate("""()=>{const o={};for(const k in __t.MO){__t.mikroAuf(k);step(40,5);o[k]=[...new Set(__t.mik.A.map(a=>a.k))].length===Object.keys(__t.MO[k][4]).length;__t.mik.zu()}return o}""")
    pruefe('Mikrowelt: alle Lebewesen da', all(m.values()), m)
    s.evaluate("__t.verweilen();step(100,15)"); s.wait_for_timeout(1300); s.evaluate("step(100,10)")
    s.wait_for_function('__t.KLQ', timeout=10000, polling=250)
    s.evaluate('__t.AU.on||document.querySelector("#rK").click()'); s.click('#rH')
    pruefe('Ton ist an, der Knopf auch unter Mehr', s.evaluate('__t.AU.on') and s.inner_text('#rPan [data-v=_t]') == 'Ton an')
    r = s.evaluate("""async()=>{const o={};for(const k of Object.keys(__t.KLQ)){__t.klRuf(k);const b=await __t.KB[k].p;if(!b){o[k]='künstlich';continue}for(const q in __t.KLA_)delete __t.KLA_[q];const g=__t.klRuf(k),v=__t.KLA_[k];step(40,3);const a=__t.klOrt(k),q=a.h||a.o,e=__t.PO.e;o[k]=[b.duration.toFixed(1)+' s',g&&!!v&&!!v.p,Math.round(Math.hypot(q.x-e[0],q.z-e[2]))+' m',a.h?'Tier':'Ort'];if(v&&v.s)try{v.s.stop()}catch(x){}}return o}""")
    if o.ohne_netz: pruefe('ohne Netz: künstliche Rufe', all(v == 'künstlich' for v in r.values()), r)
    else: pruefe('zwölf Stimmen laden und spielen räumlich', len(r) == 12 and all(isinstance(v, list) and v[1] for v in r.values()), r)
    s.evaluate("__t.info('klang')"); pruefe('Klangquellen genannt', s.evaluate("document.querySelectorAll('#dlg [data-ruf]').length") == 12); bild('quellen')
    s.evaluate("__t.info('t:kauz')"); pruefe('Stimme im Artenlexikon', s.evaluate("!!document.querySelector('#dlg [data-ruf=kauz]')")); bild('kauz')
    s.evaluate("document.querySelector('#iX').click();step(40,2)"); bild('verweilen')
    s.evaluate("const x=document.querySelector('#iX');x&&x.click();if(__t.rest)document.querySelector('#rB').click()"); s.wait_for_function('!__t.rest', polling=250)
    R = s.evaluate("""()=>{const q=x=>document.querySelector(x),o={},alle=m=>{for(const g of[0,1,2,3]){const alt=!q('#tabs2');if(alt&&g)break;const e=[...document.querySelectorAll('#tabs button')][g];if(!e)continue;if(alt){for(const k of[...document.querySelectorAll('#tabs button')].map(b=>b.dataset.k)){const b=q('#tabs [data-k='+k+']');if(!b.classList.contains('on'))b.click();o[m+k]=q('#sheet').innerHTML}break}if(!e.classList.contains('on'))e.click();for(const k of q('#tabs2').hidden?[e.dataset.k]:[...document.querySelectorAll('#tabs2 button')].map(b=>b.dataset.k)){const b=q('#tabs2 [data-k='+k+']');if(b&&!b.classList.contains('on'))b.click();o[m+k]=q('#sheet').innerHTML}}};q('#iX')&&q('#iX').click();q('#bHome').click();q('#m1').click();alle('g:');q('#bHome').click();q('#m3').click();q('#dlg #go').click();alle('s:');return Object.fromEntries(Object.entries(o).map(([k,h])=>[k,[h.length,h.slice(0,3000).replace(/<[^>]+>/g,' ').trim().slice(0,30),/nicht anzeigen|undefined|NaN/.test(h.replace(/<[^>]+>/g,' '))]]))}""")
    zahl = s.evaluate('__t.TABS?__t.TABS.hist.length+__t.TABS.sim.length:17')
    pruefe('alle Menüseiten zeigen ihren eigenen Inhalt', len(R) == zahl and all(v[0] > 200 and not v[2] for v in R.values()) and len({(k[0], v[1]) for k, v in R.items()}) == zahl and 'Vom Bruch' in R['s:pflanzen'][1], {k: v for k, v in R.items() if v[2] or v[0] < 200})
    s.evaluate("document.querySelector('#bHome').click();document.querySelector('[data-pr]').click()"); s.wait_for_function("document.querySelector('#prE')&&document.querySelector('#prE').textContent", polling=250)
    t = s.evaluate("document.querySelector('#dlg').innerText"); bild('selbstpruefung')
    pruefe('Selbstprüfung ohne Fehler', '✗' not in t and 'Fehler gefunden' not in t, t.replace('\n', ' ')[:420]); s.click('#prZ'); bild('startmenue')
    f = s.evaluate("[...document.querySelectorAll('[data-f]')].map(b=>b.textContent+(b.classList.contains('on')?'*':''))"); pruefe('Fassung wählbar', f == (['Hauptfassung*', 'Testfassung'] if o.live else ['Hauptfassung', 'Testfassung*']), f)
    s.evaluate("document.querySelector('#m3').click();document.querySelector('#dlg #go').click()")
    pruefe('keine leeren Namensschilder', s.evaluate("(()=>{const p=__t.PTS[2];__t.flyTo(p);step(100,40);return![...document.querySelectorAll('.tn')].some(e=>e.style.display!=='none'&&!e.textContent)})()"))
    bild('menue')
    fehlt = s.evaluate("[...Object.keys(__t.TI).map(k=>'t:'+k),...Object.keys(__t.PF).map(k=>'p:'+k),...Object.keys(__t.MT).map(k=>'m:'+k)].filter(k=>!__t.BILD[k])")
    pruefe('jede Art hat ein Foto', not fehlt, fehlt)
    import json; q_ = W / 'bilder' / 'quellen.json'; eigen = json.loads(q_.read_text(encoding='utf8')) if q_.exists() else {}
    for k in ('t:star', 'p:natternkopf'):
        s.evaluate("k=>__t.info(k)", k); s.wait_for_timeout(1200)
        f = s.evaluate("(()=>{const f=document.querySelector('#dlg .foto.da');return f?f.innerText:null})()")
        pruefe(f'Foto in {k}', f is None if o.ohne_netz else f == (f"Foto: {eigen[k]['autor']}, {eigen[k]['lizenz']}, Wikimedia Commons" if k in eigen else 'Foto: Erika Muster, CC BY-SA 4.0, Wikimedia Commons'), f); bild('foto-' + k[2:])
    if o.ohne_netz: pruefe('ohne Netz: kein leerer Rahmen', s.evaluate("!document.querySelector('#dlg .foto')"))
    s.evaluate("document.querySelector('#iX').click();step(40,2);for(const n in __t.MO.holz[4])__t.mikG()[n]=1;__t.mikroAuf('holz');step(40,5);document.querySelector('#mik [data-n]').click();step(40,3)"); s.wait_for_timeout(1200)
    if not o.ohne_netz: pruefe('Foto in der Mikrowelt', s.evaluate("!!document.querySelector('#mik .foto.da')"))
    if o.bilder: s.screenshot(path=f'{o.bilder}/foto-mikro.png')
    pruefe('keine Fehlermeldungen', not konsole, konsole[:5])
    b.close()
print(f'{len(ok)} in Ordnung, {len(fehler)} fehlerhaft'); sys.exit(bool(fehler))
