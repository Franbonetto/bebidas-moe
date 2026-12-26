// Navegación por categorías de la tienda (solo presentación). La base tiene
// "Vinos tintos", "Vinos blancos", "Vinos rosados" y "Vinos naranjos" como
// categorías propias, con sus precios y descuentos: no se tocan. Acá se las
// agrupa bajo un "Vinos" que existe solo en la pantalla, para navegar como una
// sola categoría con cuatro adentro (pedido del usuario, 2026-12-21).

import type { CategoriaTienda, SkuTienda } from "./tipos";

export const ID_GRUPO_VINOS = "grupo:vinos";

// "Promociones y combos": una categoría que existe solo en la pantalla (pedido del
// usuario, 2026-12-26), la primera de "Todas las categorías". No hay categoría
// en la base: son los combos armados por Moe, agrupados acá por tema o por
// producto. El orden es el que pidió: primero los de Felices Fiestas, después los
// de fernet y después los de vodka; el resto va al final.
export const ID_GRUPO_PROMOS = "grupo:promos";
export const NOMBRE_GRUPO_PROMOS = "Promociones y combos";

export const GRUPOS_PROMOS = [
  { clave: "felices-fiestas", nombre: "Felices Fiestas" },
  { clave: "fernet", nombre: "Fernet" },
  { clave: "vodka", nombre: "Vodka" },
  { clave: "otras", nombre: "Otras promos" },
] as const;

export type ClaveGrupoPromo = (typeof GRUPOS_PROMOS)[number]["clave"];

export const idSubgrupoPromo = (clave: ClaveGrupoPromo) => `promos:${clave}`;

const sinTildes = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

// A qué grupo pertenece un combo: los de Felices Fiestas se reconocen por el nombre
// (es un tema, no un producto); los demás, por la categoría de sus productos. Si un
// combo mezcla fernet y vodka, gana el que va primero en el orden.
export function claveGrupoCombo(nombreCombo: string, categoriasDeSusProductos: string[]): ClaveGrupoPromo {
  if (/felices\s+fiestas/.test(sinTildes(nombreCombo))) return "felices-fiestas";
  const categorias = categoriasDeSusProductos.map(sinTildes);
  if (categorias.some((c) => c.startsWith("fernet"))) return "fernet";
  if (categorias.some((c) => c.startsWith("vodka"))) return "vodka";
  return "otras";
}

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

export function armarCategoriasNavegacion(
  categorias: CategoriaTienda[],
  // Los grupos de combos que tienen algo para pedir hoy (vacío = no se arma "Promociones y combos").
  gruposDePromos: ClaveGrupoPromo[] = [],
): CategoriaTienda[] {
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
  const ordenadas = [...todas].sort(
    (a, b) =>
      prioridad(a.nombre) - prioridad(b.nombre) || tipo(a) - tipo(b) || a.nombre.localeCompare(b.nombre, "es"),
  );
  if (gruposDePromos.length === 0) return ordenadas;

  // "Promociones y combos" va antes que todo, con sus grupos en el orden fijo.
  const raizPromos: CategoriaTienda = {
    id: ID_GRUPO_PROMOS,
    nombre: NOMBRE_GRUPO_PROMOS,
    padreId: null,
    descuentoEfectivoPct: null,
  };
  const hijasPromos: CategoriaTienda[] = GRUPOS_PROMOS.filter((g) => gruposDePromos.includes(g.clave)).map((g) => ({
    id: idSubgrupoPromo(g.clave),
    nombre: g.nombre,
    padreId: ID_GRUPO_PROMOS,
    descuentoEfectivoPct: null,
  }));
  return [raizPromos, ...hijasPromos, ...ordenadas];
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
