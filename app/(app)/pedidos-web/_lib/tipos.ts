// Tipos de la bandeja de pedidos web (tienda online, fase 2).

export type EstadoPedidoWeb =
  | "nuevo"
  | "aceptado"
  | "en_camino"
  | "listo_para_retirar"
  | "entregado"
  | "cancelado";

export const ESTADO_LABEL: Record<EstadoPedidoWeb, string> = {
  nuevo: "Nuevo",
  aceptado: "Aceptado",
  en_camino: "En camino",
  listo_para_retirar: "Listo para retirar",
  entregado: "Entregado",
  cancelado: "Cancelado",
};

// Colores universales suaves (docs/identidad-visual.md): azul = en tránsito,
// amarillo = atención, verde = OK, rojo = error.
export const ESTADO_BADGE: Record<EstadoPedidoWeb, string> = {
  nuevo: "bg-warn-bg text-warn",
  aceptado: "bg-info-bg text-info",
  en_camino: "bg-info-bg text-info",
  listo_para_retirar: "bg-info-bg text-info",
  entregado: "bg-ok-bg text-ok",
  cancelado: "bg-err-bg text-err",
};

export type PedidoWebFila = {
  id: string;
  numero: number;
  estado: EstadoPedidoWeb;
  modalidad: "envio" | "retiro";
  creadoEn: string;
  programadoPara: string | null;
  nombre: string;
  telefono: string;
  direccion: string | null;
  notas: string | null;
  subtotal: number;
  // null = el envío todavía no tiene costo definido ("a confirmar").
  costoEnvio: number | null;
  canceladoMotivo: string | null;
  sucursalId: string;
  items: { cantidad: number; nombre: string; presentacion: string | null; promocionNombre: string | null }[];
};

// Lo que el POS necesita para cargar un pedido web en un ticket. Solo las
// líneas por SKU: los precios los recalcula el POS con su propio motor, que
// es la fuente de verdad (el total de la web es de referencia).
export type PedidoWebPos = {
  id: string;
  numero: number;
  nombre: string;
  telefono: string;
  direccion: string | null;
  notas: string | null;
  modalidad: "envio" | "retiro";
  // Lo que vio el cliente en la web (productos, sin envío).
  totalWeb: number;
  lineas: { skuId: string; cantidad: number }[];
};
