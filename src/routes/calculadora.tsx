import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

import { SimplePage } from "@/components/site/SimplePage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { calcularMerma, formatear, parsearKg } from "@/lib/calculadora-merma";
import { FUENTE_FACTORES } from "@/lib/factores-impacto";
import { MATERIALES_PERMITIDOS } from "@/lib/materiales";

export const Route = createFileRoute("/calculadora")({
  head: () => ({
    meta: [
      { title: "¿Cuánto vale tu merma? · Remanente" },
      { name: "description", content: "Calcula el CO₂e y el agua que evitas al dar una segunda vida a tu merma, sin registrarte." },
      { property: "og:title", content: "¿Cuánto vale tu merma?" },
      { property: "og:description", content: "Elige el material, escribe los kilos y mira el impacto estimado." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Calculadora,
});

function Calculadora() {
  const [categoria, setCategoria] = useState<string>(MATERIALES_PERMITIDOS[0].clave);
  const [texto, setTexto] = useState("");
  const kg = parsearKg(texto);
  const r = kg > 0 ? calcularMerma(categoria, kg) : null;

  return (
    <SimplePage
      eyebrow="Calculadora"
      title="¿Cuánto vale tu merma?"
      intro="Elige el material y escribe los kilos. Verás el impacto estimado de darle una segunda vida, sin registrarte."
    >
      <div className="surface-card space-y-5 p-6">
        <div className="space-y-2">
          <label htmlFor="material" className="text-sm font-medium text-foreground">Material</label>
          <select
            id="material"
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            className="flex h-12 w-full rounded-md border border-input bg-surface px-4 text-base text-foreground focus-visible:outline-none"
          >
            {MATERIALES_PERMITIDOS.map((m) => (
              <option key={m.clave} value={m.clave}>{m.nombre}</option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <label htmlFor="kg" className="text-sm font-medium text-foreground">Kilos aproximados</label>
          <Input id="kg" inputMode="decimal" placeholder="Por ejemplo, 120" value={texto} onChange={(e) => setTexto(e.target.value)} />
        </div>

        <div aria-live="polite" className="rounded-md bg-mint p-5">
          {!r && <p className="text-sm text-muted-foreground">Escribe los kilos para ver el estimado.</p>}
          {r && r.tieneFactor && (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">Al darle una segunda vida a {formatear(kg, 1)} kg evitarías, aproximadamente:</p>
              <p className="font-display text-3xl text-primary-deep">{formatear(r.co2e, 1)} kg de CO₂e</p>
              {r.agua > 0 ? (
                <p className="font-display text-3xl text-primary-deep">{formatear(r.agua, 0)} litros de agua</p>
              ) : (
                <p className="text-sm text-muted-foreground">Para este material no hay dato de agua.</p>
              )}
              {r.aproximado && r.base && (
                <p className="text-sm text-muted-foreground">Este factor es aproximado: se basa en {r.base.toLowerCase()}.</p>
              )}
            </div>
          )}
          {r && !r.tieneFactor && (
            <p className="text-sm text-muted-foreground">
              Todavía no tenemos un factor comparable para este material, así que no estimamos CO₂e ni agua. Igual puedes publicarlo en Remanente.
            </p>
          )}
        </div>

        <p className="text-xs text-muted-foreground">
          Son estimaciones con factores publicados, no mediciones. Fuente principal:{" "}
          <a href={FUENTE_FACTORES.url} target="_blank" rel="noopener noreferrer" className="underline">{FUENTE_FACTORES.titulo}</a>.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button asChild><Link to="/registro">Publica tu merma</Link></Button>
        <Button asChild variant="outline"><Link to="/mercado">Ver el mercado</Link></Button>
      </div>
    </SimplePage>
  );
}
