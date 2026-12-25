import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

import { nombreCategoria } from "./materiales";
import { rangoAnioLima, type FilaRegistro } from "./registro-respaldo";

/** Entregas completadas del año en las que participó la empresa, con los datos de la otra parte. */
export const datosRegistroRespaldo = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => z.object({ anio: z.number().int().min(2024).max(2100) }).parse(v))
  .handler(async ({ data, context }) => {
    const { db, empresaEsPremium } = await import("./premium.server");
    if (!(await empresaEsPremium(context.userId))) throw new Error("Esta función es del plan Premium.");
    const uid = context.userId;
    const { desde, hasta } = rangoAnioLima(data.anio);
    const [empresa, ops] = await Promise.all([
      db().from("empresas").select("nombre_empresa, ruc").eq("id", uid).maybeSingle(),
      db()
        .from("operaciones")
        .select("kg_desviados, completada_at, empresa_vendedora_id, empresa_compradora_id, constancias(numero), lotes(categoria)")
        .eq("estado", "completada")
        .or(`empresa_vendedora_id.eq.${uid},empresa_compradora_id.eq.${uid}`)
        .gte("completada_at", desde)
        .lt("completada_at", hasta)
        .order("completada_at"),
    ]);
    if (empresa.error || ops.error) throw new Error("No pudimos preparar tu registro.");
    const filasBase = ops.data ?? [];
    const otrosIds = [
      ...new Set(filasBase.map((o) => (o.empresa_vendedora_id === uid ? o.empresa_compradora_id : o.empresa_vendedora_id) as string)),
    ];
    const otras = otrosIds.length
      ? await db().from("empresas").select("id, nombre_empresa, ruc").in("id", otrosIds)
      : { data: [], error: null };
    if (otras.error) throw new Error("No pudimos preparar tu registro.");
    const porId = new Map((otras.data ?? []).map((e) => [e.id as string, e]));
    const filas: FilaRegistro[] = filasBase.map((o) => {
      const c = Array.isArray(o.constancias) ? o.constancias[0] : (o.constancias as { numero: string } | null);
      const lote = Array.isArray(o.lotes) ? o.lotes[0] : o.lotes;
      const vendio = o.empresa_vendedora_id === uid;
      const otra = porId.get((vendio ? o.empresa_compradora_id : o.empresa_vendedora_id) as string);
      return {
        fecha: o.completada_at as string | null,
        constancia: (c?.numero as string | undefined) ?? "—",
        rol: vendio ? "Entregó" : "Recibió",
        material: nombreCategoria((lote?.categoria as string | undefined) ?? ""),
        kg: Number(o.kg_desviados),
        contraparte: (otra?.nombre_empresa as string | undefined) ?? "—",
        rucContraparte: (otra?.ruc as string | null | undefined) ?? "—",
      };
    });
    return {
      anio: data.anio,
      empresa: (empresa.data?.nombre_empresa as string | null) ?? "Mi empresa",
      ruc: (empresa.data?.ruc as string | null) ?? "—",
      filas,
    };
  });
