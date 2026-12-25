#!/usr/bin/env python3
"""Fotos von Wikimedia Commons. Die Liste steht in quelle/js/09a-bilder.js.

  python3 werkzeuge/bilder.py --nachweis  -> BILDER.md, Übersicht zum Durchsehen (ohne Netz)
  python3 werkzeuge/bilder.py             -> lädt Vorschaubilder nach bilder/ samt Urheber und Lizenz
"""
import html, json, pathlib, re, sys, time, urllib.parse, urllib.request
W = pathlib.Path(__file__).resolve().parent.parent; Z = W / 'bilder'
KOPF = {'User-Agent': 'Doeberitzer-Heide-Simulation (github.com/Mudler17/heide)'}

def liste():
    t = (W / 'quelle/js/09a-bilder.js').read_text(encoding='utf8').split('fromEntries(`')[1].split('`')[0]
    return dict(z.split(': ', 1) for z in t.strip().split('\n'))
def hole(u): return urllib.request.urlopen(urllib.request.Request(u, headers=KOPF), timeout=60).read()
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

def laden():
    Z.mkdir(exist_ok=True); D = Z / 'quellen.json'; alt = json.loads(D.read_text(encoding='utf8')) if D.exists() else {}; neu = {}
    for k, f in liste().items():
        if k in alt and alt[k]['datei'] == f and (Z / alt[k]['lokal']).exists(): neu[k] = alt[k]; continue
        try:
            p = urllib.parse.urlencode({'action': 'query', 'format': 'json', 'formatversion': 2, 'prop': 'imageinfo', 'iiprop': 'url|extmetadata', 'iiurlwidth': 500, 'iiextmetadatafilter': 'Artist|LicenseShortName|LicenseUrl|Attribution', 'titles': 'File:' + f})
            i = json.loads(hole('https://commons.wikimedia.org/w/api.php?' + p))['query']['pages'][0]['imageinfo'][0]; m = {a: b['value'] for a, b in i['extmetadata'].items()}
            d = hole(i['thumburl']); typ = '.png' if d[:4] == b'\x89PNG' else '.webp' if d[8:12] == b'WEBP' else '.jpg'
            if len(d) < 2000: raise ValueError('zu klein')
            lokal = k.replace(':', '-') + typ; (Z / lokal).write_bytes(d); l = m.get('LicenseUrl', '')
            neu[k] = {'datei': f, 'lokal': lokal, 'b': i['thumbwidth'], 'h': i['thumbheight'], 'autor': text(m.get('Attribution') or m.get('Artist'))[:120] or 'siehe Dateiseite', 'lizenz': text(m.get('LicenseShortName')) or 'siehe Dateiseite', 'lizenzlink': re.sub(r'^(http:)?//', 'https://', l), 'seite': i['descriptionurl']}
            print('ok', k, len(d))
        except Exception as e: print('ausgelassen', k, e)      # die App lädt dieses Bild dann direkt von Commons
        time.sleep(1)
    D.write_text(json.dumps(neu, ensure_ascii=False, indent=1), encoding='utf8')

nachweis() if '--nachweis' in sys.argv else laden()
