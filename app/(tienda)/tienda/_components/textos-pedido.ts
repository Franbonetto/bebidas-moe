// Textos de envío y pago que se repiten en el carrito, el checkout, el pie de
// página y el seguimiento. Viven acá para que digan siempre lo mismo (pedido
// del usuario, 2026-12-22): el envío no tiene monto fijo, se abona aparte al
// repartidor al momento de la entrega, y el efectivo se paga al repartidor o al retirar.

export const ENVIO_AL_REPARTIDOR = "El envío se abona al repartidor al momento de la entrega.";
export const ENVIO_APARTE = "Se abona aparte";
export const EFECTIVO_AL_REPARTIDOR = "Aboná tu compra en efectivo al repartidor.";
export const EFECTIVO_AL_RETIRAR = "Aboná tu compra en efectivo al retirar.";

export const efectivoSegunModalidad = (modalidad: "envio" | "retiro") =>
  modalidad === "envio" ? EFECTIVO_AL_REPARTIDOR : EFECTIVO_AL_RETIRAR;
