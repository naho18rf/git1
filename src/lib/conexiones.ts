import { PLANES } from "./planes";

/**
 * Interruptor del límite de conexiones por plan.
 * Déjalo en false mientras los cobros no estén activos: así nadie queda bloqueado.
 * Cámbialo a true cuando empieces a cobrar.
 */
export const LIMITE_CONEXIONES_ACTIVO = false;

export type PlanId = "gratis" | "basico" | "premium";
export type Suscripcion = { plan: string; vence_at: string | null };

/** Plan vigente: si la suscripción venció o no existe, la empresa queda en Gratis. */
export function planEfectivo(s: Suscripcion | null | undefined, ahora = new Date()): PlanId {
  if (!s || (s.plan !== "basico" && s.plan !== "premium")) return "gratis";
  if (s.vence_at && new Date(s.vence_at) <= ahora) return "gratis";
  return s.plan;
}

export function limiteConexiones(plan: PlanId): number {
  return PLANES.find((p) => p.id === plan)?.conexiones ?? 1;
}

export function superaLimiteConexiones(plan: PlanId, usadas: number): boolean {
  return usadas >= limiteConexiones(plan);
}

export function mensajeLimiteConexiones(plan: PlanId): string {
  const n = limiteConexiones(plan);
  return `Llegaste al máximo de ${n} ${n === 1 ? "conexión" : "conexiones"} de tu plan este mes. Cambia de plan para conectar con más empresas.`;
}

/** Inicio del mes calendario en hora de Lima (UTC-5, sin horario de verano), en formato ISO UTC. */
export function inicioDeMesLima(ahora = new Date()): string {
  const lima = new Date(ahora.getTime() - 5 * 60 * 60 * 1000);
  return new Date(Date.UTC(lima.getUTCFullYear(), lima.getUTCMonth(), 1, 5, 0, 0)).toISOString();
}
