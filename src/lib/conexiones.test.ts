import { describe, expect, it } from "vitest";

import { inicioDeMesLima, limiteConexiones, planEfectivo, superaLimiteConexiones } from "./conexiones";

describe("conexiones por plan", () => {
  it("usa los límites de la tabla de planes", () => {
    expect(limiteConexiones("gratis")).toBe(1);
    expect(limiteConexiones("basico")).toBe(4);
    expect(limiteConexiones("premium")).toBe(12);
  });

  it("bloquea al llegar al límite", () => {
    expect(superaLimiteConexiones("basico", 3)).toBe(false);
    expect(superaLimiteConexiones("basico", 4)).toBe(true);
  });

  it("vuelve a Gratis si no hay suscripción o venció", () => {
    const ahora = new Date("2026-12-10T12:00:00Z");
    expect(planEfectivo(null, ahora)).toBe("gratis");
    expect(planEfectivo({ plan: "premium", vence_at: "2026-12-01T00:00:00Z" }, ahora)).toBe("gratis");
    expect(planEfectivo({ plan: "premium", vence_at: null }, ahora)).toBe("premium");
    expect(planEfectivo({ plan: "basico", vence_at: "2027-01-01T00:00:00Z" }, ahora)).toBe("basico");
  });

  it("calcula el inicio de mes en hora de Lima", () => {
    expect(inicioDeMesLima(new Date("2026-12-10T12:00:00Z"))).toBe("2026-12-01T05:00:00.000Z");
    // 1 de enero 02:00 UTC todavía es 31 de diciembre en Lima
    expect(inicioDeMesLima(new Date("2027-01-01T02:00:00Z"))).toBe("2026-12-01T05:00:00.000Z");
  });
});
