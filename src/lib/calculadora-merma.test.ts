import { describe, expect, it } from "vitest";

import { calcularMerma, parsearKg } from "./calculadora-merma";

describe("parsearKg", () => {
  it("acepta coma decimal y rechaza lo inválido", () => {
    expect(parsearKg("12,5")).toBe(12.5);
    expect(parsearKg("120")).toBe(120);
    expect(parsearKg("abc")).toBe(0);
    expect(parsearKg("-4")).toBe(0);
    expect(parsearKg("")).toBe(0);
  });
});

describe("calcularMerma", () => {
  it("usa los factores del proyecto (cartón y papel)", () => {
    const r = calcularMerma("carton_papel", 100);
    expect(r.tieneFactor).toBe(true);
    expect(r.co2e).toBeCloseTo(63, 5);
    expect(r.agua).toBeCloseTo(2600, 5);
  });
  it("marca como aproximado el factor de la familia", () => {
    expect(calcularMerma("madera", 10).aproximado).toBe(false);
    expect(calcularMerma("metal_limpio", 10).aproximado).toBe(true);
  });
  it("sin factor no suma CO₂e ni agua", () => {
    const r = calcularMerma("merceria", 50);
    expect(r.tieneFactor).toBe(false);
    expect(r.co2e).toBe(0);
    expect(r.agua).toBe(0);
  });
});
