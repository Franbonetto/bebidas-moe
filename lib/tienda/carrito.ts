// Cotización del carrito de la tienda. Función pura: la usa el navegador
// para mostrar el total mientras se arma el carrito y el servidor para
// recalcular el pedido antes de grabarlo -- el servidor es el que manda, lo
// que dice el navegador es solo lo que vio el cliente.
//
// Usa el mismo motor de promociones que el POS (resolverTicketEfectivo):
// combo > cantidad > efectivo > base, gana UNA sola por unidad. Las
// promociones y el precio en efectivo aplican pagando en efectivo en el
// local o al repartidor (decisión del usuario 2026-11-22). Con otro medio
// de pago se paga el precio de lista, que es `totalLista`.

import { resolverTicketEfectivo } from "@/lib/promociones";
import type { CatalogoTienda } from "./tipos";

export type LineaCarrito = { skuId: string; cantidad: number };

export type ItemCotizado = {
  skuId: string;
  cantidad: number;
  // Por unidad, ya con la promo que corresponda, a 2 decimales (como se
  // guarda en pedidos_web_items.precio_unitario).
  precioUnitario: number;
  promocionId: string | null;
  promocionNombre: string | null;
};

export type Cotizacion = {
  items: ItemCotizado[];
  // Total pagando en efectivo (con promos).
  totalEfectivo: number;
  // Total con cualquier otro medio: todo a precio de lista, sin promos.
  totalLista: number;
  // Las mismas líneas a precio de lista, sin promos: lo que se graba en un
  // pedido por transferencia (2026-12-05).
  itemsLista: ItemCotizado[];
  // Cuánto se ahorra pagando en efectivo.
  ahorroEfectivo: number;
  // Cantidad de productos (suma de unidades).
  unidades: number;
  // Nombres de las promociones que se aplicaron.
  promociones: string[];
};

function redondear2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function cotizarCarrito(lineas: LineaCarrito[], catalogo: CatalogoTienda): Cotizacion {
  const skuPorId = new Map(catalogo.skus.map((s) => [s.id, s]));

  // Une líneas repetidas y descarta lo que ya no está en el catálogo.
  const cantidades = new Map<string, number>();
  for (const l of lineas) {
    if (!skuPorId.has(l.skuId) || !(l.cantidad > 0)) continue;
    cantidades.set(l.skuId, (cantidades.get(l.skuId) ?? 0) + Math.floor(l.cantidad));
  }
  const validas: LineaCarrito[] = [...cantidades].map(([skuId, cantidad]) => ({ skuId, cantidad }));

  const tramosPorSku = resolverTicketEfectivo(validas, catalogo.combos, catalogo.promosCantidad, (skuId) => ({
    precioEfectivo: skuPorId.get(skuId)?.precioEfectivo ?? null,
    origen: "manual",
    bajoCosto: false,
  }));

  const items: ItemCotizado[] = [];
  const promociones = new Set<string>();
  let totalEfectivo = 0;

  for (const [skuId, tramos] of tramosPorSku) {
    for (const t of tramos) {
      const precioUnitario = redondear2(t.precioUnitario);
      items.push({
        skuId,
        cantidad: t.cantidad,
        precioUnitario,
        promocionId: t.promocionId,
        promocionNombre: t.promocionNombre,
      });
      totalEfectivo += t.cantidad * precioUnitario;
      if (t.promocionNombre) promociones.add(t.promocionNombre);
    }
  }

  let totalLista = 0;
  let unidades = 0;
  const itemsLista: ItemCotizado[] = [];
  for (const l of validas) {
    const precioLista = redondear2(skuPorId.get(l.skuId)?.precioLista ?? 0);
    totalLista += l.cantidad * (skuPorId.get(l.skuId)?.precioLista ?? 0);
    unidades += l.cantidad;
    itemsLista.push({
      skuId: l.skuId,
      cantidad: l.cantidad,
      precioUnitario: precioLista,
      promocionId: null,
      promocionNombre: null,
    });
  }

  totalEfectivo = redondear2(totalEfectivo);
  totalLista = redondear2(totalLista);

  return {
    items,
    totalEfectivo,
    totalLista,
    itemsLista,
    // Nunca negativo: una excepción de lista puede dejar el efectivo igual.
    ahorroEfectivo: Math.max(0, redondear2(totalLista - totalEfectivo)),
    unidades,
    promociones: [...promociones],
  };
}
