import type { SupabaseClient } from "@supabase/supabase-js";
import type { PedidoWebPos } from "./tipos";

// Busca el pedido web que la bandeja mandó a cargar en el POS
// (?pedidoWeb=id) y verifica que realmente se pueda cobrar acá. Si no, no
// devuelve el pedido sino un aviso para mostrarle a la cajera: nada se carga
// "a medias" ni se vende dos veces.
//
// `modo` es la pantalla desde la que se abre: los envíos se cargan en
// /envios y los retiros en el Punto de venta.
export async function cargarPedidoWebParaPos(
  supabase: SupabaseClient,
  pedidoId: string | undefined,
  sucursalId: string,
  modo: "envio" | "retiro",
): Promise<{ pedido: PedidoWebPos | null; aviso: string | null }> {
  if (!pedidoId) return { pedido: null, aviso: null };

  const { data: p } = await supabase
    .from("pedidos_web")
    .select(
      `id, numero, estado, modalidad, sucursal_id, venta_id, nombre, telefono,
       direccion, notas, subtotal, medio_pago_previsto, pago_estado, paga_con,
       pedidos_web_items ( sku_id, cantidad )`,
    )
    .eq("id", pedidoId)
    .maybeSingle();

  if (!p) return { pedido: null, aviso: "No encontramos ese pedido web." };

  if (p.sucursal_id !== sucursalId) {
    return { pedido: null, aviso: `El pedido #${p.numero} es de otra sucursal.` };
  }
  if (p.venta_id) {
    return { pedido: null, aviso: `El pedido #${p.numero} ya se cobró: tiene una venta registrada.` };
  }
  if (p.estado === "cancelado" || p.estado === "entregado" || p.estado === "en_camino") {
    return { pedido: null, aviso: `El pedido #${p.numero} está "${p.estado}" y ya no se puede cargar.` };
  }
  if (p.modalidad !== modo) {
    return {
      pedido: null,
      aviso:
        p.modalidad === "envio"
          ? `El pedido #${p.numero} es con envío: se carga desde Envíos.`
          : `El pedido #${p.numero} es para retirar: se carga desde el Punto de venta.`,
    };
  }

  // Una transferencia no se carga hasta que se confirmó que la plata entró.
  if (p.pago_estado !== "no_aplica" && p.pago_estado !== "recibido") {
    return {
      pedido: null,
      aviso: `El pedido #${p.numero} es por transferencia y todavía no se confirmó el pago.`,
    };
  }

  // Una línea por producto: el POS vuelve a aplicar las promociones solo.
  const cantidades = new Map<string, number>();
  for (const it of (p.pedidos_web_items ?? []) as { sku_id: string; cantidad: number }[]) {
    cantidades.set(it.sku_id, (cantidades.get(it.sku_id) ?? 0) + it.cantidad);
  }

  return {
    pedido: {
      id: p.id,
      numero: Number(p.numero),
      nombre: p.nombre,
      telefono: p.telefono,
      direccion: p.direccion,
      notas: p.notas,
      modalidad: p.modalidad,
      totalWeb: Number(p.subtotal),
      medioPago: p.medio_pago_previsto,
      pagaCon: p.paga_con == null ? null : Number(p.paga_con),
      lineas: [...cantidades].map(([skuId, cantidad]) => ({ skuId, cantidad })),
    },
    aviso: null,
  };
}
