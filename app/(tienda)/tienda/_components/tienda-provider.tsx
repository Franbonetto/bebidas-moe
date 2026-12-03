"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { cotizarCarrito, type Cotizacion, type LineaCarrito } from "@/lib/tienda/carrito";
import type { CatalogoTienda, SkuTienda, SucursalTienda } from "@/lib/tienda/tipos";

// Estado compartido de la tienda de UNA sucursal: el catálogo que cargó el
// servidor y el carrito del cliente. El carrito vive en el navegador
// (localStorage, uno por sucursal: precios y stock son distintos en cada una)
// hasta que confirma el pedido; recién ahí lo recibe el servidor, que lo
// recotiza.

type Contexto = {
  sucursal: SucursalTienda;
  catalogo: CatalogoTienda;
  skuPorId: Map<string, SkuTienda>;
  lineas: LineaCarrito[];
  cotizacion: Cotizacion;
  cantidadDe: (skuId: string) => number;
  cambiar: (skuId: string, delta: number) => void;
  fijar: (skuId: string, cantidad: number) => void;
  vaciar: () => void;
  carritoAbierto: boolean;
  setCarritoAbierto: (abierto: boolean) => void;
  // Lo que se escribe en el buscador del encabezado: el catálogo lo lee para
  // filtrar. Es estado de pantalla, no se guarda.
  busqueda: string;
  setBusqueda: (texto: string) => void;
  // false hasta que el navegador leyó el carrito guardado: evita mostrar
  // "$0" un instante y que servidor y navegador dibujen cosas distintas.
  hidratado: boolean;
};

const TiendaContext = createContext<Contexto | null>(null);

export function useTienda(): Contexto {
  const ctx = useContext(TiendaContext);
  if (!ctx) throw new Error("useTienda se usa dentro de <TiendaProvider>");
  return ctx;
}

// Tope de cordura por línea en pantalla; el stock real lo valida el servidor.
const MAX_POR_LINEA = 99;

// ---------------------------------------------------------------------------
// Almacenamiento del carrito. Es una fuente externa (el navegador), así que se
// lee con useSyncExternalStore. Si localStorage no está disponible (ventana
// privada, bloqueado), el carrito vive en memoria mientras dure la pestaña.
// ---------------------------------------------------------------------------

const memoria = new Map<string, string>();
const oyentes = new Set<() => void>();

function suscribir(avisar: () => void) {
  oyentes.add(avisar);
  window.addEventListener("storage", avisar);
  return () => {
    oyentes.delete(avisar);
    window.removeEventListener("storage", avisar);
  };
}

function leerCrudo(clave: string): string {
  try {
    return localStorage.getItem(clave) ?? memoria.get(clave) ?? "[]";
  } catch {
    return memoria.get(clave) ?? "[]";
  }
}

function escribir(clave: string, lineas: LineaCarrito[]) {
  const texto = JSON.stringify(lineas);
  memoria.set(clave, texto);
  try {
    localStorage.setItem(clave, texto);
  } catch {
    // Sin localStorage queda solo en memoria. No es un error.
  }
  oyentes.forEach((avisar) => avisar());
}

function interpretar(crudo: string, skuPorId: Map<string, SkuTienda>): LineaCarrito[] {
  try {
    const datos = JSON.parse(crudo);
    if (!Array.isArray(datos)) return [];
    // Se descarta lo que ya no está en el catálogo (un producto que se sacó
    // o que perdió el precio desde la última visita).
    return datos.filter(
      (l): l is LineaCarrito =>
        typeof l?.skuId === "string" && Number.isInteger(l.cantidad) && l.cantidad > 0 && skuPorId.has(l.skuId),
    );
  } catch {
    return [];
  }
}

export function TiendaProvider({
  sucursal,
  catalogo,
  children,
}: {
  sucursal: SucursalTienda;
  catalogo: CatalogoTienda;
  children: ReactNode;
}) {
  const clave = `moe-carrito-${sucursal.slug}`;
  const [carritoAbierto, setCarritoAbierto] = useState(false);
  const [busqueda, setBusqueda] = useState("");

  const skuPorId = useMemo(() => new Map(catalogo.skus.map((s) => [s.id, s])), [catalogo.skus]);

  // null en el servidor: todavía no se leyó el almacenamiento del navegador.
  const crudo = useSyncExternalStore<string | null>(
    suscribir,
    () => leerCrudo(clave),
    () => null,
  );
  const hidratado = crudo !== null;
  const lineas = useMemo(() => (crudo === null ? [] : interpretar(crudo, skuPorId)), [crudo, skuPorId]);

  // Las acciones leen el carrito en el momento de ejecutarse (no del render),
  // así dos toques seguidos no pisan uno al otro.
  const fijar = useCallback(
    (skuId: string, cantidad: number) => {
      const n = Math.max(0, Math.min(MAX_POR_LINEA, Math.floor(cantidad)));
      const sin = interpretar(leerCrudo(clave), skuPorId).filter((l) => l.skuId !== skuId);
      escribir(clave, n > 0 ? [...sin, { skuId, cantidad: n }] : sin);
    },
    [clave, skuPorId],
  );

  const cambiar = useCallback(
    (skuId: string, delta: number) => {
      const actuales = interpretar(leerCrudo(clave), skuPorId);
      const actual = actuales.find((l) => l.skuId === skuId)?.cantidad ?? 0;
      const n = Math.max(0, Math.min(MAX_POR_LINEA, actual + delta));
      const sin = actuales.filter((l) => l.skuId !== skuId);
      escribir(clave, n > 0 ? [...sin, { skuId, cantidad: n }] : sin);
    },
    [clave, skuPorId],
  );

  const vaciar = useCallback(() => escribir(clave, []), [clave]);

  const cotizacion = useMemo(() => cotizarCarrito(lineas, catalogo), [lineas, catalogo]);

  const cantidadDe = useCallback(
    (skuId: string) => lineas.find((l) => l.skuId === skuId)?.cantidad ?? 0,
    [lineas],
  );

  const valor = useMemo<Contexto>(
    () => ({
      sucursal,
      catalogo,
      skuPorId,
      lineas,
      cotizacion,
      cantidadDe,
      cambiar,
      fijar,
      vaciar,
      carritoAbierto,
      setCarritoAbierto,
      busqueda,
      setBusqueda,
      hidratado,
    }),
    [
      sucursal,
      catalogo,
      skuPorId,
      lineas,
      cotizacion,
      cantidadDe,
      cambiar,
      fijar,
      vaciar,
      carritoAbierto,
      busqueda,
      hidratado,
    ],
  );

  return <TiendaContext.Provider value={valor}>{children}</TiendaContext.Provider>;
}
