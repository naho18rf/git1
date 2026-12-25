import { describe, expect, it } from "vitest";

import { cuentaComoConexion } from "./conexiones";

describe("cuentaComoConexion", () => {
  it("cuenta un trato aceptado aunque luego se cancele", () => {
    expect(cuentaComoConexion({ estado: "cancelada", aceptada_at: "2026-12-01T10:00:00Z" })).toBe(true);
  });
  it("cuenta los tratos aceptados, entregados y completados", () => {
    expect(cuentaComoConexion({ estado: "aceptada", aceptada_at: "2026-12-01T10:00:00Z" })).toBe(true);
    expect(cuentaComoConexion({ estado: "completada", aceptada_at: "2026-12-01T10:00:00Z" })).toBe(true);
  });
  it("cuenta una solicitud pendiente, que ya reserva la conexión", () => {
    expect(cuentaComoConexion({ estado: "solicitada", aceptada_at: null })).toBe(true);
  });
  it("no cuenta lo rechazado ni lo cancelado antes de ser aceptado", () => {
    expect(cuentaComoConexion({ estado: "rechazada", aceptada_at: null })).toBe(false);
    expect(cuentaComoConexion({ estado: "cancelada", aceptada_at: null })).toBe(false);
  });
});
