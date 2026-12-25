import { useQuery } from "@tanstack/react-query";

import { resumenConexionesQuery } from "@/lib/tratos";

/** Dos contadores: conexiones usadas este mes y tratos completados en total. */
export function ResumenConexiones({ userId }: { userId: string }) {
  const { data } = useQuery(resumenConexionesQuery(userId));
  if (!data) return null;
  const etiqueta = data.usadas === 1 ? "conexión" : "conexiones";

  return (
    <section aria-label="Resumen de conexiones y tratos" className="mt-8 grid gap-4 sm:grid-cols-2">
      <div className="surface-card p-5">
        <p className="text-sm text-muted-foreground">Conexiones este mes</p>
        <p className="mt-1 font-display text-3xl text-primary-deep">
          {data.usadas}
          <span className="text-base text-muted-foreground">
            {data.limiteActivo ? ` de ${data.limite}` : ` ${etiqueta} · sin límite por ahora`}
          </span>
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          Una conexión se cuenta cuando un trato que solicitaste se acepta, y sigue contando aunque luego se cancele.
        </p>
      </div>
      <div className="surface-card p-5">
        <p className="text-sm text-muted-foreground">Tratos completados</p>
        <p className="mt-1 font-display text-3xl text-primary-deep">
          {data.tratosTotales}
          <span className="text-base text-muted-foreground"> en total</span>
        </p>
        <p className="mt-2 text-xs text-muted-foreground">Entregas confirmadas, como vendedora o como compradora.</p>
      </div>
    </section>
  );
}
