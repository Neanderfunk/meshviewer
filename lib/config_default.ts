import { LanguageCode } from "./utils/language.js";
import { Node, NodeId } from "./utils/node.js";
import { GeoJSONOptions, GridLayerOptions, LatLngBoundsExpression } from "leaflet";
import { GeoJsonObject } from "geojson";

interface NodeAttr {
  name: string;
  // value can be a node attribute (1 depth) or a function in utils/node with prefix show
  value: string | ((d: Node) => string) | ((d: Node, nodeDict: { [k: NodeId]: Node }) => string);
  // Examples for functions
  // {
  //   // no name will remove first column
  //   'value': function (d) {
  //     var moment = require('moment');
  //     var V = require('snabbdom').default;
  //     return V.h('td', { props: { colSpan: 2 }, style: { background: '#49A' } },
  //       _.t('sidebar.nodeOnline') + ' translate, ' + moment(d.firstseen).get('month') +
  //       ' Month require libs like moment, access config ' + config.siteName);
  //   }
  // },
  // {
  //   'name': 'Neighbour first seen',
  //   'value': function (d, nodeDict) {
  //     return nodeDict[d.gateway_nexthop].firstseen.format() + 'access node object';
  //   }
  // },
}

interface Icon {
  fillOpacity?: number;
  opacity?: number;
  weight?: number;
  radius?: number;
  className?: string;
  color?: string;
  fillColor?: string;
  stroke?: boolean;
}

export interface Domain {
  name: string;
  domain: string;
}

interface Info {
  name: string;
  title: string;
  href: string;
  image?: string;
  width?: string;
  height?: string;
}

export type LinkInfo = Info;
export type NodeInfo = Info;

export interface GrafanaConfig {
  url: string;
  orgId?: number;
}
// Lokaler Zusatz: Zeitreihen direkt aus einer Prometheus-API lesen
// (VictoriaMetrics), ohne ein Grafana dazwischen. Ein Chart nimmt diesen Weg
// mit datasourceType "prometheus-direct".
export interface PrometheusConfig {
  url: string;
}
// Lokaler Zusatz: waehlbare Zeitraeume ueber den Diagrammen im Knotenfenster
export interface ChartRange {
  name: string;
  from: string;
}
// Lokaler Zusatz: eine Zeile in der Attributtabelle des Knotens, deren Wert
// aus den Zeitreihen kommt. Fuer Dinge, die respondd zwar misst, aber nicht in
// nodes.json schreibt, etwa die belegten Funkkanaele.
export interface NodeValue {
  name: string;
  query: string;
  legendFormat?: string;
  format?: string;
  unitSuffix?: string;
}

// Lokaler Zusatz: Airtime je Funkband als Balken, wie ihn HopGlass zeigt.
// Die Abfrage liefert je Band (Label "band") vier Reihen, unterschieden am
// Label "wert": busy (Kanal belegt, Prozent), rx und tx (davon empfangen und
// gesendet, Prozent) und frequency (MHz, ergibt die Kanalnummer). Die Zeilen
// stehen hinter der Zeile "after" der Attributtabelle.
export interface AirtimeBand {
  band: string;
  name: string;
}
export interface AirtimeConfig {
  query: string;
  bands: AirtimeBand[];
  after?: string;
}

export interface ChartSeries {
  name: string;
  color?: string;
  negate?: boolean;
}

export interface Chart {
  name: string;
  // Nur fuer prometheus-direct: Beschriftung der Reihen, {{label}} wird
  // durch den Wert des Labels ersetzt
  legendFormat?: string;
  // Werte, die es nur ganzzahlig gibt (Clients, Zaehler). Dann bekommt die
  // Achse auch nur ganze Zahlen; sonst setzt d3 Striche bei 0,5 und 1,5, und
  // ein Format ohne Nachkommastellen macht daraus zweimal 0 und zweimal 1.
  integer?: boolean;
  datasourceUid: string;
  datasourceType: string;
  query: string;
  format?: string;
  unitSuffix?: string;
  from?: string;
  to?: string;
  maxDataPoints?: number;
  // Optional link to the matching Grafana dashboard. Opens in a new tab when
  // the rendered chart is clicked. Supports $node/$source/$target, $from and
  // $to placeholders.
  href?: string;
  series?: ChartSeries[];
}

export interface Link {
  title: string;
  href: string;
}

export interface MapLayer {
  name: string;
  url: string;
  type?: string;
  config: GridLayerOptions & {
    start?: number; // Hour
    end?: number; // Hour
    order: number;
    invertInDarkMode?: boolean;
    // Lokaler Zusatz: ist "layers" gesetzt, ist es eine WMS-Ebene und wird
    // als solche angelegt. Amtliche Luftbilder gibt es nur so.
    layers?: string;
    format?: string;
    transparent?: boolean;
    version?: string;
  };
}

export interface Geo {
  url?: string;
  json?: GeoJsonObject | GeoJsonObject[];
  option?: GeoJSONOptions;
}

// Hinweis im Infofenster fuer bestimmte Modelle (lokaler Zusatz). Treffen
// mehrere zu, zeigt das Infofenster trotzdem nur EINEN Kasten, mit den
// Kurzfassungen als Stichpunkte, in der Farbe des ersten Treffers: die
// Reihenfolge in modelHints ist die Rangfolge.
export interface ModelHint {
  models: string[]; // Modellnamen wie in nodeinfo hardware.model
  text: string; // HTML, wenn nur dieser Hinweis zutrifft
  short?: string; // HTML als Stichpunkt, wenn mehrere zutreffen; sonst text
  className?: string; // eol (rot), deprecated (orange), hinweis (blau, Vorgabe)
}

export interface Config {
  siteName: string;
  dataPath: string[];
  mapLayers: MapLayer[];
  linkList?: Link[];
  // Lokaler Zusatz (Neanderfunk): kleines Zahnrad neben dem Knotennamen, das
  // auf eine Service-Seite fuehrt; {NODE_ID} wird ersetzt
  serviceLink?: Link;
  // Lokaler Zusatz (Neanderfunk): URL einer Liste {node_id: ["ort" |
  // "ort-weg" | "name"]}; Knoten darin bekommen ein gelbes Zahnrad
  serviceOverrides?: string;
  // Lokaler Zusatz (Neanderfunk): Links oben in der Statistik
  statisticsLinks?: Link[];
  // Lokaler Zusatz (Neanderfunk): globalCharts oben in der Statistik, unter
  // den statisticsLinks, statt ganz unten hinter allen Tabellen
  globalChartsOnTop?: boolean;
  reverseGeocodingApi: string;
  maxAge: number;
  maxAgeAlert: number;
  nodeZoom: number;
  labelZoom: number;
  clientZoom: number;
  fullscreen: boolean;
  fullscreenFrame: boolean;
  nodeAttr: NodeAttr[];
  // List of two letter locale names
  supportedLocale: LanguageCode[];
  // Cache breaker string used when loading language json files
  cacheBreaker?: string;
  // Color configs
  icon: {
    base: Icon;
    online: Icon;
    "online.uplink": Icon;
    offline: Icon;
    lost: Icon;
    alert: Icon;
    new: Icon;
    "new.uplink": Icon;
  };
  client: {
    // Colors
    wifi24: string;
    wifi5: string;
    other: string;
  };
  map: {
    // Beschriftung der Knoten auf der Karte. Ohne diese drei Werte nimmt die
    // Beschriftungsebene die Farben des Seitenkoerpers, und im Dunkelmodus
    // heisst das helle Schrift mit dunklem Saum. Auf einer hellen Karte, die
    // nicht mit invert-in-dark-mode umgedreht wird, ist das unlesbar.
    // Leer oder 0 laesst alles wie gehabt. Die Dark-Varianten gelten,
    // solange das Dunkelthema aktiv ist; sind sie leer, bleibt es dort beim
    // Verhalten des Themas.
    labelShadowColor: string;
    labelColor: string;
    labelShadowColorDark: string;
    labelColorDark: string;
    labelOffset: number;
    labelNewColor: string;
    tqFrom: string;
    tqTo: string;
    highlightNode: {
      color: string;
      weight: number;
      fillOpacity: number;
      opacity: number;
      className: string;
    };
    highlightLink: {
      weight: number;
      opacity: number;
      dashArray: string;
    };
    otherLinkColor: string;
  };
  forceGraph: {
    nodeColor: string;
    nodeOfflineColor: string;
    nodeUplinkColor?: string;
    highlightColor: string;
    labelColor: string;
    tqFrom: string;
    tqTo: string;
    zoomModifier: number;
    otherLinkColor: string;
    // Abstossung zwischen Knoten (d3 forceManyBody, Standard -30)
    charge?: number;
    // Reichweite der Abstossung (Standard unbegrenzt)
    chargeDistanceMax?: number;
    // Zug zur Mitte, forceX/forceY (Standard 0.02)
    centerStrength?: number;
    // Anteil der Geschwindigkeit, der je Tick verloren geht (Standard 0.15)
    velocityDecay?: number;
    // Zug der VPN-Links zum Gateway (Standard 0.02)
    vpnLinkStrength?: number;
    // Laenge der VPN-Links (Standard 0, Mesh-Links 75)
    vpnLinkDistance?: number;
    // Schriftgroesse der Knotennamen in px (Standard 10, Vorgabe des Canvas)
    labelSize?: number;
    // Auch Offline-Knoten beschriften (Standard aus), in eigener Farbe
    // (Standard nodeOfflineColor)
    offlineLabels?: boolean;
    offlineLabelColor?: string;
    // Gateways beim Start auf einen Kreis um das Netz legen (Standard aus)
    gatewaysOnRim?: boolean;
  };
  locate: {
    outerCircle: {
      stroke: boolean;
      color: string;
      opacity: number;
      fillOpacity: number;
      clickable: boolean;
      radius: number;
    };
    innerCircle: {
      stroke: boolean;
      color: string;
      fillColor: string;
      weight: number;
      clickable: false;
      opacity: number;
      fillOpacity: number;
      radius: number;
    };
    accuracyCircle: {
      stroke: boolean;
      color: string;
      weight: number;
      clickable: boolean;
      opacity: number;
      fillOpacity: number;
    };
  };
  globalInfos: LinkInfo[];
  linkTypeInfos: LinkInfo[];
  linkInfos: LinkInfo[];
  nodeInfos: NodeInfo[];
  grafana?: GrafanaConfig;
  prometheus?: PrometheusConfig;
  nodeValues?: NodeValue[];
  airtime?: AirtimeConfig;
  chartRanges?: ChartRange[];
  nodeCharts: Chart[];
  linkCharts: Chart[];
  globalCharts: Chart[];
  deprecation_enabled: boolean;
  eol: string[];
  deprecated: string[];
  eol_text?: string;
  deprecation_text?: string;
  // Hinweise je Modell in einem Kasten (lokaler Zusatz)
  modelHints?: ModelHint[];
  domainNames: Domain[];
  node_custom: string; // Custom node replacement regex
  devicePictures: string;
  devicePicturesSource: string;
  devicePicturesLicense: string;
  geo?: Geo[];
  fixedCenter?: LatLngBoundsExpression;
  // Lokaler Zusatz: nach so vielen Minuten im Hintergrund (Tab nicht
  // sichtbar) nicht mehr jede Minute neu laden; beim Zurueckkehren sofort
  // einmal. Ohne den Schluessel laedt die Karte immer, wie im Original.
  pauseHiddenAfterMinutes?: number;
  // Lokaler Zusatz: die Pause nur in Gecko-Browsern (Firefox und
  // Abkoemmlinge), deren Speicherverwaltung den Anlass gab
  pauseHiddenGeckoOnly?: boolean;
  // Lokaler Zusatz: der Startausschnitt (fixedCenter) um so viele Stufen
  // enger als eingepasst; Knoten am Rand erreicht man per Schieben
  fixedCenterZoomOffset?: number;
  // Lokaler Zusatz: Kopierknopf hinter jeder IP-Adresse im Knotenfenster
  ipCopyButton?: boolean;
  // Lokaler Zusatz: Kabel-Links ("other") ab diesem TQ auf beiden Seiten in
  // otherLinkColor statt in der TQ-Farbe. Upstream fest 0.99; ueber Kabel
  // meldet batman oft 0.98 (ein verlorenes OGM), dann wurde der Link gruen
  // wie ein Funklink.
  otherLinkMinTq?: number;
  // Lokaler Zusatz: WLAN-Links im 2.4-GHz-Band auf Karte und Graph
  // gestrichelt, 5 und 6 GHz durchgezogen (braucht source_frequency/
  // target_frequency vom yanic-Fork); das Band steht ohnehin im Tooltip
  linkBandStyle?: boolean;
  // Lokaler Zusatz: Ansicht beim Aufruf ohne Ansicht im Link, "map" (Vorgabe)
  // oder "graph"; etwa fuer eine Karte, deren Knoten keine Koordinaten melden
  startView?: "map" | "graph";
  // Lokaler Zusatz: "(VPN-Uplink)" im Tooltip von Online-Knoten mit eigenem
  // VPN-Link; die Hervorhebung selbst regeln die Stile icon["online.uplink"]
  // und icon["new.uplink"]
  uplinkTooltip?: boolean;
  // Lokaler Zusatz: "Letzte Aktualisierung" erst zeigen, wenn die Daten
  // aelter als so viele Minuten sind; frische Daten brauchen die Zeile nicht
  lastUpdateAfterMinutes?: number;
}

export const config: Config = {
  siteName: "",
  dataPath: [],
  mapLayers: [],
  linkList: [],
  fixedCenter: undefined,
  geo: [],
  reverseGeocodingApi: "https://nominatim.openstreetmap.org/reverse",
  maxAge: 14,
  maxAgeAlert: 3,
  nodeZoom: 18,
  labelZoom: 13,
  clientZoom: 15,
  fullscreen: true,
  fullscreenFrame: true,
  nodeAttr: [
    // value can be a node attribute (1 depth) or a function in utils/node with prefix show
    {
      name: "node.status",
      value: "Status",
    },
    {
      name: "node.gateway",
      value: "Gateway",
    },
    {
      name: "node.coordinates",
      value: "GeoURI",
    },
    {
      name: "node.hardware",
      value: "model",
    },
    {
      name: "node.primaryMac",
      value: "mac",
    },
    {
      name: "node.firmware",
      value: "Firmware",
    },
    {
      name: "node.uptime",
      value: "Uptime",
    },
    {
      name: "node.firstSeen",
      value: "FirstSeen",
    },
    {
      name: "node.systemLoad",
      value: "Load",
    },
    {
      name: "node.ram",
      value: "RAM",
    },
    {
      name: "node.ipAddresses",
      value: "IPs",
    },
    {
      name: "node.update",
      value: "Autoupdate",
    },
    {
      name: "node.domain",
      value: "Domain",
    },
    {
      name: "node.clients",
      value: "Clients",
    },
  ],
  supportedLocale: ["en", "de", "cz", "fr", "tr", "ru"],
  // Color configs
  icon: {
    base: {
      fillOpacity: 0.6,
      opacity: 0.6,
      weight: 2,
      radius: 6,
      className: "stroke-first",
    },
    online: {
      color: "#1566A9",
      fillColor: "#1566A9",
      radius: 8,
      stroke: false,
    },
    "online.uplink": {
      fillColor: "#CDE",
      stroke: true,
      radius: 4,
      weight: 10,
    },
    offline: {
      color: "#D43E2A",
      fillColor: "#D43E2A",
      radius: 3,
    },
    lost: {
      color: "#D43E2A",
      fillColor: "#D43E2A",
      radius: 4,
    },
    alert: {
      color: "#D43E2A",
      fillColor: "#D43E2A",
      radius: 5,
    },
    new: {
      color: "#1566A9",
      fillColor: "#93E929",
    },
    "new.uplink": {
      stroke: true,
      radius: 4,
      weight: 10,
    },
  },
  client: {
    wifi24: "rgba(220, 0, 103, 0.7)",
    wifi5: "rgba(10, 156, 146, 0.7)",
    other: "rgba(227, 166, 25, 0.7)",
  },
  map: {
    labelShadowColor: "",
    labelColor: "",
    labelShadowColorDark: "",
    labelColorDark: "",
    labelOffset: 0,
    labelNewColor: "#459C18",
    tqFrom: "#F02311",
    tqTo: "#04C714",
    highlightNode: {
      color: "#AD2358",
      weight: 8,
      fillOpacity: 1,
      opacity: 0.4,
      className: "stroke-first",
    },
    highlightLink: {
      weight: 4,
      opacity: 1,
      dashArray: "5, 10",
    },
    otherLinkColor: "#5194ECFF",
  },
  forceGraph: {
    nodeColor: "#FFF",
    nodeOfflineColor: "#D43E2A",
    nodeUplinkColor: "#4285F4",
    highlightColor: "rgba(255, 255, 255, 0.2)",
    labelColor: "#FFF",
    tqFrom: "#770038",
    tqTo: "#DC0067",
    zoomModifier: 1,
    otherLinkColor: "#5194ECFF",
  },
  locate: {
    outerCircle: {
      stroke: false,
      color: "#4285F4",
      opacity: 1,
      fillOpacity: 0.3,
      clickable: false,
      radius: 16,
    },
    innerCircle: {
      stroke: true,
      color: "#FFFFFF",
      fillColor: "#4285F4",
      weight: 1.5,
      clickable: false,
      opacity: 1,
      fillOpacity: 1,
      radius: 7,
    },
    accuracyCircle: {
      stroke: true,
      color: "#4285F4",
      weight: 1,
      clickable: false,
      opacity: 0.7,
      fillOpacity: 0.2,
    },
  },
  eol: [
    "A5-V11",
    "AP121",
    "AP121U",
    "D-Link DIR-615",
    "D-Link DIR-615 D",
    "AVM FRITZ!Box 7320",
    "AVM FRITZ!Box 7330",
    "AVM FRITZ!Box 7330 SL",
    "Linksys WRT160NL",
    "TP-Link TL-MR13U v1",
    "TP-Link TL-MR3020 v1",
    "TP-Link TL-MR3040 v1",
    "TP-Link TL-MR3040 v2",
    "TP-Link TL-MR3220 v1",
    "TP-Link TL-MR3220 v2",
    "TP-Link TL-MR3420 v1",
    "TP-Link TL-MR3420 v2",
    "TP-Link TL-WA701N/ND v1",
    "TP-Link TL-WA701N/ND v2",
    "TP-Link TL-WA730RE v1",
    "TP-Link TL-WA750RE v1",
    "TP-Link TL-WA801N/ND v1",
    "TP-Link TL-WA801N/ND v2",
    "TP-Link TL-WA801N/ND v3",
    "TP-Link TL-WA830RE v1",
    "TP-Link TL-WA830RE v2",
    "TP-Link TL-WA850RE v1",
    "TP-Link TL-WA860RE v1",
    "TP-Link TL-WA901N/ND v1",
    "TP-Link TL-WA901N/ND v2",
    "TP-Link TL-WA901N/ND v3",
    "TP-Link TL-WA901N/ND v4",
    "TP-Link TL-WA901N/ND v5",
    "TP-Link TL-WA7210N v2",
    "TP-Link TL-WA7510N v1",
    "TP-Link TL-WR703N v1",
    "TP-Link TL-WR710N v1",
    "TP-Link TL-WR710N v2",
    "TP-Link TL-WR710N v2.1",
    "TP-Link TL-WR740N/ND v1",
    "TP-Link TL-WR740N/ND v3",
    "TP-Link TL-WR740N/ND v4",
    "TP-Link TL-WR740N/ND v5",
    "TP-Link TL-WR741N/ND v1",
    "TP-Link TL-WR741N/ND v3",
    "TP-Link TL-WR741N/ND v4",
    "TP-Link TL-WR741N/ND v5",
    "TP-Link TL-WR743N/ND v1",
    "TP-Link TL-WR743N/ND v2",
    "TP-Link TL-WR840N v2",
    "TP-Link TL-WR841N/ND v3",
    "TP-Link TL-WR841N/ND v5",
    "TP-Link TL-WR841N/ND v7",
    "TP-Link TL-WR841N/ND v8",
    "TP-Link TL-WR841N/ND v9",
    "TP-Link TL-WR841N/ND v10",
    "TP-Link TL-WR841N/ND v11",
    "TP-Link TL-WR841N/ND v12",
    "TP-Link TL-WR841N/ND Mod (16M) v11",
    "TP-Link TL-WR841N/ND Mod (16M) v10",
    "TP-Link TL-WR841N/ND Mod (16M) v8",
    "TP-Link TL-WR841N/ND Mod (16M) v9",
    "TP-Link TL-WR841N/ND Mod (8M) v10",
    "TP-Link TL-WR842N/ND v1",
    "TP-Link TL-WR842N/ND v2",
    "TP-Link TL-WR843N/ND v1",
    "TP-Link TL-WR940N v1",
    "TP-Link TL-WR940N v2",
    "TP-Link TL-WR940N v3",
    "TP-Link TL-WR940N v4",
    "TP-Link TL-WR940N v5",
    "TP-Link TL-WR940N v6",
    "TP-Link TL-WR941N/ND v2",
    "TP-Link TL-WR941N/ND v3",
    "TP-Link TL-WR941N/ND v4",
    "TP-Link TL-WR941N/ND v5",
    "TP-Link TL-WR941N/ND v6",
    "TP-Link TL-WR1043N/ND v1",
    "D-Link DIR-615 D1",
    "D-Link DIR-615 D2",
    "D-Link DIR-615 D3",
    "D-Link DIR-615 D4",
    "D-Link DIR-615 H1",
    "Ubiquiti NanoStation loco M2",
    "Ubiquiti NanoStation loco M5",
    "Ubiquiti NanoStation M2",
    "Ubiquiti NanoStation M5",
    "Ubiquiti PicoStation M2",
    "Ubiquiti Bullet M",
    "Ubiquiti Bullet M2",
    "Ubiquiti Bullet M5",
    "Ubiquiti AirRouter",
    "VoCore 8M",
    "VoCore 16M",
    "WD My Net N600",
    "WD My Net N750",
  ],
  deprecated: [
    "TP-LINK RE305",
    "TP-Link RE305 v1",
    "TP-LINK RE355",
    "TP-Link RE355 v1",
    "TP-LINK RE450",
    "TP-Link RE450 v1",
  ],
  deprecation_enabled: true,
  eol_text: undefined,
  deprecation_text: undefined,
  domainNames: [],
  globalInfos: [],
  linkTypeInfos: [],
  linkInfos: [],
  nodeInfos: [],
  nodeCharts: [],
  nodeValues: [],
  linkCharts: [],
  globalCharts: [],
  node_custom: "",
  devicePictures: "https://freifunk.github.io/device-pictures/pictures-svg/{MODEL_NORMALIZED}.svg",
  devicePicturesSource:
    "<a href='https://github.com/freifunk/device-pictures'>https://github.com/freifunk/device-pictures</a>",
  devicePicturesLicense: "CC-BY-NC-SA 4.0",
};
