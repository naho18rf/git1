import { describe, expect, it } from "vitest";

import { aCsv, celdaCsv, rangoAnioLima, totalesPorRol, type FilaRegistro } from "./registro-respaldo";

const fila = (extra: Partial<FilaRegistro> = {}): FilaRegistro => ({
  fecha: "2026-03-10T15:00:00Z",
  constancia: "RM-0001",
  rol: "Entregó",
  material: "Cartón y papel",
  kg: 120,
  contraparte: "Taller Sur SAC",
  rucContraparte: "20123456789",
  ...extra,
});

describe("registro de respaldo", () => {
  it("calcula el año en hora de Lima", () => {
    expect(rangoAnioLima(2026)).toEqual({ desde: "2026-01-01T05:00:00.000Z", hasta: "2027-01-01T05:00:00.000Z" });
  });

  it("escapa comillas, comas y saltos de línea", () => {
    expect(celdaCsv('Taller "Sur", SAC')).toBe('"Taller ""Sur"", SAC"');
  });

  it("neutraliza fórmulas de Excel en nombres de empresa", () => {
    expect(celdaCsv("=HYPERLINK(1)")).toBe("'=HYPERLINK(1)");
    expect(celdaCsv("+51999")).toBe("'+51999");
  });

  it("genera CSV con cabecera y BOM", () => {
    const csv = aCsv([fila()]);
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain("RM-0001");
    expect(csv.split("\r\n")).toHaveLength(3);
  });

  it("suma kilos entregados y recibidos por separado", () => {
    expect(totalesPorRol([fila(), fila({ rol: "Recibió", kg: 30 })])).toEqual({ entregados: 120, recibidos: 30 });
  });
});
