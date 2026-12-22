// Estados de un pedido web tal como los ve el cliente. Módulo puro: lo usan la
// pantalla de seguimiento y "Mis pedidos". Son los estados reales del sistema
// (pedidos_web.estado); acá solo se les pone nombre según sea envío o retiro.

export type EstadoPedidoWeb = "nuevo" | "aceptado" | "en_camino" | "listo_para_retirar" | "entregado" | "cancelado";
export type ModalidadPedido = "envio" | "retiro";

export const PASOS_PEDIDO: Record<ModalidadPedido, readonly (readonly [EstadoPedidoWeb, string])[]> = {
  envio: [
    ["nuevo", "Pedido recibido"],
    ["aceptado", "En preparación"],
    ["en_camino", "En camino"],
    ["entregado", "Entregado"],
  ],
  retiro: [
    ["nuevo", "Pedido recibido"],
    ["aceptado", "En preparación"],
    ["listo_para_retirar", "Listo para retirar"],
    ["entregado", "Retirado"],
  ],
};

export function etiquetaEstado(estado: EstadoPedidoWeb, modalidad: ModalidadPedido): string {
  if (estado === "cancelado") return "Cancelado";
  return PASOS_PEDIDO[modalidad].find(([e]) => e === estado)?.[1] ?? "En curso";
}

export const nombreModalidad = (modalidad: ModalidadPedido) =>
  modalidad === "envio" ? "Envío a domicilio" : "Retiro en el local";
