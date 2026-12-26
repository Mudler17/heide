#!/usr/bin/env python3
"""Baut aus quelle/ eine einzige HTML-Datei.

  python3 werkzeuge/bauen.py          -> test/index.html   (Testadresse /test/)
  python3 werkzeuge/bauen.py --live   -> index.html        (die echte Seite)
  python3 werkzeuge/bauen.py --pruefe -> prüft nur, ob test/index.html aktuell ist
"""
import datetime, json, pathlib, sys
W = pathlib.Path(__file__).resolve().parent.parent
Q = W / 'quelle'

def fassungen():
    """Sagt dem Startmenü, ob sich Haupt- und Testfassung unterscheiden. Die Punkte stehen in quelle/neues.txt."""
    a, b = (d.read_text(encoding='utf8') if d.exists() else '' for d in (W / 'index.html', W / 'test' / 'index.html'))
    neu = [z.strip() for z in (Q / 'neues.txt').read_text(encoding='utf8').splitlines() if z.strip()]
    (W / 'fassungen.json').write_text(json.dumps({'gleich': a == b, 'stand': datetime.date.today().strftime('%d.%m.%Y'), 'neu': [] if a == b else neu}, ensure_ascii=False, indent=1) + '\n', encoding='utf8')

def baue():
    seite = (Q / 'seite.html').read_text(encoding='utf8')
    js = ''.join(p.read_text(encoding='utf8') for p in sorted((Q / 'js').glob('*.js')))
    for marke, inhalt in (('/*STIL*/', (Q / 'stil.css').read_text(encoding='utf8')), ('/*SKRIPT*/', js)):
        assert seite.count(marke) == 1, marke
        seite = seite.replace(marke, inhalt)
    return seite

if __name__ == '__main__':
    neu = baue()
    if '--pruefe' in sys.argv:
        ziel = W / 'test' / 'index.html'
        if ziel.read_text(encoding='utf8') != neu:
            sys.exit('test/index.html passt nicht zu quelle/. Bitte bauen.py laufen lassen.')
        print('test/index.html ist aktuell.')
    else:
        ziel = W / 'index.html' if '--live' in sys.argv else W / 'test' / 'index.html'
        ziel.parent.mkdir(exist_ok=True)
        ziel.write_text(neu, encoding='utf8')
        fassungen()
        print(ziel.relative_to(W), len(neu.encode()), 'Bytes')
