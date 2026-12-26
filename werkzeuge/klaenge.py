#!/usr/bin/env python3
"""Kopiert die Tierstimmen aus klang/quellen.json als MP3 nach klang/, damit die App sie selbst ausliefert."""
import json, pathlib
from netz import hole
K = pathlib.Path(__file__).resolve().parent.parent / 'klang'
q = json.loads((K / 'quellen.json').read_text(encoding='utf8'))
for k, e in q.items():
    if e.get('lokal') and (K / f'{k}.mp3').exists(): print('schon da', k); continue
    try:
        d = hole(e['url'])
        if len(d) < 5000: raise ValueError('zu klein')
        (K / f'{k}.mp3').write_bytes(d); e['lokal'] = True; print('ok', k, len(d), flush=True)
    except Exception as f: print('ausgelassen', k, repr(f), flush=True)      # die App lädt diese Stimme dann von Wikimedia
(K / 'quellen.json').write_text(json.dumps(q, ensure_ascii=False, indent=1), encoding='utf8')
