import { fechaLima } from "./lotes";

/** Una entrega completada, vista desde la empresa que descarga el registro. */
export type FilaRegistro = {
  fecha: string | null;
  constancia: string;
  rol: "Entregó" | "Recibió";
  material: string;
  kg: number;
  contraparte: string;
  rucContraparte: string;
};

export const AVISO_REGISTRO =
  "Registro de respaldo generado por Remanente a partir de las entregas completadas en la plataforma. No es un documento oficial ni sustituye la Declaración Anual sobre Minimización y Gestión de Residuos Sólidos No Municipales, que debe presentar la empresa generadora en SIGERSOL.";

/** Inicio y fin del año calendario en hora de Lima (UTC-5), en ISO UTC. */
export function rangoAnioLima(anio: number): { desde: string; hasta: string } {
  return {
    desde: new Date(Date.UTC(anio, 0, 1, 5, 0, 0)).toISOString(),
    hasta: new Date(Date.UTC(anio + 1, 0, 1, 5, 0, 0)).toISOString(),
  };
}

/** Escapa una celda de CSV y neutraliza fórmulas (=, +, -, @) que Excel ejecutaría. */
export function celdaCsv(valor: string | number): string {
  let texto = String(valor ?? "");
  if (/^[=+\-@\t\r]/.test(texto)) texto = `'${texto}`;
  return /[",\n\r;]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
}

export function aCsv(filas: readonly FilaRegistro[]): string {
  const cabecera = ["Fecha de entrega", "N.° de constancia", "Rol", "Material", "Peso (kg)", "Empresa contraparte", "RUC contraparte"];
  const lineas = filas.map((f) =>
    [f.fecha ? fechaLima(f.fecha) : "", f.constancia, f.rol, f.material, f.kg, f.contraparte, f.rucContraparte].map(celdaCsv).join(","),
  );
  return `\uFEFF${[cabecera.map(celdaCsv).join(","), ...lineas].join("\r\n")}\r\n`;
}

export function totalesPorRol(filas: readonly FilaRegistro[]) {
  let entregados = 0;
  let recibidos = 0;
  for (const f of filas) {
    const kg = Number.isFinite(f.kg) ? f.kg : 0;
    if (f.rol === "Entregó") entregados += kg;
    else recibidos += kg;
  }
  return { entregados, recibidos };
}
