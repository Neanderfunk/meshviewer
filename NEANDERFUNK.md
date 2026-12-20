# Zweig `neanderfunk`

Dieser Fork von [freifunk/meshviewer](https://github.com/freifunk/meshviewer)
liefert die Karte `neander.map.freifunk.space` von Freifunk Neanderland aus.
Der Zweig `main` folgt unverändert dem Original, unsere Änderungen liegen im
Zweig `neanderfunk`, je Funktion ein Commit, ursprünglich auf dem Upstream-Stand `6c68e3d`
(18.09.2026), seitdem per Merge nachgezogen (zuletzt `744cd2a`, 12.11.2026). Jeder Commit besteht die Typprüfung für sich; der Endstand
besteht die Tests des Projekts.

| Commit | Was |
| --- | --- |
| Knotenbeschriftung | Saum, Schrift und Abstand einstellbar, je Thema |
| Diagramme direkt | `prometheus-direct`: Zeitreihen ohne Grafana als Übersetzer |
| Zeiträume | Zeitraum aller Diagramme eines Knotens umschaltbar |
| Zeiträume im Verbindungsfenster | `linkCharts` mit derselben Zeitraumleiste wie im Knotenfenster |
| Service Worker | liefert unter `/grafana/` und `/nf/` nicht die Karte aus |
| Ganzzahlige Achsen | keine halben Clients mehr an der Achse |
| Wertezeilen | Zeilen im Knotenfenster aus den Zeitreihen, etwa die Funkkanäle |
| WMS-Ebenen | amtliche Luftbilder als Grundkarte |
| Koordinaten in einer Zeile | Standortwahl bietet "Breite, Länge" zum Kopieren, etwa für den UniFi-Controller |
| Links oben in der Statistik | `statisticsLinks`: etwa zur Gesamtsicht in Grafana |
| Zahnrad zum Service-Menü | `serviceLink`: kleines Zahnrad neben dem Knotennamen; Service Worker lässt die Anmeldung durch |
| Override am Zahnrad | `serviceOverrides`: URL einer Liste {node_id: ["ort", "ort-weg", "name"]}; das Zahnrad wird gelb, der Tooltip nennt, was überschrieben ist |
| Airtime je Funkband | `airtime`: Zeilen "Airtime Kanal 9" mit Balken wie bei HopGlass (empfangen, gesendet, andere), aus der Prometheus-API |
| Startausschnitt neben der Seitenleiste | `fixedCenter` wird rechts der offenen Seitenleiste eingepasst, nicht unter ihr |
| Ausschnitt aus dem Link neben der Seitenleiste | `#/de/map/<zoom>/<lat>/<lng>`: der Punkt liegt in der Mitte der sichtbaren Fläche rechts der offenen Seitenleiste, nicht unter ihr. Mit `?standort=0` öffnet dabei nicht die Leiste "Standort" (für Links von anderen Seiten) |
| Startausschnitt enger | `fixedCenterZoomOffset`: so viele Zoomstufen enger als eingepasst, Mitte bleibt neben der Seitenleiste |
| Pause im Hintergrund | `pauseHiddenAfterMinutes`: ein Tab, der so lange nicht sichtbar ist, lädt nicht mehr jede Minute neu; beim Zurückkehren sofort. Mit `pauseHiddenGeckoOnly` nur in Firefox und seinen Abkömmlingen |
| Kräfte im Graphen | `forceGraph.charge` (Abstoßung, sonst −30) und `forceGraph.velocityDecay` (Dämpfung, sonst 0.15) aus der Konfiguration statt fest im Code, ebenso `forceGraph.chargeDistanceMax` (Reichweite der Abstoßung, sonst unbegrenzt), `forceGraph.centerStrength` (Zug zur Mitte, sonst 0.02) und `forceGraph.vpnLinkStrength` (Zug der VPN-Links, sonst 0.02) und `forceGraph.vpnLinkDistance` (ihre Länge, sonst 0). `forceGraph.labelSize` setzt die Schriftgröße der Namen (sonst 10px). Mit `forceGraph.offlineLabels` bekommen auch Offline-Knoten ihren Namen, in `forceGraph.offlineLabelColor` (sonst die Farbe der Offline-Knoten). Mit `forceGraph.gatewaysOnRim` starten die Gateways auf einem Kreis um das Netz, nach der Domainnummer im Code sortiert (so liegen `ffnefd23` und `dus-23_dusuks` nebeneinander) |
| Kopierknopf hinter IP-Adressen | `ipCopyButton`: kopiert genau die Adresse, ohne den Tabulator, den das Markieren mitnimmt |
| Letzte Aktualisierung nur bei alten Daten | `lastUpdateAfterMinutes`: die Zeile erscheint erst, wenn die Daten älter sind als so viele Minuten |
| Laufzeit im richtigen Fall | `momentjs.relativeTimeWithoutSuffix` in der Sprachdatei: "3 Tage" statt "3 Tagen", de.json befüllt |
| Sprache vor den Daten | Kartendaten erst verarbeiten, wenn die Sprachdatei geladen ist; sonst blieben "zuletzt gesehen" und "erstmals gesehen" bis zum ersten Nachladen englisch ("4 minutes ago") |
| Kabel-Links blau ab einstellbarem TQ | `otherLinkMinTq`: Links vom Typ "other" erscheinen ab diesem TQ auf beiden Seiten in `otherLinkColor`; upstream fest 0.99, dann wurde ein Kabel-Link mit 0.98 grün wie Funk |
| Band der WLAN-Links | aus `source_frequency`/`target_frequency` (yanic-Fork): Band im Tooltip der Linie, im Linkfenster (dazu Frequenz je Seite) und in der Nachbarliste; mit `linkBandStyle` 2.4 GHz gestrichelt auf Karte und Graph. Anregung: 4830.org (HopGlass) |
| Uplink im Tooltip | `uplinkTooltip`: "(VPN-Uplink)" hinter dem Namen von Online-Knoten mit eigenem VPN-Link; die Darstellung des Markers bleibt bei `icon["online.uplink"]`/`icon["new.uplink"]`. Anregung: 4830.org |
| Reiter "Im Bild" | Liste der Knoten im sichtbaren Kartenausschnitt (rechts der Seitenleiste), folgt jedem Verschieben und Zoomen; in der Graph-Ansicht leer mit Hinweis. Anregung: Nutzerfrage (14.11.2026) |
| Kein Reiter "Verbindungen" | die Linkliste der Seitenleiste entfällt, ihr Platz geht an "Im Bild" (adorfer 14.11.2026); `lib/linklist.ts` bleibt unverändert im Baum |
| Namensfeld leeren | × am Knotenfilter, sobald etwas drinsteht: leert das Feld und filtert sofort neu; Filter mit `clear()` bleiben stehen statt zu verschwinden (adorfer 26.11.2026) |
| Alle Filter entfernen | ab zwei Filtern aus der Statistik ein Knopf "alle Filter entfernen" hinter den Filtern, eine Neuberechnung statt einer je Filter (`removeFilters`); das Namensfeld bleibt (adorfer 26.11.2026) |
| Gesamtdiagramme oben | `globalChartsOnTop`: die `globalCharts` von upstream stehen im Reiter Statistiken direkt unter den `statisticsLinks` statt hinter allen Tabellen; `integer` gilt dort wie im Knotenfenster (adorfer 26.11.2026) |
| Spaltenköpfe der Diagrammtabelle übersetzt | "Name, Durchschnitt, Zuletzt, Max, Min" statt fest "Name, Mean, Last, Max, Min" (`node.chartName` … `node.chartMin` in allen Sprachdateien; adorfer 26.11.2026) |
| "Clients" statt "Nutzer" | de.json: Kopfzeile "mit 2556 Clients", Zeile "Clients" im Knotenfenster, "Clients in der lokalen Wolke" (adorfer 26.11.2026) |
| Clientkreise gedeckelt | `positionClients` zeichnet höchstens `MAX_CLIENT_KREISE` (500) Kreise je Knoten. Die Clientzahl kommt ungeprüft vom Knoten; 4294967295 fror den Tab jedes Besuchers ein, der heranzoomte (Prüfung 20.12.2026). Echte Knoten melden bisher höchstens rund 60 |

Alle neuen Konfigurationsschlüssel sind optional. Ohne sie verhält sich der
Zweig wie das Original, bis auf die Reiter: "Im Bild" ist immer da, "Verbindungen" nie;
dazu die Knöpfe am Filter.

Lizenz wie das Original: AGPL-3.0. Wer die Karte benutzt, findet hier den
Quelltext der Fassung, die sie ausliefert.

Aktualisieren auf einen neuen Upstream-Stand, per Merge, nicht per Rebase:
auf die Commits dieses Zweigs verweisen veröffentlichte Links (etwa aus
Forenbeiträgen), ein Rebase würde ihre IDs ändern und einen Force-Push
brauchen. Bis 25.09.2026 wurde rebased; seit 28.09.2026 (Upstream `df76ed7`)
wird zusammengeführt.

```bash
git fetch upstream
git merge upstream/main
npm ci && npx tsc --noEmit && npx vitest run && npx vite build
```

Upstream baut seit November 2026 mit Node 24; vitest und
vite-plugin-checker brauchen mindestens Node 22.22. Diese Datei steht in
`.prettierignore`, sonst polstert prettier die Tabelle oben auf volle Breite.

Welche Commits unsere sind, zeigt dann
`git log --no-merges --first-parent 6c68e3d..neanderfunk`.
| Nur echte Adressen als Link | `showIPs`: ein Link entsteht nur aus IPv4 in Punktschreibweise oder einem IPv6-Literal, das der URL-Parser annimmt, mit `rel="noopener noreferrer"`; alles andere steht als Text da. Die Adressliste kommt ungeprüft vom Knoten, aus `evil.example` wurde sonst ein Link auf einen fremden Server (Prüfung 20.12.2026) |
| Startansicht aus der Konfiguration | `startView`: `"graph"` öffnet die Karte im Mesh-Graphen, wenn der Link keine Ansicht nennt; Links mit Ansicht (`#/de/map/<node_id>`) bleiben, wie sie sind. Für Karten, deren Knoten keine Koordinaten melden, etwa die Not-Karte Hamburg (adorfer 21.12.2026) |
