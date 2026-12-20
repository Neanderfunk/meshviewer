import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Router, startView } from "./router.js";

describe("Router.deepUrl", () => {
  it("navigates without adding an extra hash prefix", () => {
    const navigate = vi.fn();
    const fakeRouter = {
      currentState: {
        lang: "de",
        view: "map",
        node: undefined,
        link: undefined,
        zoom: undefined,
        lat: undefined,
        lng: undefined,
      },
      getParams() {
        return {};
      },
      navigate,
      paramsToUrl: Router.prototype.paramsToUrl,
      generateLink: Router.prototype.generateLink,
    };

    Router.prototype.deepUrl.call(fakeRouter, { view: "graph" });

    expect(navigate).toHaveBeenCalledWith("/de/graph");
  });
});

describe("Router.gotoNode", () => {
  it("ignores node ids that only match inherited object properties", () => {
    const target = { gotoNode: vi.fn() };
    const fakeRouter = { objects: { nodeDict: {} }, targets: [target] };

    Router.prototype.gotoNode.call(fakeRouter as never, { nodeId: "constructor" });

    expect(target.gotoNode).not.toHaveBeenCalled();
  });
});

describe("Router.customRoute language change", () => {
  const hashSetter = vi.fn<(v: string) => void>();
  const reload = vi.fn<() => void>();

  beforeEach(() => {
    hashSetter.mockReset();
    reload.mockReset();
    vi.stubGlobal("location", {
      get hash() {
        return "";
      },
      set hash(v: string) {
        hashSetter(v);
      },
      reload,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("rebuilds the hash from currentState when navigate omits the # prefix", () => {
    const fakeRouter = {
      state: { lang: "de", view: "map" },
      currentState: {},
      language: { getLocale: (l: string) => l },
      targets: [],
      init: true,
      objects: { nodes: { all: [], lost: [], new: [], offline: [], online: [] }, links: [], nodeDict: {} },
      view: vi.fn(),
      gotoNode: vi.fn(),
      gotoLink: vi.fn(),
      resetView: vi.fn(),
      getParams: () => ({}),
      paramsToUrl: Router.prototype.paramsToUrl,
      generateLink: Router.prototype.generateLink,
    };

    // Mimic what Navigo passes to the handler after deepUrl({lang: "en"})
    // navigates to "/en/map" — note hashString is "" because there is no "#".
    const match = {
      data: ["en", "map", undefined, undefined, undefined, undefined, undefined],
      hashString: "",
    };

    Router.prototype.customRoute.call(fakeRouter as never, match as never);

    expect(hashSetter).toHaveBeenCalledWith("/en/map");
    expect(reload).toHaveBeenCalled();
  });
});

// Neanderfunk: ?standort=0 unterdrueckt die Leiste "Standort"
describe("Router standort=0", () => {
  const ziele = () => {
    const gotoLocation = vi.fn();
    const fakeRouter = {
      state: { lang: "de", view: "map" },
      currentState: {},
      language: { getLocale: (l: string) => l },
      targets: [{ gotoLocation }],
      init: true,
      view: vi.fn(),
      gotoNode: vi.fn(),
      gotoLink: vi.fn(),
      resetView: vi.fn(),
      getParams: () => params,
      paramsToUrl: Router.prototype.paramsToUrl,
      generateLink: Router.prototype.generateLink,
    };
    return { gotoLocation, fakeRouter };
  };
  let params: { [k: string]: string[] } = {};
  const match = { data: ["de", "map", undefined, undefined, "13", "51.2528", "6.9778"], hashString: "" };

  it("gibt ohneLeiste weiter, wenn standort=0 gesetzt ist", () => {
    params = { standort: ["0"] };
    const { gotoLocation, fakeRouter } = ziele();
    Router.prototype.customRoute.call(fakeRouter as never, match as never);
    expect(gotoLocation).toHaveBeenCalledWith({ zoom: 13, lat: 51.2528, lng: 6.9778, ohneLeiste: true });
  });

  it("laesst die Leiste ohne Parameter wie bisher", () => {
    params = {};
    const { gotoLocation, fakeRouter } = ziele();
    Router.prototype.customRoute.call(fakeRouter as never, match as never);
    expect(gotoLocation).toHaveBeenCalledWith({ zoom: 13, lat: 51.2528, lng: 6.9778, ohneLeiste: false });
  });

  it("wirft standort weg, sobald jemand selbst einen Punkt waehlt", () => {
    params = { standort: ["0"], "node.domain": ["x"] };
    const { fakeRouter } = ziele();
    const link = Router.prototype.generateLink.call(fakeRouter as never, { zoom: 15, lat: 51.1, lng: 6.9 }, false);
    expect(link).toBe("#/15/51.1/6.9?node.domain=x");
  });

  it("behaelt standort beim Wechsel zu einem Knoten", () => {
    params = { standort: ["0"] };
    const { fakeRouter } = ziele();
    const link = Router.prototype.generateLink.call(fakeRouter as never, { node: "abc" }, false);
    expect(link).toBe("#/abc?standort=0");
  });
});

describe("Router startView (Neanderfunk)", () => {
  it("nimmt nur graph aus der Konfiguration, sonst die Karte", () => {
    expect(startView(undefined)).toBe("map");
    expect(startView({})).toBe("map");
    expect(startView({ startView: "graph" })).toBe("graph");
    expect(startView({ startView: "nodes" })).toBe("map");
  });

  const route = (data: (string | undefined)[], init = false) => {
    const view = vi.fn();
    const fakeRouter = {
      state: { lang: "de", view: "graph" },
      currentState: {},
      language: { getLocale: (l: string) => l },
      targets: [],
      init,
      view,
      gotoNode: vi.fn(),
      gotoLink: vi.fn(),
      resetView: vi.fn(),
      getParams: () => ({}),
      paramsToUrl: Router.prototype.paramsToUrl,
      generateLink: Router.prototype.generateLink,
    };
    Router.prototype.customRoute.call(fakeRouter as never, { data, hashString: "" } as never);
    return view;
  };

  it("zeigt ohne Ansicht im Link die Startansicht", () => {
    expect(route([undefined, undefined])).toHaveBeenCalledWith({ view: "graph" });
  });

  it("laesst eine Ansicht im Link stehen, etwa einen Knoten auf der Karte", () => {
    expect(route(["de", "map", "0123456789ab"])).toHaveBeenCalledWith({ view: "map" });
  });
});
