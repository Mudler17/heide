# Döberitzer Heide Simulation

Läuft auf https://heide.ki-kernel.de, die Testfassung auf https://heide.ki-kernel.de/test/

| Ordner | Inhalt |
| --- | --- |
| `quelle/` | der eigentliche Quelltext: Seite, Stil und JavaScript in Teilen |
| `werkzeuge/` | `bauen.py` setzt die Seite zusammen, `gelaende.py` und `klaenge.py` holen Daten |
| `daten/` | Gelände in 5-Meter-Schritten (entsteht durch den Ablauf „Gelände und Klänge holen“) |
| `klang/` | Quellen und Lizenzen der Tierstimmen. `klang/streifzug/`: daraus geschnittene Rufe (CC BY-SA wie das Original) und drei künstliche, erzeugt mit `werkzeuge/rufe.py` |
| `bilder/` | Fotos von Wikimedia Commons (Urheber und Lizenz in `quellen.json`), vom Ablauf „Gelände und Klänge holen“ geladen. Fehlen sie, lädt die App sie direkt von Commons. Übersicht: `BILDER.md` |

Im Startmenü lässt sich zwischen Haupt- und Testfassung wechseln. „App auf diesem Gerät prüfen“ testet Grafik, Tempo, Menüs, Fotos, Stimmen, Gelände und Speicher.
| `tests/` | automatische Prüfung im Browser |
| `test/index.html` | gebaute Testfassung |
| `index.html` | gebaute Seite, die alle sehen |

`index.html` und `test/index.html` nicht von Hand ändern, sondern `quelle/` ändern und bauen:

    python3 werkzeuge/bauen.py          # Testfassung
    python3 werkzeuge/bauen.py --live   # echte Seite

Gelände: © GeoBasis-DE/LGB, dl-de/by-2-0 (Daten verändert).
Tierstimmen: Wikimedia Commons, CC BY-SA, einzeln genannt in `klang/quellen.json`.
Karte: © OpenStreetMap-Mitwirkende (ODbL).

Schautafeln: `quelle/js/14d-schautafel.js`. `TAF_ORT` nennt die Leitarten je Standort, `TAF_M` den Bildausschnitt im Kreis.
