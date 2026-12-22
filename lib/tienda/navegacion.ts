// Navegación por categorías de la tienda (solo presentación). La base tiene
// "Vinos tintos", "Vinos blancos", "Vinos rosados" y "Vinos naranjos" como
// categorías propias, con sus precios y descuentos: no se tocan. Acá se las
// agrupa bajo un "Vinos" que existe solo en la pantalla, para navegar como una
// sola categoría con cuatro adentro (pedido del usuario, 2026-12-21).

import type { CategoriaTienda, SkuTienda } from "./tipos";

export const ID_GRUPO_VINOS = "grupo:vinos";

export const esCategoriaDeVino = (nombre: string) => /^vinos\b/i.test(nombre.trim());

// Orden de los chips: lo que más se busca primero, el resto alfabético.
const ORDEN_PRIORITARIO = ["cerveza", "vinos", "fernet", "gin", "gaseosas"];

function prioridad(nombre: string): number {
  const i = ORDEN_PRIORITARIO.findIndex((p) => nombre.toLowerCase().startsWith(p));
  return i < 0 ? ORDEN_PRIORITARIO.length : i;
}

// Las que se muestran siempre como chip en la barra fija; el resto se elige desde "Todas las categorías".
export const esCategoriaPrioritaria = (nombre: string) => prioridad(nombre) < ORDEN_PRIORITARIO.length;

export function armarCategoriasNavegacion(categorias: CategoriaTienda[]): CategoriaTienda[] {
  const vinos = categorias.filter((c) => c.padreId == null && esCategoriaDeVino(c.nombre));
  let todas = categorias;
  if (vinos.length > 0) {
    const pcts = new Set(vinos.map((c) => c.descuentoEfectivoPct));
    const grupo: CategoriaTienda = {
      id: ID_GRUPO_VINOS,
      nombre: "Vinos",
      padreId: null,
      // El aviso del grupo solo si los cuatro tipos tienen el mismo descuento.
      descuentoEfectivoPct: pcts.size === 1 ? ([...pcts][0] ?? null) : null,
    };
    const ids = new Set(vinos.map((c) => c.id));
    todas = [grupo, ...categorias.map((c) => (ids.has(c.id) ? { ...c, padreId: ID_GRUPO_VINOS } : c))];
  }
  return [...todas].sort(
    (a, b) => prioridad(a.nombre) - prioridad(b.nombre) || a.nombre.localeCompare(b.nombre, "es"),
  );
}

// Precio que se muestra en la tarjeta: los vinos van a precio de lista (el
// descuento por contado efectivo se avisa en la categoría), el resto en efectivo.
export const precioVisible = (s: SkuTienda) => (s.mostrarLista ? s.precioLista : s.precioEfectivo);

// Busca una categoría raíz por nombre (sin tildes ni mayúsculas): "Cerveza", "Fernet".
export function buscarRaiz(categorias: CategoriaTienda[], nombre: string): CategoriaTienda | undefined {
  const limpio = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  return categorias.find((c) => c.padreId == null && limpio(c.nombre) === limpio(nombre));
}
