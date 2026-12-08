import { describe, expect, it } from "vitest";

import { desdeHace24Horas, LIMITE_ANALISIS_DIA, superaLimiteAnalisis } from "./analisis-limite";

describe("límite diario de análisis", () => {
  it("permite hasta el límite y bloquea al alcanzarlo", () => {
    expect(superaLimiteAnalisis(LIMITE_ANALISIS_DIA - 1)).toBe(false);
    expect(superaLimiteAnalisis(LIMITE_ANALISIS_DIA)).toBe(true);
  });

  it("calcula la ventana de 24 horas", () => {
    const ahora = new Date("2026-12-05T12:00:00.000Z");
    expect(desdeHace24Horas(ahora)).toBe("2026-12-04T12:00:00.000Z");
  });
});
