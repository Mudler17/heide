"""Erfindet Geländekacheln im Format der Landesvermessung, nur zum Testen."""
import pathlib, sys, zipfile
import numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / 'werkzeuge'))
import gelaende as g
ziel = pathlib.Path(sys.argv[1]); ziel.mkdir(parents=True, exist_ok=True)
def hoehe(E, N):
    h = 42 + 14*np.sin(E/1900)*np.cos(N/1500) + 6*np.sin(E/420 + N/900)
    h += 5*np.maximum(0, np.sin((E*.8 + N*.6)/95 + 1.3*np.sin(N/210)))**3          # Dünenkämme
    h -= 1.6*np.exp(-((np.abs(np.mod(E + 40*np.sin(N/160), 700) - 350))/4)**2)      # Gräben
    return h
x, z = np.meshgrid(np.linspace(0, g.WX, 200), np.linspace(0, g.WZ, 200))
E, N = g.utm33(g.L0 + x/g.MX, g.B1 - z/g.MZ)
for e, n in sorted({(int(a), int(b)) for a, b in zip((E//1000).ravel(), (N//1000).ravel())}):
    X, Y = np.meshgrid(np.arange(1000) + e*1000., np.arange(1000) + n*1000.)
    t = '\n'.join(f'{a:.1f} {b:.1f} {c:.2f}' for a, b, c in zip(X.ravel(), Y.ravel(), hoehe(X, Y).ravel()))
    with zipfile.ZipFile(ziel / f'dgm_33{e}-{n}.zip', 'w', zipfile.ZIP_DEFLATED, compresslevel=1) as q: q.writestr(f'dgm_33{e}-{n}.xyz', t)
