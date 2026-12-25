# Parte 2 · Pantalla de admin "Verificaciones" (empresas y SUNAT)

Requiere la **parte 1** (columnas de verificación en la tabla `empresas`), que ya está aplicada en la base.
No toca la base de datos. Hoy NO bloquea a nadie: eso es la parte 3.

## Archivos nuevos (cópialos a sus rutas)
- `src/lib/verificacion-reglas.ts` (estados, esquema de validación, chequeo del dígito verificador del RUC)
- `src/lib/verificacion-reglas.test.ts`
- `src/lib/verificacion.functions.ts` (funciones de servidor, solo admin)
- `src/lib/verificacion.ts` (consulta de datos)
- `src/components/admin/VerificarEmpresas.tsx` (la pantalla)

## Único archivo existente que debes editar a mano: `src/routes/_authenticated/panel/admin.tsx`
1. Junto a los demás `import`, agrega:
```tsx
import { VerificarEmpresas } from "@/components/admin/VerificarEmpresas";
```
2. Justo ANTES de la sección de planes (`<section className="mt-14" aria-labelledby="planes-empresas">`), pega:
```tsx
      <section className="mt-14" aria-labelledby="verificar-empresas">
        <h2 id="verificar-empresas" className="font-display text-2xl text-primary-deep">Verificación de empresas</h2>
        <p className="measure mt-2 text-muted-foreground">Revisa el RUC de cada empresa en SUNAT y apruébala o recházala con un motivo.</p>
        <VerificarEmpresas />
      </section>
```

## Cómo probarlo
1. Entra con una cuenta admin > Admin > "Verificación de empresas".
2. Las 4 empresas existentes aparecen como Pendientes.
3. Una admin no puede verificar su propia empresa (otra persona del equipo debe hacerlo).
4. Rechazar exige un motivo de al menos 5 caracteres.

## Notas
- El chequeo del dígito verificador es sin conexión: si falla, el RUC no existe; si pasa, hay que confirmarlo igual en SUNAT.
- No pude compilar ni probar la pantalla. Solo comprobé la sintaxis. Corre `npm test` y `npm run build`.
- Los componentes `Button` y `Badge` y la función `fechaLima` los tomé de cómo ya los usa tu código; si alguna importación falla, avísame el error.
