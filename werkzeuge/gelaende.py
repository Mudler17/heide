#!/usr/bin/env python3
"""Rechnet das amtliche Geländemodell DGM1 (Landesvermessung Brandenburg) auf das Raster der App um.

  python3 werkzeuge/gelaende.py                lädt die Kacheln und schreibt daten/gelaende.bin + .json
  python3 werkzeuge/gelaende.py --ordner PFAD  nimmt bereits geladene Kacheln (dgm_33EEE-NNNN.zip)

Quelle: https://data.geobasis-bb.de/geobasis/daten/dgm/xyz/
Lizenz: © GeoBasis-DE/LGB, dl-de/by-2-0 (Daten verändert: auf 5 m gemittelt)
"""
import argparse, gzip, io, json, math, pathlib, time, urllib.error, urllib.request, zipfile
from concurrent.futures import ThreadPoolExecutor
import numpy as np

W = pathlib.Path(__file__).resolve().parent.parent
BASIS = 'https://data.geobasis-bb.de/geobasis/daten/dgm/xyz/'
# dieselben Zahlen wie in quelle/js/01-gelaende.js
L0, B1, MX, MZ, WX, WZ, SCHRITT = 12.978, 52.534, 67770.0, 111200.0, 8810, 8229, 5.0

def utm33(lon, lat):
    """Geographisch (ETRS89) nach UTM Zone 33, Reihenentwicklung nach Krüger, Fehler unter 1 mm."""
    a, f = 6378137.0, 1 / 298.257222101
    n = f / (2 - f); A = a / (1 + n) * (1 + n**2 / 4 + n**4 / 64)
    al = (n/2 - 2*n**2/3 + 5*n**3/16, 13*n**2/48 - 3*n**3/5, 61*n**3/240)
    phi, lam = np.radians(lat), np.radians(np.asarray(lon) - 15.0)
    e = 2 * math.sqrt(n) / (1 + n); s = np.sin(phi)
    t = np.sinh(np.arctanh(s) - e * np.arctanh(e * s))
    xi, eta = np.arctan2(t, np.cos(lam)), np.arctanh(np.sin(lam) / np.sqrt(1 + t * t))
    E, N = eta.copy(), xi.copy()
    for j, q in enumerate(al, 1):
        E = E + q * np.cos(2*j*xi) * np.sinh(2*j*eta); N = N + q * np.sin(2*j*xi) * np.cosh(2*j*eta)
    return 500000 + 0.9996 * A * E, 0.9996 * A * N

def lies(daten):
    """Eine Kachel (zip mit x y z je Zeile) als 1000 x 1000 Feld, Zeile 0 = Süden."""
    with zipfile.ZipFile(io.BytesIO(daten)) as z:
        namen = [n for n in z.namelist() if n.lower().endswith(('.xyz', '.txt', '.asc', '.csv'))]
        if not namen: raise ValueError('keine XYZ-Datei in der Kachel: ' + ', '.join(z.namelist()))
        roh = z.read(max(namen, key=lambda n: z.getinfo(n).file_size))
    kopf = roh[:roh.find(b'\n') + 1]
    if any(c in b'abcfghijklmnopqrstuvwxyz' for c in kopf.lower()): roh = roh[len(kopf):]      # Kopfzeile überspringen
    werte = np.array(roh.replace(b',', b' ').replace(b';', b' ').split(), dtype=np.float64).reshape(-1, 3)
    if werte[0, 0] > 33e6: werte[:, 0] -= 33e6
    e0, n0 = math.floor(werte[:, 0].min() / 1000 + 1e-6), math.floor(werte[:, 1].min() / 1000 + 1e-6)
    feld = np.full((1000, 1000), np.nan, np.float32)
    i = np.clip((werte[:, 0] - e0 * 1000).astype(int), 0, 999); j = np.clip((werte[:, 1] - n0 * 1000).astype(int), 0, 999)
    feld[j, i] = werte[:, 2]
    return feld

def hole(k, ordner):
    name = f'dgm_33{k[0]}-{k[1]}.zip'
    if ordner:
        p = pathlib.Path(ordner) / name
        return k, lies(p.read_bytes()) if p.exists() else None
    for versuch in range(4):
        try:
            r = urllib.request.Request(BASIS + name, headers={'User-Agent': 'Doeberitzer-Heide-Simulation (github.com/Mudler17/heide)'})
            with urllib.request.urlopen(r, timeout=90) as a: return k, lies(a.read())
        except urllib.error.HTTPError as f:
            if f.code == 404: return k, None
            fehler = f
        except OSError as f: fehler = f
        time.sleep(3 * (versuch + 1))
    raise SystemExit(f'{name}: {fehler}')

def main():
    p = argparse.ArgumentParser(); p.add_argument('--ordner'); p.add_argument('--ziel', default=str(W / 'daten')); o = p.parse_args()
    b, h = int(WX // SCHRITT) + 2, int(WZ // SCHRITT) + 2
    x, z = np.meshgrid(np.arange(b) * SCHRITT, np.arange(h) * SCHRITT)
    E, N = utm33(L0 + x / MX, B1 - z / MZ)
    k = {(int(e), int(n)) for e, n in zip((E // 1000).ravel()[::7], (N // 1000).ravel()[::7])}
    print(len(k), 'Kacheln,', b, 'x', h, 'Punkte')
    with ThreadPoolExecutor(4) as t: teile = dict(t.map(lambda q: hole(q, o.ordner), sorted(k)))
    fehlt = [q for q, v in teile.items() if v is None]
    print('geladen:', len(teile) - len(fehlt), 'fehlend:', fehlt)
    if len(fehlt) > len(teile) * .2: raise SystemExit('Zu viele Kacheln fehlen, Abbruch.')
    # Mittel über 5 x 5 Meter rund um jeden Punkt
    summe, zahl = np.zeros((h, b)), np.zeros((h, b))
    for de in range(-2, 3):
        for dn in range(-2, 3):
            e, n = np.floor(E + de), np.floor(N + dn); ke, kn = (e // 1000).astype(int), (n // 1000).astype(int)
            for q, feld in teile.items():
                if feld is None: continue
                m = (ke == q[0]) & (kn == q[1])
                if not m.any(): continue
                w = feld[(n[m] - q[1] * 1000).astype(int), (e[m] - q[0] * 1000).astype(int)]; g = np.isfinite(w)
                summe[m] += np.where(g, w, 0); zahl[m] += g
    H = np.where(zahl > 0, summe / np.maximum(zahl, 1), np.nan)
    # Lücken (Wasser, Rand) vom Nachbarn füllen
    for _ in range(4000):
        leer = np.isnan(H)
        if not leer.any(): break
        v = np.full_like(H, np.nan)
        for a, s in ((0, 1), (0, -1), (1, 1), (1, -1)):
            r = np.roll(H, s, a); v = np.where(np.isnan(v), r, v)
        H = np.where(leer, v, H)
    if not (0 < np.nanmin(H) and np.nanmax(H) < 200): raise SystemExit(f'Unplausible Höhen {np.nanmin(H)} bis {np.nanmax(H)}')
    lo = math.floor(H.min()); q = np.round((H - lo) * 50).astype(np.int32)           # Stufen von 2 cm
    d = np.diff(q, axis=1, prepend=0); d[1:, 0] = np.diff(q[:, 0]); zz = ((d << 1) ^ (d >> 31)).astype(np.uint16)
    roh = (zz & 255).astype(np.uint8).tobytes() + (zz >> 8).astype(np.uint8).tobytes()
    ziel = pathlib.Path(o.ziel); ziel.mkdir(exist_ok=True)
    (ziel / 'gelaende.bin').write_bytes(gzip.compress(roh, 9, mtime=0))
    (ziel / 'gelaende.json').write_text(json.dumps({'b': b, 'h': h, 'schritt': SCHRITT, 'min': lo, 'stufe': .02, 'tief': round(float(H.min()), 1), 'hoch': round(float(H.max()), 1), 'stand': time.strftime('%Y-%m-%d'), 'quelle': '© GeoBasis-DE/LGB, dl-de/by-2-0 (Daten verändert)'}, ensure_ascii=False), encoding='utf8')
    print('Höhen', H.min().round(1), 'bis', H.max().round(1), 'm;', (ziel / 'gelaende.bin').stat().st_size, 'Bytes')

if __name__ == '__main__': main()
