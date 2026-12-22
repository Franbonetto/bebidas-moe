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

// Los cuatro tipos de vino van siempre en este orden (pedido del usuario,
// 2026-12-22), no alfabético: tintos, blancos, rosados, naranjos. Un tipo que no
// esté en la lista (si algún día aparece "espumantes") va al final.
const ORDEN_VINOS = ["tinto", "blanco", "rosado", "naranjo"];

export function ordenTipoVino(nombre: string): number {
  const n = nombre.toLowerCase();
  const i = ORDEN_VINOS.findIndex((t) => n.includes(t));
  return i < 0 ? ORDEN_VINOS.length : i;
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
  // El grupo "Vinos" queda antes que sus hijos y estos, en el orden fijo de los tipos.
  const tipo = (c: CategoriaTienda) => (c.padreId === ID_GRUPO_VINOS ? ordenTipoVino(c.nombre) : -1);
  return [...todas].sort(
    (a, b) =>
      prioridad(a.nombre) - prioridad(b.nombre) || tipo(a) - tipo(b) || a.nombre.localeCompare(b.nombre, "es"),
  );
}

// Etiqueta "N% OFF en efectivo" de las tarjetas (pedido del usuario, 2026-12-22):
// las tarjetas muestran siempre el precio de lista y, a los que tienen descuento
// pagando con billete, les agregan esta etiqueta. El carrito cobra el precio con
// descuento al elegir efectivo.
//  - Solo si el descuento pesa (2% o más): unos pesos de diferencia no son un
//    argumento (mismo criterio que el "Ahorrás" de los combos).
//  - El porcentaje es el de la categoría (el que anuncia el sistema: 10% en
//    vinos y tabaquería) cuando el precio en efectivo lo cumple con hasta 1,5
//    puntos de margen (el efectivo se redondea a pesos y un 10% sale 9,4%); si el
//    SKU tiene un efectivo cargado a mano, se muestra su porcentaje real.
const DESCUENTO_MINIMO_ETIQUETA = 2;

export function descuentoEfectivoEtiqueta(
  precioLista: number,
  precioEfectivo: number,
  pctCategoria: number | null | undefined,
): number | null {
  if (precioLista <= 0 || precioEfectivo >= precioLista) return null;
  const real = (1 - precioEfectivo / precioLista) * 100;
  if (real < DESCUENTO_MINIMO_ETIQUETA) return null;
  const declarado = Number(pctCategoria);
  if (declarado > 0 && Math.abs(real - declarado) <= 1.5) return declarado;
  return Math.round(real);
}

// Precio que se muestra en la tarjeta y con el que se filtra: el de lista, siempre.
export const precioVisible = (s: SkuTienda) => s.precioLista;

// Busca una categoría raíz por nombre (sin tildes ni mayúsculas): "Cerveza", "Fernet".
export function buscarRaiz(categorias: CategoriaTienda[], nombre: string): CategoriaTienda | undefined {
  const limpio = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  return categorias.find((c) => c.padreId == null && limpio(c.nombre) === limpio(nombre));
}
