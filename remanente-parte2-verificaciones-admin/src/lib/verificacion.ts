import { queryOptions } from "@tanstack/react-query";

import { listarVerificaciones } from "./verificacion.functions";

export const verificacionesAdminQuery = queryOptions({
  queryKey: ["verificaciones-admin"],
  queryFn: () => listarVerificaciones(),
  retry: false,
});
