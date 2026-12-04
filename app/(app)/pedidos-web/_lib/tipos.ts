// Tipos de la bandeja de pedidos web (tienda online, fase 2).

import type { MedioPagoWeb, PagoEstadoWeb } from "@/lib/tienda/transferencia";

export type { MedioPagoWeb, PagoEstadoWeb };

// Pestañas de la bandeja (2026-12-05): cada una es "lo que me toca hacer ahora".
export type VistaPedidosWeb = "por_contactar" | "esperando_pago" | "a_preparar" | "en_camino" | "terminados";

export const VISTAS_ACTIVAS: { valor: Exclude<VistaPedidosWeb, "terminados">; etiqueta: string }[] = [
  { valor: "por_contactar", etiqueta: "Por contactar" },
  { valor: "esperando_pago", etiqueta: "Esperando pago" },
  { valor: "a_preparar", etiqueta: "A preparar" },
  { valor: "en_camino", etiqueta: "En camino" },
];

// En qué pestaña vive un pedido activo.
export function vistaDePedido(p: {
  estado: EstadoPedidoWeb;
  pagoEstado: PagoEstadoWeb;
}): Exclude<VistaPedidosWeb, "terminados"> | null {
  if (p.estado === "nuevo") return p.pagoEstado === "solicitado" ? "esperando_pago" : "por_contactar";
  if (p.estado === "aceptado" || p.estado === "listo_para_retirar") return "a_preparar";
  if (p.estado === "en_camino") return "en_camino";
  return null;
}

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
  medioPago: MedioPagoWeb;
  pagoEstado: PagoEstadoWeb;
  // Lo que se le pidió transferir (null hasta que se pide).
  montoTransferencia: number | null;
  pagoSolicitadoEn: string | null;
  // Solo efectivo: con cuánto va a pagar (para llevar vuelto). Opcional.
  pagaCon: number | null;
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
  medioPago: MedioPagoWeb;
  // Solo efectivo: con cuánto va a pagar. Se muestra para llevar el vuelto.
  pagaCon: number | null;
  lineas: { skuId: string; cantidad: number }[];
};
