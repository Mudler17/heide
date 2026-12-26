#!/usr/bin/env python3
"""Fotos von Wikimedia Commons. Die Liste steht in quelle/js/09a-bilder.js.

  python3 werkzeuge/bilder.py --nachweis  -> BILDER.md, Übersicht zum Durchsehen (ohne Netz)
  python3 werkzeuge/bilder.py             -> lädt Vorschaubilder nach bilder/ samt Urheber und Lizenz
"""
import html, json, pathlib, re, sys, urllib.parse
from netz import hole
W = pathlib.Path(__file__).resolve().parent.parent; Z = W / 'bilder'

def urheber(s):
    """Nur der Name: Hinweise an Nachnutzer und Ortsangaben gehören nicht in die Bildzeile."""
    s = text(s)
    m = re.match(r'Please report references to (\w+)', s)
    if m: return 'Commons-Nutzer ' + m[1].capitalize()
    return re.split(r'\s+(?:Depicted place|\( ?Original text)\b', s)[0][:120].strip()

def liste():
    t = (W / 'quelle/js/09a-bilder.js').read_text(encoding='utf8').split('fromEntries(`')[1].split('`')[0]
    return dict(z.split(': ', 1) for z in t.strip().split('\n'))
def text(h): return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', h or ''))).strip()

def nachweis():
    B = liste(); z = ['# Fotos in den Erklärungen', '', 'Alle Bilder stammen von Wikimedia Commons. Urheber und Lizenz stehen auf der jeweiligen Dateiseite und in der App unter dem Bild.', '']
    for a, n in (('t:', 'Tiere'), ('p:', 'Pflanzen'), ('m:', 'Mikrowelt')):
        z += [f'## {n}', '']; K = [k for k in B if k.startswith(a)]
        for i in range(0, len(K), 6):
            R = K[i:i+6] + [''] * (6 - len(K[i:i+6])); q = lambda k: urllib.parse.quote(B[k])
            z += ['| ' + ' | '.join(f'[<img src="https://commons.wikimedia.org/wiki/Special:FilePath/{q(k)}?width=120" height="110">](https://commons.wikimedia.org/wiki/File:{q(k)})<br>{k[2:]}' if k else '' for k in R) + ' |'] + (['|' + '---|' * 6] if i == 0 else [])
        z.append('')
    (W / 'BILDER.md').write_text('\n'.join(z), encoding='utf8'); print('BILDER.md', len(B))

def angaben(D):
    """Urheber, Lizenz und Vorschau für viele Dateien auf einmal (höchstens 50 je Anfrage)."""
    E = {}; D = sorted(set(D))
    for i in range(0, len(D), 40):
        p = urllib.parse.urlencode({'action': 'query', 'format': 'json', 'formatversion': 2, 'prop': 'imageinfo', 'iiprop': 'url|user|extmetadata', 'iiurlwidth': 500, 'iiextmetadatafilter': 'Artist|LicenseShortName|LicenseUrl|Attribution', 'titles': '|'.join('File:' + f for f in D[i:i+40])})
        r = json.loads(hole('https://commons.wikimedia.org/w/api.php?' + p))['query']; um = {n['to']: n['from'] for n in r.get('normalized', [])}
        for s in r['pages']:
            if s.get('imageinfo'): E[um.get(s['title'], s['title'])[5:]] = s['imageinfo'][0]
    return E

def laden():
    Z.mkdir(exist_ok=True); D = Z / 'quellen.json'; alt = json.loads(D.read_text(encoding='utf8')) if D.exists() else {}; B = liste()
    neu = {k: alt[k] for k, f in B.items() if k in alt and alt[k]['datei'] == f and (Z / alt[k]['lokal']).exists() and 'Dateiseite' not in alt[k]['autor']}
    A = angaben(f for k, f in B.items() if k not in neu); fehlt = []
    def sichern(): D.write_text(json.dumps({k: neu[k] for k in B if k in neu}, ensure_ascii=False, indent=1), encoding='utf8')
    for k, f in B.items():
        if k in neu: continue
        try:
            i = A[f]; m = {a: b['value'] for a, b in dict(i.get('extmetadata') or {}).items()}
            d = hole(i['thumburl']); typ = '.png' if d[:4] == b'\x89PNG' else '.webp' if d[8:12] == b'WEBP' else '.jpg'
            if len(d) < 2000: raise ValueError('zu klein')
            lokal = k.replace(':', '-') + typ; (Z / lokal).write_bytes(d)
            neu[k] = {'datei': f, 'lokal': lokal, 'b': i['thumbwidth'], 'h': i['thumbheight'], 'autor': urheber(m.get('Attribution') or m.get('Artist')) or 'Commons-Nutzer ' + i['user'], 'lizenz': text(m.get('LicenseShortName')) or 'siehe Dateiseite', 'lizenzlink': re.sub(r'^(http:)?//', 'https://', m.get('LicenseUrl', '')), 'seite': i['descriptionurl']}
            print('ok', k, len(d), flush=True); sichern()
        except Exception as e: fehlt.append(k); print('ausgelassen', k, repr(e), flush=True)      # die App lädt dieses Bild dann direkt von Commons
    sichern(); print(f'{len(neu)} von {len(B)} Fotos liegen im Ordner bilder/.', 'Es fehlen: ' + ', '.join(fehlt) if fehlt else '')

nachweis() if '--nachweis' in sys.argv else laden()
