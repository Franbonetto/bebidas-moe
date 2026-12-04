"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { EstadoPedidoWeb } from "./_lib/tipos";

// Cambia el estado de un pedido web (aceptar, listo para retirar, entregado,
// cancelar). Las reglas -- qué pasos se permiten, quién puede, que cancelar
// pida motivo -- viven en cambiar_estado_pedido_web(); esto solo la llama.
// Ninguna de estas acciones toca stock: eso lo hace el cobro en el POS.
export async function cambiarEstadoPedidoWeb(
  pedidoId: string,
  estado: EstadoPedidoWeb,
  motivo?: string,
): Promise<{ error: string } | { ok: true }> {
  const supabase = await createClient();

  const { error } = await supabase.rpc("cambiar_estado_pedido_web", {
    p_pedido_id: pedidoId,
    p_estado: estado,
    p_motivo: motivo?.trim() || null,
  });

  if (error) return { error: error.message };

  revalidatePath("/pedidos-web");
  return { ok: true };
}

// La empleada ya confirmó que hay stock de todo y le pide la transferencia al
// cliente (el WhatsApp lo abre la pantalla). Las reglas viven en
// solicitar_transferencia_pedido_web(). Se puede repetir para corregir el monto.
export async function solicitarTransferenciaPedidoWeb(
  pedidoId: string,
  monto: number,
): Promise<{ error: string } | { ok: true }> {
  if (!Number.isFinite(monto) || monto <= 0) return { error: "Poné el monto a transferir." };
  const supabase = await createClient();

  const { error } = await supabase.rpc("solicitar_transferencia_pedido_web", {
    p_pedido_id: pedidoId,
    p_monto: monto,
  });
  if (error) return { error: error.message };

  revalidatePath("/pedidos-web");
  return { ok: true };
}

// Verificó que la plata entró: deja quién y cuándo y acepta el pedido.
export async function confirmarPagoPedidoWeb(pedidoId: string): Promise<{ error: string } | { ok: true }> {
  const supabase = await createClient();

  const { error } = await supabase.rpc("confirmar_pago_pedido_web", { p_pedido_id: pedidoId });
  if (error) return { error: error.message };

  revalidatePath("/pedidos-web");
  return { ok: true };
}

// Cuántos pedidos nuevos esperan que alguien los acepte. Lo consulta cada
// tanto el aviso del menú (badge + sonido). Devuelve null si falla: un corte
// de red no tiene que borrar el número que ya se estaba mostrando.
export async function contarPedidosWebNuevos(): Promise<number | null> {
  const supabase = await createClient();

  // RLS: cada encargado ve solo los pedidos de su sucursal.
  const { count, error } = await supabase
    .from("pedidos_web")
    .select("id", { count: "exact", head: true })
    .eq("estado", "nuevo")
    // Los que ya esperan la transferencia no suenan: ya se los atendió.
    .neq("pago_estado", "solicitado");

  if (error) return null;
  return count ?? 0;
}
