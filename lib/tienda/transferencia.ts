// Datos y textos del pago por transferencia de la tienda online (2026-12-05).
//
// Módulo puro (sin acceso a la base ni a variables de entorno): lo usan tanto
// la tienda pública como la bandeja de pedidos del sistema. El alias y el
// titular son datos que ya se le muestran a cualquier cliente que pide pagar
// por transferencia, por eso pueden vivir en el repo (igual que los teléfonos
// de lib/tienda/contacto.ts).

export const DATOS_TRANSFERENCIA = {
  alias: "bebidasmoe",
  titular: "LUCAS MIGUEL TESTA",
} as const;

export type MedioPagoWeb = "efectivo" | "transferencia";
export type PagoEstadoWeb = "no_aplica" | "pendiente" | "solicitado" | "recibido";

// "#0001": así se lo dice el cliente a la empleada y viceversa.
export function numeroPedido(numero: number): string {
  return `#${String(numero).padStart(4, "0")}`;
}

const moneda = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

function lineaItem(it: { cantidad: number; nombre: string; presentacion: string | null }): string {
  return `• ${it.cantidad} × ${it.nombre}${it.presentacion ? ` (${it.presentacion})` : ""}`;
}

// Mensaje que arma la empleada para pedirle la transferencia: ya confirmó que
// hay stock de todo, así que el cliente puede transferir tranquilo.
export function mensajePedirTransferencia(p: {
  nombre: string;
  numero: number;
  items: { cantidad: number; nombre: string; presentacion: string | null }[];
  monto: number;
  conEnvio: boolean;
}): string {
  const lineas = [
    `Hola ${p.nombre.split(" ")[0]}! Te escribimos de Bebidas Moe por tu pedido ${numeroPedido(p.numero)}. Tenemos todo 👍`,
    "",
    ...p.items.map(lineaItem),
    "",
    `Para confirmarlo, transferí ${moneda.format(p.monto)} al alias *${DATOS_TRANSFERENCIA.alias}* (a nombre de ${DATOS_TRANSFERENCIA.titular}).`,
  ];
  if (p.conEnvio) {
    lineas.push("El envío no entra en la transferencia: se paga en efectivo al repartidor cuando te lo lleva.");
  }
  lineas.push("", "Mandanos el comprobante por acá apenas transfieras y lo despachamos.");
  return lineas.join("\n");
}

// "Falta algo": la empleada le avisa al cliente antes de pedirle plata.
export function mensajeFaltaAlgo(p: { nombre: string; numero: number }): string {
  return `Hola ${p.nombre.split(" ")[0]}! Te escribimos de Bebidas Moe por tu pedido ${numeroPedido(p.numero)}. Nos quedamos sin stock de un producto de tu pedido. ¿Querés que lo reemplacemos por otro o seguimos sin él?`;
}

export function mensajeConsultaPedido(p: { nombre: string; numero: number }): string {
  return `Hola ${p.nombre.split(" ")[0]}! Te escribimos de Bebidas Moe por tu pedido ${numeroPedido(p.numero)}.`;
}

// Lo que escribe el cliente desde la página de seguimiento, con el texto que
// pidió el dueño.
export function mensajeComprobante(numero: number): string {
  return `Hola Bebidas Moe te envio el comprobante del pedido ${numeroPedido(numero)}`;
}
