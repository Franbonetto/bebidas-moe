"use server";

import { crearPedidoWeb } from "@/lib/tienda/pedidos";

// Puerta del formulario de checkout. Toda la validación y el recálculo de
// precios están en crearPedidoWeb(): esta acción solo lo expone al navegador.
// Es pública (la tienda no tiene sesión), así que nada de lo que llega acá
// se da por bueno.
export async function confirmarPedidoWeb(entrada: Parameters<typeof crearPedidoWeb>[0]) {
  return crearPedidoWeb(entrada);
}
