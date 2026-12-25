import { calcularImpacto, FACTORES } from "./factores-impacto";

export type ResultadoMerma = {
  co2e: number;
  agua: number;
  tieneFactor: boolean;
  aproximado: boolean;
  base: string | null;
};

/** Convierte lo que escribe la persona ("12,5") en kilos. Devuelve 0 si no es un número válido. */
export function parsearKg(texto: string): number {
  const n = Number(texto.replace(",", ".").trim());
  return Number.isFinite(n) && n > 0 ? Math.min(n, 1_000_000) : 0;
}

/** Estimado de CO₂e y agua para una merma, con los mismos factores que usa todo Remanente. */
export function calcularMerma(categoria: string, kg: number): ResultadoMerma {
  const factor = FACTORES[categoria];
  const r = calcularImpacto([{ categoria, kg }]);
  return {
    co2e: r.co2e,
    agua: r.agua,
    tieneFactor: !!factor,
    aproximado: factor?.tipo === "aproximado",
    base: factor?.base ?? null,
  };
}

export function formatear(n: number, decimales = 1): string {
  return n.toLocaleString("es-PE", { maximumFractionDigits: decimales });
}
