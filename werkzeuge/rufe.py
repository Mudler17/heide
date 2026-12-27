#!/usr/bin/env python3
"""Fertige Rufe für die Streifzüge: klang/streifzug/<ruf>.mp3, kurz, einheitlich laut, sofort beginnend.
Echte Aufnahmen aus klang/ werden geschnitten; künstliche Stimmen rendert die App selbst (Chromium nötig).
  python3 werkzeuge/rufe.py"""
import base64, functools, http.server, pathlib, subprocess, threading
import numpy as np
W = pathlib.Path(__file__).resolve().parent.parent; Z = W / 'klang' / 'streifzug'; Z.mkdir(exist_ok=True); SR = 44100
ECHT = 'hirsch kranich lerche nachtschwalbe grille kauz'.split(); KUNST = 'moorfrosch goldammer wisent'.split()
TIEF = {'hirsch': 70, 'wisent': 60, 'moorfrosch': 120}
def ff(*a, ein=None): return subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], input=ein, capture_output=True, check=True).stdout
def pegel(a, f): return np.array([np.sqrt((a[i:i + f] ** 2).mean()) + 1e-6 for i in range(0, len(a) - f + 1, f)])
def schnitt(a, dauer=9.):
    f = SR // 4; e = pegel(a, f); top = np.percentile(e, 99); n = int(dauer * 4); best, bs = 0, -1
    for i in range(max(1, len(e) - 8)):
        if e[i] < top * .3: continue
        s = np.minimum(e[i:i + n], top * .6).sum()
        if s > bs: bs, best = s, i
    ende = best + n
    while ende > best + 12 and (ende > len(e) or e[ende - 1] < top * .15): ende -= 1
    return a[max(0, best * f - f // 2):ende * f + f // 2]
def schreiben(k, a):
    l = len(a) / SR
    ff('-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f"highpass=f={TIEF.get(k, 250)},acompressor=threshold=-20dB:ratio=3:attack=5:release=120:makeup=2,loudnorm=I=-15:TP=-1.5:LRA=11,afade=t=in:d=0.08,afade=t=out:st={l - .5:.2f}:d=0.5", '-ar', str(SR), '-ac', '1', '-b:a', '96k', '-map_metadata', '-1', str(Z / f'{k}.mp3'), ein=a.astype('<f4').tobytes())
    print(k, round(l, 1), 's', (Z / f'{k}.mp3').stat().st_size)
for k in ECHT: schreiben(k, schnitt(np.frombuffer(ff('-i', str(W / f'klang/{k}.mp3'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'), 'f4')))
ff('-f', 'lavfi', '-i', f'anullsrc=r={SR}:cl=mono', '-t', '0.3', '-b:a', '64k', str(Z / 'stille.mp3'))
from playwright.sync_api import sync_playwright
class D(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(D, directory=str(W))); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); s = b.new_page(); s.goto(f'http://127.0.0.1:{srv.server_port}/test/'); s.wait_for_function('window.__t', timeout=120000)
    for k in KUNST:
        r = s.evaluate("""async k=>{const A=__t.AU,alt={...A},c=new OfflineAudioContext(1,44100*12,44100);A.c=c;A.m=c.createGain();A.m.connect(c.destination);A.r=c.createGain();__t.VOK[k]();Object.assign(A,{c:alt.c,m:alt.m,r:alt.r});const d=new Uint8Array((await c.startRendering()).getChannelData(0).buffer);let o='';for(let i=0;i<d.length;i+=32768)o+=String.fromCharCode(...d.subarray(i,i+32768));return btoa(o)}""", k)
        a = np.frombuffer(base64.b64decode(r), 'f4'); w = np.nonzero(np.abs(a) > np.abs(a).max() * .02)[0]; schreiben(k, a[max(0, w[0] - 1000):w[-1] + SR // 3])
    b.close()
