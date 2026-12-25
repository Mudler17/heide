#!/usr/bin/env python3
"""Kopiert die Tierstimmen aus klang/quellen.json als MP3 nach klang/, damit die App sie selbst ausliefert."""
import json, pathlib, time, urllib.request
K = pathlib.Path(__file__).resolve().parent.parent / 'klang'
q = json.loads((K / 'quellen.json').read_text(encoding='utf8'))
for k, e in q.items():
    try:
        r = urllib.request.Request(e['url'], headers={'User-Agent': 'Doeberitzer-Heide-Simulation (github.com/Mudler17/heide)'})
        d = urllib.request.urlopen(r, timeout=60).read()
        if len(d) < 5000: raise ValueError('zu klein')
        (K / f'{k}.mp3').write_bytes(d); e['lokal'] = True; print('ok', k, len(d))
    except Exception as f: print('ausgelassen', k, f)      # die App lädt diese Stimme dann von Wikimedia
    time.sleep(1.5)
(K / 'quellen.json').write_text(json.dumps(q, ensure_ascii=False, indent=1), encoding='utf8')
