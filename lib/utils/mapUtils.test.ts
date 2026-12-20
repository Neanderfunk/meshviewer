import { afterEach, describe, expect, it, vi } from "vitest";
import { MAX_CLIENT_KREISE, positionClients } from "./mapUtils.js";
import { Node } from "./node.js";

// Lokaler Zusatz (Neanderfunk): die Zahl der gezeichneten Clientkreise ist
// gedeckelt, eine gefaelschte Clientzahl friert den Tab nicht mehr ein
describe("positionClients", () => {
  afterEach(() => vi.unstubAllGlobals());

  const zeichne = (clients: number) => {
    vi.stubGlobal("window", { config: { client: { wifi24: "a", wifi5: "b", other: "c" } } });
    let boegen = 0;
    const ctx = {
      beginPath: () => {},
      fill: () => {},
      moveTo: () => {},
      arc: () => {
        boegen++;
      },
      fillStyle: "",
    } as unknown as CanvasRenderingContext2D;
    const node = { clients, clients_wifi24: clients, clients_wifi5: 0 } as unknown as Node;
    positionClients(ctx, { x: 0, y: 0 } as Point, 0, node, 15);
    return boegen;
  };

  it("zeichnet echte Werte vollstaendig", () => {
    expect(zeichne(62)).toBe(62);
    expect(zeichne(0)).toBe(0);
  });

  it("deckelt gefaelschte Werte", () => {
    expect(zeichne(4294967295)).toBe(MAX_CLIENT_KREISE);
  });
});
