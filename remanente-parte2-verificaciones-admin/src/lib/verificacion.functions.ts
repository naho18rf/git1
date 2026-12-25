import { createServerFn } from "@tanstack/react-start";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  esquemaResolucion,
  type EmpresaVerificable,
  type EstadoVerificacion,
} from "./verificacion-reglas";

async function exigirAdmin(context: {
  userId: string;
  supabase: {
    rpc: (
      f: "has_role",
      a: { _user_id: string; _role: "admin" },
    ) => PromiseLike<{ data: boolean | null }>;
  };
}) {
  const { data } = await context.supabase.rpc("has_role", {
    _user_id: context.userId,
    _role: "admin",
  });
  if (!data) throw new Error("Esta sección es solo para el equipo administrador.");
}

const ORDEN: Record<EstadoVerificacion, number> = { pendiente: 0, rechazada: 1, verificada: 2 };

export const listarVerificaciones = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await exigirAdmin(context);
    const { db } = await import("./premium.server");
    const { data, error } = await db()
      .from("empresas")
      .select(
        "id, nombre_empresa, ruc, representante, correo, telefono, distrito, verificacion_estado, verificacion_nota, verificada_at",
      )
      .limit(1000);
    if (error) throw new Error("No pudimos cargar las empresas.");
    const lista: EmpresaVerificable[] = (data ?? []).map((e) => ({
      id: e.id as string,
      nombre: (e.nombre_empresa as string | null) ?? (e.correo as string | null) ?? "Empresa sin nombre",
      ruc: (e.ruc as string | null) ?? null,
      representante: (e.representante as string | null) ?? null,
      correo: (e.correo as string | null) ?? null,
      telefono: (e.telefono as string | null) ?? null,
      distrito: (e.distrito as string | null) ?? null,
      estado: ((e.verificacion_estado as EstadoVerificacion | null) ?? "pendiente"),
      nota: (e.verificacion_nota as string | null) ?? null,
      verificadaAt: (e.verificada_at as string | null) ?? null,
      esMia: e.id === context.userId,
    }));
    return lista.sort(
      (a, b) => ORDEN[a.estado] - ORDEN[b.estado] || a.nombre.localeCompare(b.nombre, "es"),
    );
  });

export const resolverVerificacion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => esquemaResolucion.parse(v))
  .handler(async ({ data, context }) => {
    await exigirAdmin(context);
    if (data.empresaId === context.userId) {
      throw new Error("No puedes verificar tu propia empresa: que lo haga otra persona del equipo.");
    }
    const { db } = await import("./premium.server");
    const cambios =
      data.estado === "pendiente"
        ? {
            verificacion_estado: "pendiente",
            verificada_por: null,
            verificada_at: null,
            verificacion_nota: null,
          }
        : {
            verificacion_estado: data.estado,
            verificada_por: context.userId,
            verificada_at: new Date().toISOString(),
            verificacion_nota: data.nota || null,
          };
    const { data: fila, error } = await db()
      .from("empresas")
      .update(cambios)
      .eq("id", data.empresaId)
      .select("id")
      .maybeSingle();
    if (error) throw new Error("No pudimos guardar la verificación.");
    if (!fila) throw new Error("No encontramos esa empresa.");
    return { ok: true };
  });
