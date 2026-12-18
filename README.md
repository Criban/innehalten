# Innehalten

Ein digitaler Rückzugsort für einen Moment der Ruhe.

Mit **Start** beginnen Musik und Wasserrauschen. Die Landschaft erscheint langsam. Nach den drei einleitenden Sätzen zeigt der Kreis unten links die verstrichene Zeit seit dem Start. Der Ring beginnt alle fünf Minuten von vorn.

Bei Mausbewegung oder Berührung erscheint die Tonsteuerung unten rechts.

## Lokal ausprobieren

Die Datei `index.html` im Browser öffnen. Die Seite läuft ohne Build und ohne externe Dienste. Bild, Styles und Skript müssen im selben Ordner bleiben.

## Projektdateien

- `index.html` enthält die deutschsprachige Oberfläche.
- `style.css` steuert die Darstellung und die zeitlichen Übergänge.
- `app.js` animiert die Szene per Canvas und erzeugt die Klänge mit der Web Audio API.
- `wasserfall.png` ist die Grundlage für die Animation. Die Positionen der Effekte beziehen sich auf die Bildgröße von 1913 × 822 Pixeln.

GitHub Pages veröffentlicht die Dateien aus dem Stammverzeichnis von `main`.
