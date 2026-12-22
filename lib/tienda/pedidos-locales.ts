// Referencias a los pedidos hechos desde este dispositivo, para volver a
// consultarlos aunque se cierre el navegador. Módulo de navegador (sin base).
//
// Se guarda solo lo necesario para llegar al seguimiento: el código del pedido
// (16 caracteres al azar, es la llave del link seguro), el número, la sucursal y
// la fecha. Nunca nombre, teléfono ni dirección. Si localStorage no está
// disponible (ventana privada), queda en memoria mientras dure la pestaña. El
// almacenamiento local es una comodidad: el link de seguimiento y la búsqueda por
// número y teléfono funcionan sin él.

export type PedidoLocal = {
  codigo: string;
  numero: number | null;
  sucursal: string;
  creadoEn: string;
};

const CLAVE = "moe-pedidos";
const MAX_GUARDADOS = 12;
const CODIGO = /^[0-9a-f]{16}$/;

let memoria: string | null = null;
const oyentes = new Set<() => void>();

export function suscribirPedidosLocales(avisar: () => void) {
  oyentes.add(avisar);
  window.addEventListener("storage", avisar);
  return () => {
    oyentes.delete(avisar);
    window.removeEventListener("storage", avisar);
  };
}

// El texto crudo es el "snapshot" estable para useSyncExternalStore.
export function leerPedidosLocalesCrudo(): string {
  try {
    return localStorage.getItem(CLAVE) ?? memoria ?? "[]";
  } catch {
    return memoria ?? "[]";
  }
}

export function interpretarPedidosLocales(crudo: string): PedidoLocal[] {
  try {
    const datos = JSON.parse(crudo);
    if (!Array.isArray(datos)) return [];
    return datos
      .filter(
        (p): p is PedidoLocal =>
          typeof p?.codigo === "string" &&
          CODIGO.test(p.codigo) &&
          typeof p.sucursal === "string" &&
          typeof p.creadoEn === "string",
      )
      .map((p) => ({ ...p, numero: Number.isFinite(p.numero) ? p.numero : null }));
  } catch {
    return [];
  }
}

function escribir(pedidos: PedidoLocal[]) {
  const texto = JSON.stringify(pedidos.slice(0, MAX_GUARDADOS));
  memoria = texto;
  try {
    localStorage.setItem(CLAVE, texto);
  } catch {
    // Sin localStorage queda en memoria. No es un error.
  }
  oyentes.forEach((avisar) => avisar());
}

// Si el pedido ya estaba, se actualiza (por ejemplo, para completar el número).
export function guardarPedidoLocal(pedido: PedidoLocal) {
  if (!CODIGO.test(pedido.codigo)) return;
  const actuales = interpretarPedidosLocales(leerPedidosLocalesCrudo());
  const previo = actuales.find((p) => p.codigo === pedido.codigo);
  const nuevo = { ...pedido, numero: pedido.numero ?? previo?.numero ?? null };
  if (previo && previo.numero === nuevo.numero && previo.sucursal === nuevo.sucursal) return;
  escribir([nuevo, ...actuales.filter((p) => p.codigo !== pedido.codigo)]);
}

export function olvidarPedidoLocal(codigo: string) {
  escribir(interpretarPedidosLocales(leerPedidosLocalesCrudo()).filter((p) => p.codigo !== codigo));
}
