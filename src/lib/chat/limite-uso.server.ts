/**
 * Límite de uso simple en memoria para el asistente.
 *
 * Frena el abuso evidente (alguien que dispara cientos de mensajes y gasta los
 * créditos de IA). Vive en la memoria de cada instancia del servidor: sirve como
 * primera barrera, no como contador exacto entre instancias.
 */
export type ReglaLimite = { max: number; ventanaMs: number };
export type ResultadoLimite = { permitido: boolean; reintentarEnSeg: number };

type Ventana = { inicio: number; usos: number };

const registros = new Map<string, Ventana>();
const MAX_CLAVES = 5000;

export function revisarLimite(
  clave: string,
  { max, ventanaMs }: ReglaLimite,
  ahora: number = Date.now(),
): ResultadoLimite {
  if (registros.size > MAX_CLAVES) {
    for (const [k, v] of registros) {
      if (ahora - v.inicio >= ventanaMs) registros.delete(k);
    }
    if (registros.size > MAX_CLAVES) registros.clear();
  }

  const actual = registros.get(clave);
  if (!actual || ahora - actual.inicio >= ventanaMs) {
    registros.set(clave, { inicio: ahora, usos: 1 });
    return { permitido: true, reintentarEnSeg: 0 };
  }
  if (actual.usos >= max) {
    return { permitido: false, reintentarEnSeg: Math.max(1, Math.ceil((actual.inicio + ventanaMs - ahora) / 1000)) };
  }
  actual.usos += 1;
  return { permitido: true, reintentarEnSeg: 0 };
}

export function reiniciarLimites(): void {
  registros.clear();
}

/** Mejor identificación posible del visitante: IP que reenvía el proxy. */
export function claveVisitante(request: Request): string {
  const ip =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "desconocida";
  return `ip:${ip.slice(0, 64)}`;
}

/** Reglas del asistente público (sin sesión) y del asistente con sesión. */
export const LIMITE_PUBLICO_POR_VISITANTE: ReglaLimite = { max: 15, ventanaMs: 10 * 60 * 1000 };
export const LIMITE_PUBLICO_GLOBAL: ReglaLimite = { max: 400, ventanaMs: 60 * 60 * 1000 };
export const LIMITE_EMPRESA: ReglaLimite = { max: 40, ventanaMs: 10 * 60 * 1000 };

export function respuestaDemasiadosMensajes(reintentarEnSeg: number): Response {
  return Response.json(
    { error: "Has enviado muchos mensajes seguidos. Espera unos minutos y vuelve a intentarlo." },
    { status: 429, headers: { "Retry-After": String(reintentarEnSeg) } },
  );
}
