import { beforeEach, describe, expect, it } from "vitest";

import { claveVisitante, reiniciarLimites, revisarLimite } from "./limite-uso.server";

const regla = { max: 3, ventanaMs: 1000 };

describe("límite de uso del asistente", () => {
  beforeEach(() => reiniciarLimites());

  it("permite hasta el máximo y bloquea el siguiente", () => {
    expect(revisarLimite("a", regla, 0).permitido).toBe(true);
    expect(revisarLimite("a", regla, 10).permitido).toBe(true);
    expect(revisarLimite("a", regla, 20).permitido).toBe(true);
    const bloqueo = revisarLimite("a", regla, 30);
    expect(bloqueo.permitido).toBe(false);
    expect(bloqueo.reintentarEnSeg).toBe(1);
  });

  it("vuelve a permitir cuando termina la ventana", () => {
    for (let i = 0; i < 3; i++) revisarLimite("a", regla, i);
    expect(revisarLimite("a", regla, 500).permitido).toBe(false);
    expect(revisarLimite("a", regla, 1001).permitido).toBe(true);
  });

  it("cuenta por separado a cada visitante", () => {
    for (let i = 0; i < 3; i++) revisarLimite("a", regla, i);
    expect(revisarLimite("a", regla, 5).permitido).toBe(false);
    expect(revisarLimite("b", regla, 5).permitido).toBe(true);
  });

  it("toma la IP del proxy para identificar al visitante", () => {
    const req = new Request("https://x.test", { headers: { "x-forwarded-for": "190.1.2.3, 10.0.0.1" } });
    expect(claveVisitante(req)).toBe("ip:190.1.2.3");
    expect(claveVisitante(new Request("https://x.test"))).toBe("ip:desconocida");
  });
});
