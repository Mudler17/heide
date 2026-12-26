"""Geduldiges Laden von Wikimedia: höflicher Abstand, bei Ablehnung warten und neu versuchen."""
import time, urllib.error, urllib.request
KOPF = {'User-Agent': 'DoeberitzerHeideSimulation/1.0 (https://github.com/Mudler17/heide; privates Naturprojekt)'}
abstand = 2.0          # Sekunden zwischen zwei Anfragen, wächst nach jeder Ablehnung
def hole(url, versuche=6):
    global abstand
    for v in range(versuche):
        time.sleep(abstand)
        try: return urllib.request.urlopen(urllib.request.Request(url, headers=KOPF), timeout=60).read()
        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 502, 503, 504) or v == versuche - 1: raise
            w = e.headers.get('Retry-After', ''); w = int(w) if w.isdigit() else 15 * 2 ** v
            abstand = min(6.0, abstand * 1.3); print(f'  {e.code}, warte {min(w, 180)} s', flush=True); time.sleep(min(w, 180))
        except (urllib.error.URLError, TimeoutError, ConnectionError):
            if v == versuche - 1: raise
            time.sleep(10 * (v + 1))
