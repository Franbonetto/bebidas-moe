// Arma los combos y las promociones por cantidad de una sucursal a partir de
// las filas de `promociones`. Es el bloque que vivía dentro de
// app/(app)/vender/_lib/cargar-datos-venta.ts, movido acá SIN cambiar la
// cuenta para que el POS y la tienda online usen exactamente el mismo
// reparto de un combo (si cada uno tuviera su copia, tarde o temprano el
// precio de la web y el del mostrador se despegarían).
//
// Sigue siendo una función pura: no toca la base ni depende de React.

import type { ComboDef, PromoCantidadDef } from "@/lib/promociones";

export type PromocionFila = {
  id: string;
  nombre: string;
  tipo: string;
  prioridad: number;
  vigente_desde: string | null;
  vigente_hasta: string | null;
  promocion_items: { sku_id: string; cantidad_requerida: number }[] | null;
  promocion_precios: { sucursal_id: string; precio_total: number }[] | null;
};

export function armarPromociones(opciones: {
  promociones: PromocionFila[];
  sucursalId: string;
  // "AAAA-MM-DD" del día en Argentina (fechaOperativa()).
  hoy: string;
  // Precio de lista de cada SKU en esta sucursal: la base sobre la que se
  // reparte el total de un combo.
  listaPorSku: Map<string, number>;
  // Costo de referencia por SKU. Solo sirve para el aviso "precio bajo el
  // costo". La tienda pública pasa un mapa vacío: nunca carga costos.
  costoReferenciaPorSku: Map<string, number | null>;
}): { combos: ComboDef[]; promosCantidad: PromoCantidadDef[] } {
  const { sucursalId, hoy, listaPorSku, costoReferenciaPorSku } = opciones;

  function bajoCostoPromo(skuId: string, precioPromocional: number, cantidadRequerida: number) {
    const costo = costoReferenciaPorSku.get(skuId) ?? null;
    if (costo == null) return false;
    return precioPromocional / cantidadRequerida < costo;
  }

  const promocionesVigentes = opciones.promociones.filter(
    (p) =>
      (p.vigente_desde == null || p.vigente_desde <= hoy) &&
      (p.vigente_hasta == null || p.vigente_hasta >= hoy),
  );

  // El precio de una promo es el TOTAL que paga el cliente, y es por
  // sucursal (20261010090000_promocion_precio_total.sql). Si no hay fila
  // para esta sucursal, la promo no corre acá.
  const totalPorPromo = new Map<string, number>();
  for (const p of promocionesVigentes) {
    const fila = (p.promocion_precios ?? []).find((f) => f.sucursal_id === sucursalId);
    if (fila) totalPorPromo.set(p.id, fila.precio_total);
  }

  const conPrecio = promocionesVigentes.filter((p) => totalPorPromo.has(p.id));

  const combos: ComboDef[] = conPrecio
    .filter((p) => p.tipo === "combo")
    .map((p) => {
      const items = p.promocion_items ?? [];
      const total = totalPorPromo.get(p.id) ?? 0;

      // Reparto proporcional al precio de lista de cada producto: mantiene
      // el peso relativo de cada uno dentro del combo, así el aviso de
      // "precio bajo el costo" sigue teniendo sentido línea por línea. Es
      // una cuenta interna -- el ticket muestra el nombre de la promo y el
      // total, no este desglose.
      const listaTotal = items.reduce(
        (acc, it) => acc + (listaPorSku.get(it.sku_id) ?? 0) * it.cantidad_requerida,
        0,
      );

      return {
        id: p.id,
        nombre: p.nombre,
        prioridad: p.prioridad,
        items: items.map((it, i) => {
          const pesoLista = (listaPorSku.get(it.sku_id) ?? 0) * it.cantidad_requerida;
          // Sin precios de lista cargados no hay proporción posible: se
          // reparte en partes iguales, que es lo menos sorprendente.
          const porcion =
            listaTotal > 0 ? (total * pesoLista) / listaTotal : total / Math.max(items.length, 1);
          // El redondeo se acumula en la última línea para que la suma dé
          // exactamente el total que se cargó, ni un peso más ni uno menos.
          const precioItem =
            i === items.length - 1
              ? total -
                items.slice(0, -1).reduce((acc, otro) => {
                  const peso = (listaPorSku.get(otro.sku_id) ?? 0) * otro.cantidad_requerida;
                  const parte =
                    listaTotal > 0
                      ? (total * peso) / listaTotal
                      : total / Math.max(items.length, 1);
                  return acc + Math.round(parte * 100) / 100;
                }, 0)
              : Math.round(porcion * 100) / 100;

          return {
            skuId: it.sku_id,
            cantidadRequerida: it.cantidad_requerida,
            precioPromocional: precioItem,
            bajoCosto: bajoCostoPromo(it.sku_id, precioItem, it.cantidad_requerida),
          };
        }),
      };
    });

  // En un 2x no hay nada que repartir: el total ES el precio de ese SKU por
  // la cantidad del combo.
  const promosCantidad: PromoCantidadDef[] = conPrecio
    .filter((p) => p.tipo === "cantidad" && (p.promocion_items ?? []).length === 1)
    .map((p) => {
      const total = totalPorPromo.get(p.id) ?? 0;
      const item = (p.promocion_items ?? [])[0];
      return {
        id: p.id,
        nombre: p.nombre,
        skuId: item.sku_id,
        cantidadRequerida: item.cantidad_requerida,
        precioPromocional: total,
        bajoCosto: bajoCostoPromo(item.sku_id, total, item.cantidad_requerida),
      };
    });

  return { combos, promosCantidad };
}
