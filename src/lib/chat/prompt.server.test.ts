import { describe, expect, it } from "vitest";

import { SYSTEM_PROMPT, SYSTEM_PROMPT_PUBLICO } from "./prompt.server";

describe("prompt del asistente", () => {
  it("responde a las bromas en lugar de ignorarlas", () => {
    expect(SYSTEM_PROMPT).toContain("Si la persona bromea");
    expect(SYSTEM_PROMPT).toContain("CHARLA LIGERA");
  });

  it("responde las preguntas simples y vuelve a Remanente", () => {
    expect(SYSTEM_PROMPT).toContain("PREGUNTAS GENERALES");
    expect(SYSTEM_PROMPT).toContain("cuánto es 1+1");
    expect(SYSTEM_PROMPT).toMatch(/nunca digas "no es lo mío"/);
    expect(SYSTEM_PROMPT).not.toMatch(/no es lo tuyo/);
  });

  it("sigue prohibiendo el humor en temas serios", () => {
    expect(SYSTEM_PROMPT).toContain("CUÁNDO NO USAR HUMOR");
    expect(SYSTEM_PROMPT).toMatch(/dinero o pagos/);
    expect(SYSTEM_PROMPT).toMatch(/estafa/);
  });

  it("conserva las reglas de seguridad y el aviso de que no es persona", () => {
    expect(SYSTEM_PROMPT).toMatch(/NO es una certificación ambiental oficial/);
    expect(SYSTEM_PROMPT).toMatch(/asistente automático/);
    expect(SYSTEM_PROMPT).toMatch(/contraseñas/);
  });

  it("el asistente público hereda el prompt base y añade su contexto", () => {
    expect(SYSTEM_PROMPT_PUBLICO.startsWith(SYSTEM_PROMPT)).toBe(true);
    expect(SYSTEM_PROMPT_PUBLICO).toContain("no ha iniciado sesión");
  });
});
