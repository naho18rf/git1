export type Coordenadas = { lat: number; lng: number };
export const LIMA_CENTRO: Coordenadas = { lat: -12.0464, lng: -77.0428 };
export const RADIOS = [5, 15, 30, "todos"] as const;
export type Radio = (typeof RADIOS)[number];

/**
 * Centro aproximado de cada distrito de Lima Metropolitana (43) y del Callao (7).
 * Son referencias para ordenar por cercanía, no direcciones exactas.
 */
const CENTROS_DISTRITO: readonly (readonly [string, number, number])[] = [
  ["Ancón", -11.7733, -77.175],
  ["Ate", -12.0267, -76.9183],
  ["Barranco", -12.149, -77.02],
  ["Breña", -12.06, -77.052],
  ["Carabayllo", -11.896, -77.036],
  ["Chaclacayo", -11.975, -76.77],
  ["Chorrillos", -12.17, -77.015],
  ["Cieneguilla", -12.118, -76.816],
  ["Comas", -11.939, -77.056],
  ["El Agustino", -12.044, -77.01],
  ["Independencia", -11.995, -77.054],
  ["Jesús María", -12.07, -77.05],
  ["La Molina", -12.085, -76.91],
  ["La Victoria", -12.065, -77.015],
  ["Lima (Cercado)", -12.048, -77.06],
  ["Lince", -12.084, -77.036],
  ["Los Olivos", -11.9761, -77.0686],
  ["Lurigancho-Chosica", -11.94, -76.699],
  ["Lurín", -12.274, -76.87],
  ["Magdalena del Mar", -12.09, -77.072],
  ["Miraflores", -12.121, -77.03],
  ["Pachacámac", -12.23, -76.86],
  ["Pucusana", -12.478, -76.799],
  ["Pueblo Libre", -12.072, -77.063],
  ["Puente Piedra", -11.865, -77.075],
  ["Punta Hermosa", -12.335, -76.825],
  ["Punta Negra", -12.366, -76.795],
  ["Rímac", -12.03, -77.043],
  ["San Bartolo", -12.39, -76.78],
  ["San Borja", -12.1, -77.0],
  ["San Isidro", -12.098, -77.036],
  ["San Juan de Lurigancho", -12.0022, -77.0075],
  ["San Juan de Miraflores", -12.155, -76.97],
  ["San Luis", -12.076, -76.998],
  ["San Martín de Porres", -12.0, -77.085],
  ["San Miguel", -12.078, -77.09],
  ["Santa Anita", -12.043, -76.97],
  ["Santa María del Mar", -12.4, -76.777],
  ["Santa Rosa", -11.8, -77.17],
  ["Santiago de Surco", -12.145, -76.993],
  ["Surquillo", -12.111, -77.014],
  ["Villa El Salvador", -12.2133, -76.9378],
  ["Villa María del Triunfo", -12.165, -76.938],
  ["Callao", -12.0566, -77.1181],
  ["Bellavista", -12.063, -77.126],
  ["Carmen de la Legua-Reynoso", -12.043, -77.096],
  ["La Perla", -12.071, -77.117],
  ["La Punta", -12.072, -77.164],
  ["Mi Perú", -11.857, -77.119],
  ["Ventanilla", -11.875, -77.126],
];

function normalizar(texto: string): string {
  return texto.trim().toLocaleLowerCase("es-PE").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ");
}

const DISTRITOS: Record<string, Coordenadas> = Object.fromEntries(
  CENTROS_DISTRITO.map(([nombre, lat, lng]) => [normalizar(nombre), { lat, lng }]),
);
// Alias frecuentes con que se escribe el Cercado de Lima.
for (const alias of ["cercado", "lima", "cercado de lima", "lima cercado"]) {
  DISTRITOS[alias] = DISTRITOS[normalizar("Lima (Cercado)")]!;
}

export function coordenadasDistrito(distrito: string): Coordenadas | undefined {
  return DISTRITOS[normalizar(distrito)];
}

export function distanciaKm(origen: Coordenadas, destino: Coordenadas): number {
  const rad = (grados: number) => grados * Math.PI / 180;
  const a = Math.sin(rad(destino.lat - origen.lat) / 2) ** 2
    + Math.cos(rad(origen.lat)) * Math.cos(rad(destino.lat))
    * Math.sin(rad(destino.lng - origen.lng) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(Math.min(1, Math.max(0, a))));
}

export type LoteUbicable = { empresa_id: string; nombre_empresa: string; distrito: string; categoria: string };
export type EmpresaCercana = {
  id: string; nombre: string; distrito: string; coordenadas: Coordenadas; categorias: string[]; distancia: number;
};

export function empresasCercanas(lotes: readonly LoteUbicable[], origen: Coordenadas, radio: Radio): EmpresaCercana[] {
  const empresas = new Map<string, EmpresaCercana>();
  for (const lote of lotes) {
    const coordenadas = coordenadasDistrito(lote.distrito);
    if (!coordenadas) continue;
    const id = `${lote.empresa_id}:${lote.distrito}`;
    const previa = empresas.get(id);
    if (previa) {
      if (!previa.categorias.includes(lote.categoria)) previa.categorias.push(lote.categoria);
    } else {
      empresas.set(id, { id, nombre: lote.nombre_empresa, distrito: lote.distrito, coordenadas,
        categorias: [lote.categoria], distancia: distanciaKm(origen, coordenadas) });
    }
  }
  return [...empresas.values()].filter((empresa) => radio === "todos" || empresa.distancia <= radio)
    .sort((a, b) => a.distancia - b.distancia || a.nombre.localeCompare(b.nombre, "es-PE"));
}

export function enlacesMapa({ lat, lng }: Coordenadas) {
  return {
    mapa: `https://maps.google.com/maps?q=${lat},${lng}&t=&z=15&ie=UTF8&iwloc=&output=embed`,
    indicaciones: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
  };
}
export type CandidataLote = { nombre_empresa: string; distrito: string; ya_solicito: boolean };

/** Hasta 5 empresas: mismo distrito primero, luego las que ya solicitaron la categoría, luego por cercanía. */
export function empresasSugeridas(candidatas: readonly CandidataLote[], distritoLote: string, max = 5) {
  const norm = (d: string) => d.trim().toLocaleLowerCase("es-PE");
  const origen = coordenadasDistrito(distritoLote);
  const dist = (d: string) => {
    if (norm(d) === norm(distritoLote)) return 0;
    const c = coordenadasDistrito(d);
    return origen && c ? distanciaKm(origen, c) : Number.POSITIVE_INFINITY;
  };
  return [...candidatas]
    .map((c) => ({ ...c, mismo: norm(c.distrito) === norm(distritoLote), km: dist(c.distrito) }))
    .sort((a, b) => Number(b.mismo) - Number(a.mismo) || Number(b.ya_solicito) - Number(a.ya_solicito)
      || a.km - b.km || a.nombre_empresa.localeCompare(b.nombre_empresa, "es-PE"))
    .slice(0, max)
    .map(({ nombre_empresa, distrito }) => ({ nombre_empresa, distrito }));
}
