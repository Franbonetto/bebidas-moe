// Freno en memoria para las consultas de pedidos. Módulo puro.
//
// Es la red de seguridad: el freno de verdad vive en la base
// (tienda_consulta_permitida(), ver la migración 20261222100000) porque
// sobrevive a los reinicios y vale para todas las instancias del servidor. Esto
// solo se usa si esa función todavía no existe o falla: cada instancia lleva su
// propia cuenta, así que frena bastante menos, pero nunca deja la consulta
// abierta de par en par.

const intentos = new Map<string, number[]>();
const MAX_CLAVES = 5000;
const MAX_VENTANA_MS = 2 * 60 * 60 * 1000;

export function permitirEnMemoria(clave: string, max: number, ventanaMs: number, ahora = Date.now()): boolean {
  const recientes = (intentos.get(clave) ?? []).filter((t) => t > ahora - ventanaMs);
  if (recientes.length >= max) {
    intentos.set(clave, recientes);
    return false;
  }
  recientes.push(ahora);
  intentos.set(clave, recientes);

  if (intentos.size > MAX_CLAVES) {
    for (const [k, v] of intentos) {
      if (v[v.length - 1] <= ahora - MAX_VENTANA_MS) intentos.delete(k);
    }
  }
  return true;
}
