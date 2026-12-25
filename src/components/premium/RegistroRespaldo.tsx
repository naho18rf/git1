import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { AVISO_REGISTRO } from "@/lib/registro-respaldo";
import { datosRegistroRespaldo } from "@/lib/registro-respaldo.functions";
import { descargarRegistroCsv, descargarRegistroPdf } from "@/lib/registro-respaldo-descarga";

export function RegistroRespaldo() {
  const actual = new Date().getFullYear();
  const [anio, setAnio] = useState(actual);
  const descargar = useMutation({
    mutationFn: async (formato: "pdf" | "csv") => {
      const registro = await datosRegistroRespaldo({ data: { anio } });
      if (formato === "pdf") await descargarRegistroPdf(registro);
      else descargarRegistroCsv(registro);
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <section className="surface-card mt-6 p-6">
      <h2 className="text-heading text-primary-deep">Registro de respaldo para tu declaración</h2>
      <p className="mt-2 text-sm text-muted-foreground">{AVISO_REGISTRO}</p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <label className="text-sm text-foreground" htmlFor="anio-registro">
          Año
        </label>
        <select
          id="anio-registro"
          value={anio}
          onChange={(e) => setAnio(Number(e.target.value))}
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
        >
          {[actual, actual - 1, actual - 2].map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
        <Button onClick={() => descargar.mutate("pdf")} disabled={descargar.isPending}>
          Descargar PDF
        </Button>
        <Button variant="outline" onClick={() => descargar.mutate("csv")} disabled={descargar.isPending}>
          Descargar Excel (CSV)
        </Button>
      </div>
    </section>
  );
}
