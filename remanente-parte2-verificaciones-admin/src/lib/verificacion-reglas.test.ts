import { describe, expect, it } from "vitest";

import { esquemaResolucion, rucTieneDigitoValido } from "./verificacion-reglas";

const ID = "5fe60393-f2f2-45ad-bbe3-a1c0dab1d79b";

describe("rucTieneDigitoValido", () => {
  it("acepta RUC con dígito verificador correcto", () => {
    expect(rucTieneDigitoValido("20131312955")).toBe(true);
    expect(rucTieneDigitoValido("20100070970")).toBe(true);
  });
  it("rechaza un RUC con el último dígito cambiado", () => {
    expect(rucTieneDigitoValido("20131312956")).toBe(false);
  });
  it("rechaza formatos incorrectos o vacíos", () => {
    expect(rucTieneDigitoValido("123")).toBe(false);
    expect(rucTieneDigitoValido("2013131295a")).toBe(false);
    expect(rucTieneDigitoValido(null)).toBe(false);
    expect(rucTieneDigitoValido(undefined)).toBe(false);
  });
});

describe("esquemaResolucion", () => {
  it("permite verificar sin nota", () => {
    expect(esquemaResolucion.safeParse({ empresaId: ID, estado: "verificada", nota: "" }).success).toBe(true);
  });
  it("exige un motivo para rechazar", () => {
    expect(esquemaResolucion.safeParse({ empresaId: ID, estado: "rechazada", nota: "" }).success).toBe(false);
    expect(esquemaResolucion.safeParse({ empresaId: ID, estado: "rechazada", nota: "RUC en baja definitiva" }).success).toBe(true);
  });
  it("rechaza ids inválidos y notas demasiado largas", () => {
    expect(esquemaResolucion.safeParse({ empresaId: "x", estado: "verificada", nota: "" }).success).toBe(false);
    expect(esquemaResolucion.safeParse({ empresaId: ID, estado: "verificada", nota: "a".repeat(501) }).success).toBe(false);
  });
});
