/** Tope diario de análisis con IA por empresa. Es igual para todos los planes: solo frena abusos. */
export const LIMITE_ANALISIS_DIA = 20;

export const MENSAJE_LIMITE_ANALISIS = `Llegaste al máximo de ${LIMITE_ANALISIS_DIA} análisis con IA en 24 horas. Puedes completar la ficha a mano o volver a intentarlo más tarde.`;

export function superaLimiteAnalisis(cantidadUltimas24h: number): boolean {
  return cantidadUltimas24h >= LIMITE_ANALISIS_DIA;
}

export function desdeHace24Horas(ahora: Date = new Date()): string {
  return new Date(ahora.getTime() - 24 * 60 * 60 * 1000).toISOString();
}
