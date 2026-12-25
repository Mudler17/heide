#!/usr/bin/env python3
"""Baut aus quelle/ eine einzige HTML-Datei.

  python3 werkzeuge/bauen.py          -> test/index.html   (Testadresse /test/)
  python3 werkzeuge/bauen.py --live   -> index.html        (die echte Seite)
  python3 werkzeuge/bauen.py --pruefe -> prüft nur, ob test/index.html aktuell ist
"""
import pathlib, sys
W = pathlib.Path(__file__).resolve().parent.parent
Q = W / 'quelle'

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
        print(ziel.relative_to(W), len(neu.encode()), 'Bytes')
