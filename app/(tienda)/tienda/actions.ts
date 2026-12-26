"use server";

import { headers } from "next/headers";
import {
  consultarPedidoPorDato,
  crearPedidoWeb,
  resumenPedidosPorCodigos,
} from "@/lib/tienda/pedidos";

// Puerta del formulario de checkout. Toda la validación y el recálculo de
// precios están en crearPedidoWeb(): esta acción solo lo expone al navegador.
// Es pública (la tienda no tiene sesión), así que nada de lo que llega acá
// se da por bueno.
export async function confirmarPedidoWeb(entrada: Parameters<typeof crearPedidoWeb>[0]) {
  return crearPedidoWeb(entrada);
}

// Dirección del cliente, para frenar consultas repetidas. En Vercel el primer
// valor de x-forwarded-for lo pone la plataforma, no el navegador.
async function ipDelCliente(): Promise<string> {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "desconocida").trim();
}

// "Mis pedidos": buscar un pedido por su número O por el teléfono de la compra (un solo
// campo). Devuelve solo el estado, nunca datos personales.
export async function buscarPedidoWeb(entrada: { dato: string; trampa?: string }) {
  return consultarPedidoPorDato({
    dato: String(entrada?.dato ?? ""),
    trampa: typeof entrada?.trampa === "string" ? entrada.trampa : "",
    ip: await ipDelCliente(),
  });
}

// "Mis pedidos": estado de los pedidos cuyos códigos guarda este dispositivo.
export async function pedidosDeEsteDispositivo(codigos: string[]) {
  return resumenPedidosPorCodigos(codigos, await ipDelCliente());
}
