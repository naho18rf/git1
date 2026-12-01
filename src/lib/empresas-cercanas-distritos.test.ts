import { describe, expect, it } from "vitest";

import { coordenadasDistrito, distanciaKm, LIMA_CENTRO } from "./empresas-cercanas";
import { DISTRITOS } from "./peru";

describe("coordenadas de distritos", () => {
  it("cada distrito de la lista oficial tiene coordenadas", () => {
    const sinCoordenadas = DISTRITOS.filter((d) => !coordenadasDistrito(d));
    expect(sinCoordenadas).toEqual([]);
  });

  it("reconoce el Cercado de Lima con sus nombres habituales", () => {
    for (const nombre of ["Lima (Cercado)", "Cercado", "Cercado de Lima", "lima"]) {
      expect(coordenadasDistrito(nombre)).toBeDefined();
    }
  });

  it("ignora tildes, mayúsculas y espacios sobrantes", () => {
    expect(coordenadasDistrito("  RÍMAC ")).toEqual(coordenadasDistrito("Rimac"));
  });

  it("todos los puntos quedan dentro de Lima y Callao (menos de 60 km del centro)", () => {
    for (const d of DISTRITOS) {
      const c = coordenadasDistrito(d)!;
      expect(distanciaKm(LIMA_CENTRO, c), d).toBeLessThan(60);
    }
  });

  it("devuelve undefined para un distrito desconocido", () => {
    expect(coordenadasDistrito("Atlántida")).toBeUndefined();
  });
});
