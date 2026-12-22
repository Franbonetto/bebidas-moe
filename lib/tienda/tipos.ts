// Tipos de la tienda online (fase 1). Solo tipos: este archivo lo importan
// tanto el servidor como los componentes del navegador, así que no puede
// traer nada de la base ni de variables de entorno.
//
// Lo que cruza al navegador es información pública de venta: nombre, precio,
// si hay o no hay stock. Nunca costos, márgenes ni cantidades exactas.

import type { ComboDef, PromoCantidadDef } from "@/lib/promociones";

// Un tramo de atención: "HH:MM" a "HH:MM", de un día de la semana
// (0 = domingo ... 6 = sábado, igual que Date.getDay()).
export type HorarioTramo = { dia: number; desde: string; hasta: string };

export type SucursalTienda = {
  id: string;
  nombre: string;
  // "olavarria", "laprida": sale del nombre, es la parte de la URL.
  slug: string;
  direccion: string | null;
  esCentral: boolean;
  aceptaPedidos: boolean;
  // null = todavía sin definir: la tienda dice "te confirmamos el costo".
  costoEnvio: number | null;
  horarios: HorarioTramo[];
};

export type SkuTienda = {
  id: string;
  nombre: string;
  marca: string | null;
  // "Pack x6 · 473 ml", "750 ml"
  presentacion: string;
  imagenUrl: string | null;
  // La foto muestra un solo envase entero, sin carteles ni banners al costado:
  // es la que sirve para los accesos por categoría (ver fotos-limpias.json).
  fotoLimpia: boolean;
  // Volumen de una unidad en ml (null si el SKU se mide en gramos o unidades):
  // solo sirve para dibujar los combos con tamaños creíbles.
  volumenMl: number | null;
  categoriaId: string;
  // Lo que sale pagando en efectivo (con el descuento de categoría o el
  // precio en efectivo propio del SKU, si lo tiene).
  precioEfectivo: number;
  // Precio de lista: lo que sale con cualquier otro medio.
  precioLista: number;
  // true = la tarjeta muestra el precio de lista y el descuento en efectivo
  // se avisa en la categoría (hoy: los vinos). El carrito sigue cobrando
  // precioEfectivo pagando con billete.
  mostrarLista: boolean;
  // "unidad" suelta o "pack" (pack, cajón o estuche): sirve para filtrar.
  formato: "unidad" | "pack";
  disponible: boolean;
  // "Quedan pocas unidades": el stock llegó al mínimo que tiene cargado el SKU.
  pocas: boolean;
};

export type CategoriaTienda = {
  id: string;
  nombre: string;
  padreId: string | null;
  // Si la categoría muestra precio de lista: el % de descuento pagando contado
  // efectivo que se avisa en la categoría. null = precios normales (efectivo).
  descuentoEfectivoPct: number | null;
};

export type CatalogoTienda = {
  skus: SkuTienda[];
  // Ids de SKU de más a menos vendidos en esta sucursal (últimos 90 días, ventas
  // reales). Solo el orden: la tienda nunca recibe cantidades. Vacío si todavía
  // no se creó la función ranking_mas_vendidos() o no hay ventas.
  rankingVentas: string[];
  categorias: CategoriaTienda[];
  combos: ComboDef[];
  promosCantidad: PromoCantidadDef[];
};
