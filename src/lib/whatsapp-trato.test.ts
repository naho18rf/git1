import { describe, expect, it } from "vitest";

import { enlaceWhatsApp, mensajeWhatsAppTrato } from "./tratos-reglas";

describe("WhatsApp del trato", () => {
  it("sin mensaje el enlace queda como antes", () => {
    expect(enlaceWhatsApp("987 654 321")).toBe("https://wa.me/51987654321");
  });
  it("con mensaje agrega el texto codificado", () => {
    const url = enlaceWhatsApp("987654321", "Hola, lote LT-1");
    expect(url).toBe("https://wa.me/51987654321?text=Hola%2C%20lote%20LT-1");
  });
  it("sin teléfono no hay enlace", () => {
    expect(enlaceWhatsApp(null, "Hola")).toBeNull();
  });
  it("el mensaje lleva el código, el material y los kilos del lote", () => {
    const m = mensajeWhatsAppTrato({ codigo: "LT-0042", categoria: "textil", peso_kg: 25 });
    expect(m).toContain("LT-0042");
    expect(m).toContain("Textil");
    expect(m).toContain("25 kg");
    expect(mensajeWhatsAppTrato(null)).toBeUndefined();
  });
});
