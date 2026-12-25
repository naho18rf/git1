import { z } from "zod";

export const ESTADOS_VERIFICACION = ["pendiente", "verificada", "rechazada"] as const;
export type EstadoVerificacion = (typeof ESTADOS_VERIFICACION)[number];

export const ETIQUETA_ESTADO: Record<EstadoVerificacion, string> = {
  pendiente: "Pendiente",
  verificada: "Verificada",
  rechazada: "Rechazada",
};

export type EmpresaVerificable = {
  id: string;
  nombre: string;
  ruc: string | null;
  representante: string | null;
  correo: string | null;
  telefono: string | null;
  distrito: string | null;
  estado: EstadoVerificacion;
  nota: string | null;
  verificadaAt: string | null;
  esMia: boolean;
};

/** Datos que envía el admin al aprobar, rechazar o reabrir una empresa. */
export const esquemaResolucion = z
  .object({
    empresaId: z.string().uuid(),
    estado: z.enum(ESTADOS_VERIFICACION),
    nota: z.string().trim().max(500),
  })
  .superRefine((v, ctx) => {
    if (v.estado === "rechazada" && v.nota.length < 5) {
      ctx.addIssue({
        code: "custom",
        path: ["nota"],
        message: "Escribe el motivo del rechazo (mínimo 5 caracteres).",
      });
    }
  });

/**
 * Comprueba el dígito verificador de un RUC peruano (módulo 11).
 * Es una prueba sin conexión: si falla, el RUC no puede existir.
 * Si pasa, NO prueba que exista: eso solo lo confirma la Consulta RUC de SUNAT.
 */
export function rucTieneDigitoValido(ruc: string | null | undefined): boolean {
  if (!ruc || !/^\d{11}$/.test(ruc)) return false;
  const pesos = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
  let suma = 0;
  for (let i = 0; i < 10; i++) suma += Number(ruc[i]) * (pesos[i] ?? 0);
  const dv = 11 - (suma % 11);
  const esperado = dv === 10 ? 0 : dv === 11 ? 1 : dv;
  return esperado === Number(ruc[10]);
}
