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

// Horario de un día puntual (fin de año, feriado) que reemplaza al de la semana: la
// fecha es la de Argentina, "AAAA-MM-DD". Sin tramos = cerrado todo el día.
export type HorarioEspecial = { fecha: string; tramos: { desde: string; hasta: string }[] };

export type SucursalTienda = {
  id: string;
  nombre: string;
  // "olavarria", "laprida": sale del nombre, es la parte de la URL.
  slug: string;
  direccion: string | null;
  esCentral: boolean;
  aceptaPedidos: boolean;
  // Ya no se muestra en la tienda (2026-12-22): el envío se abona aparte, al repartidor, y no entra en ningún total.
  costoEnvio: number | null;
  horarios: HorarioTramo[];
  horariosEspeciales: HorarioEspecial[];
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
  // precio en efectivo propio del SKU, si lo tiene). Lo cobra el carrito al
  // elegir efectivo; las tarjetas no lo muestran.
  precioEfectivo: number;
  // Precio de lista: el que muestran las tarjetas y lo que sale con cualquier otro medio.
  precioLista: number;
  // Etiqueta "N% OFF en efectivo" de la tarjeta (null = sin etiqueta): el descuento
  // de pagar con billete, solo si pesa (2% o más). Ver descuentoEfectivoEtiqueta().
  descuentoEfectivoPct: number | null;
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
  // Si la categoría avisa su descuento (hoy: los vinos): el % pagando contado
  // efectivo que se muestra arriba de la lista. null = sin aviso de categoría.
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
