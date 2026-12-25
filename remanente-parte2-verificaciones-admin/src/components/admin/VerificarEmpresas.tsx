import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { fechaLima } from "@/lib/lotes";
import { verificacionesAdminQuery } from "@/lib/verificacion";
import { resolverVerificacion } from "@/lib/verificacion.functions";
import {
  ESTADOS_VERIFICACION,
  ETIQUETA_ESTADO,
  rucTieneDigitoValido,
  type EmpresaVerificable,
  type EstadoVerificacion,
} from "@/lib/verificacion-reglas";

const URL_CONSULTA_RUC = "https://www.gob.pe/institucion/sunat/pages/565-consultar-ruc";

export function VerificarEmpresas() {
  const cliente = useQueryClient();
  const { data = [], isLoading, isError } = useQuery(verificacionesAdminQuery);
  const [filtro, setFiltro] = useState<EstadoVerificacion>("pendiente");

  const resolver = useMutation({
    mutationFn: (v: { empresaId: string; estado: EstadoVerificacion; nota: string }) =>
      resolverVerificacion({ data: v }),
    onSuccess: (_r, v) => {
      toast.success(
        v.estado === "verificada"
          ? "Empresa verificada"
          : v.estado === "rechazada"
            ? "Empresa rechazada"
            : "Empresa devuelta a pendiente",
      );
      void cliente.invalidateQueries({ queryKey: ["verificaciones-admin"] });
    },
    onError: (e) => toast.error(e.message),
  });

  if (isLoading) return <p className="mt-4 text-muted-foreground">Cargando…</p>;
  if (isError)
    return (
      <p role="alert" className="mt-4 text-destructive">
        No pudimos cargar las empresas.
      </p>
    );

  const cuenta = (e: EstadoVerificacion) => data.filter((x) => x.estado === e).length;
  const visibles = data.filter((x) => x.estado === filtro);

  return (
    <div className="mt-4">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filtrar por estado">
        {ESTADOS_VERIFICACION.map((e) => (
          <Button
            key={e}
            type="button"
            role="tab"
            aria-selected={filtro === e}
            size="sm"
            variant={filtro === e ? "default" : "outline"}
            onClick={() => setFiltro(e)}
          >
            {ETIQUETA_ESTADO[e]} ({cuenta(e)})
          </Button>
        ))}
      </div>

      <p className="measure mt-4 text-sm text-muted-foreground">
        Cómo verificar: busca el RUC en la{" "}
        <a
          href={URL_CONSULTA_RUC}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2"
        >
          Consulta RUC de SUNAT
        </a>
        . Confirma que la razón social coincida y que el RUC esté activo y habido.
      </p>

      {visibles.length === 0 ? (
        <p className="mt-6 text-muted-foreground">No hay empresas en este estado.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {visibles.map((e) => (
            <Fila
              key={e.id}
              e={e}
              ocupado={resolver.isPending}
              onResolver={(estado, nota) => resolver.mutate({ empresaId: e.id, estado, nota })}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function Fila({
  e,
  ocupado,
  onResolver,
}: {
  e: EmpresaVerificable;
  ocupado: boolean;
  onResolver: (estado: EstadoVerificacion, nota: string) => void;
}) {
  const [rechazando, setRechazando] = useState(false);
  const [nota, setNota] = useState("");
  const digitoOk = rucTieneDigitoValido(e.ruc);

  const copiarRuc = async () => {
    if (!e.ruc) return;
    try {
      await navigator.clipboard.writeText(e.ruc);
      toast.success("RUC copiado");
    } catch {
      toast.error("No pudimos copiar el RUC");
    }
  };

  return (
    <li className="surface-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-medium text-primary-deep">{e.nombre}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {[e.representante, e.distrito].filter(Boolean).join(" · ") || "Sin más datos"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {[e.correo, e.telefono].filter(Boolean).join(" · ")}
          </p>
        </div>
        <Badge variant="outline">{ETIQUETA_ESTADO[e.estado]}</Badge>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
        <span>
          <span className="text-muted-foreground">RUC: </span>
          <span className="font-medium tabular-nums">{e.ruc ?? "No registró RUC"}</span>
        </span>
        {e.ruc && (
          <>
            <span className={digitoOk ? "text-muted-foreground" : "text-destructive"}>
              {digitoOk
                ? "Dígito verificador correcto (esto no prueba que exista)"
                : "El dígito verificador no coincide: este RUC no puede existir"}
            </span>
            <Button type="button" variant="outline" size="sm" onClick={copiarRuc}>
              Copiar RUC
            </Button>
          </>
        )}
      </div>

      {e.estado !== "pendiente" && (
        <p className="mt-3 text-sm text-muted-foreground">
          {e.verificadaAt ? `Revisada el ${fechaLima(e.verificadaAt)}.` : "Revisada."}
          {e.nota ? ` Nota: ${e.nota}` : ""}
        </p>
      )}

      {e.esMia ? (
        <p className="mt-3 text-sm text-muted-foreground">
          Es tu propia empresa: que la verifique otra persona del equipo.
        </p>
      ) : rechazando ? (
        <div className="mt-3">
          <label className="text-sm font-medium" htmlFor={`nota-${e.id}`}>
            Motivo del rechazo
          </label>
          <textarea
            id={`nota-${e.id}`}
            className="mt-1 w-full rounded-md border border-input bg-surface p-3 text-sm"
            rows={3}
            maxLength={500}
            value={nota}
            onChange={(ev) => setNota(ev.target.value)}
          />
          <div className="mt-2 flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              disabled={ocupado || nota.trim().length < 5}
              onClick={() => onResolver("rechazada", nota)}
            >
              Confirmar rechazo
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={() => setRechazando(false)}>
              Cancelar
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2">
          {e.estado !== "verificada" && (
            <Button type="button" size="sm" disabled={ocupado} onClick={() => onResolver("verificada", "")}>
              Marcar verificada
            </Button>
          )}
          {e.estado !== "rechazada" && (
            <Button type="button" size="sm" variant="outline" disabled={ocupado} onClick={() => setRechazando(true)}>
              Rechazar
            </Button>
          )}
          {e.estado !== "pendiente" && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={ocupado}
              onClick={() => onResolver("pendiente", "")}
            >
              Volver a pendiente
            </Button>
          )}
        </div>
      )}
    </li>
  );
}
