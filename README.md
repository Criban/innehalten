# Innehalten

Ein digitaler Rückzugsort für einen Moment der Ruhe.

Mit **Start** erklingt ein sanfter Gong, während Musik und Naturgeräusche langsam einsetzen. Die Landschaft erscheint langsam. Nach den drei einleitenden Sätzen zeigt der Kreis unten links die verstrichene Zeit seit dem Start. Alle fünf Minuten erklingt bei eingeschaltetem Ton erneut ein Gong und der Ring beginnt von vorn.

Bei Mausbewegung oder Berührung erscheinen Ton und Vollbild unten rechts. Während der Meditation werden die Bedienelemente und der Mauszeiger nach 2,5 Sekunden Inaktivität ausgeblendet. Das Vollbildsymbol erscheint nur bei Browserunterstützung. Nach dem Start fordert die Seite bei sichtbarem Tab einen Screen Wake Lock an. Beim Verlassen gibt sie ihn frei. Energiespareinstellungen können das Wachhalten verhindern.

## Lokal ausprobieren

Im Projektordner `node preview.cjs` ausführen und [die lokale Vorschau](http://127.0.0.1:4180/) öffnen. Der Server lauscht nur auf diesem Computer. Zum Beenden im Terminal Strg+C drücken. Es sind weder Build noch zusätzliche Pakete erforderlich.

Für die einfache Ansicht reicht ein Doppelklick auf `index.html`. Für den Offline-Cache und die Installation ist die lokale Vorschau oder eine HTTPS-Adresse erforderlich.

## Installation und Offline-Nutzung

Die Seite einmal mit Internetverbindung laden, bis alle Dateien gespeichert sind. In unterstützten Browsern über das Browsermenü installieren oder zum Home-Bildschirm hinzufügen. Die Musik wird auf dem Gerät erzeugt. Zum Testen nach dem ersten Laden den Flugmodus aktivieren und die Seite erneut öffnen.

## Projektdateien

- `index.html` enthält die deutschsprachige Oberfläche.
- `style.css` steuert die Darstellung und die zeitlichen Übergänge.
- `app.js` animiert die Szene per Canvas und erzeugt die Klänge mit der Web Audio API.
- `wasserfall.webp` ist die komprimierte Fassung von `wasserfall.png`. Die Positionen der Effekte beziehen sich auf 1913 × 822 Pixel.
- `manifest.webmanifest` und die PNG-Symbole legen die Darstellung der installierten App fest.
- `sw.js` speichert die Dateien für den Offline-Betrieb. Bei neuen Dateien auch die Liste in `preview.cjs` aktualisieren und die Cache-Version erhöhen.

GitHub Pages veröffentlicht die Dateien aus dem Stammverzeichnis von `main`.
