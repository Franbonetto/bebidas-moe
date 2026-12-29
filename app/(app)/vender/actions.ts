"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { facturarVentaAutomatica } from "./facturar/actions";
import { verificarPinOperaciones } from "@/lib/pin";
import { errorDeCuit, soloDigitos } from "@/lib/cuit";
import { refrescarTienda } from "@/lib/tienda/refrescar";

export type LineaVenta = {
  // null en un producto particular, que va con descripcion en su lugar
  // (ver 20261009090000_producto_particular.sql).
  sku_id: string | null;
  descripcion?: string | null;
  cantidad: number;
  precio_unitario: number;
  precio_lista_unitario: number;
  promocion_id: string | null;
  con_envase: boolean;
  // Recargo por frio y precio editado a mano (2026-10-17, ver
  // 20261017090000_precio_manual_y_recargo_frio.sql). Los dos son el RASTRO
  // de como se llego al precio: `precio_unitario` ya viene con el recargo
  // adentro y con el precio tipeado, no se vuelven a sumar del lado de la
  // base.
  //
  //   recargo_frio    cuanto de precio_unitario es recargo, por unidad
  //   precio_catalogo que precio tenia el SKU antes de que lo tocaran
  recargo_frio?: number;
  precio_editado?: boolean;
  precio_catalogo?: number | null;
  // Liquidación de consignación (2026-11-12, ver
  // 20261112090000_consignaciones.sql): esta unidad ya salió del stock al
  // entregarse en consignación, así que confirmar_venta() no la descuenta
  // de nuevo. Null en cualquier línea normal.
  consignacion_item_id?: string | null;
};

// Datos de la consignación que se está liquidando en este cobro (ver
// arriba). Pide PIN igual que entregarla -- no viaja en LineaVenta porque
// es del ticket entero, no de una línea.
export type ConsignacionLiquidacion = { id: string; pin: string };

export type ComprobanteResumen = {
  tipoCbte: "A" | "B";
  numeroComprobante: number;
  cae: string;
  vencimientoCae: string;
};

// Pedido de Factura A al cobrar con un medio que no es efectivo (2026-11-26):
// hasta ahora la facturación automática siempre mandaba Factura B a
// Consumidor Final, sin preguntar. Si la cajera completa esto en el POS
// antes de cobrar, facturarVentaAutomatica() emite A con estos datos en vez
// de la B -- nunca se llega a pedir la B, así que no hace falta nota de
// crédito (que todavía no existe) para corregir después.
export type FacturaARequerida = {
  cuit: string;
  razonSocial: string;
  condicionIvaReceptorId: string;
};

export type PagoVenta = {
  medio_pago: "efectivo" | "debito" | "credito" | "transferencia" | "qr" | "mercado_pago" | "cuenta_dni";
  monto: number;
};

export type DatosEnvio = {
  motomandado: string;
  direccionEnvio: string;
  // ¿El pedido ya está pago? (2026-10-19) Obligatorio en un envío: el que
  // reparte tiene que saber si vuelve con la plata. Viaja como
  // `boolean | null` a propósito -- el POS no deja cobrar sin elegir, y si
  // igual llegara en null, confirmar_venta() rechaza la venta en vez de
  // registrar el envío como pago sin que nadie lo haya dicho.
  // No toca la caja: ver 20261019090000_envio_pagado.sql.
  pagado: boolean | null;
};

// Pago dividido (hasta 3 medios): ver 20260919100000_venta_pagos.sql.
// Los montos tienen que sumar exacto el total de la venta -- el RPC lo
// valida de nuevo server-side, esto no reemplaza esa validación.
//
// `envio` es opcional (ver 20260921100000_envios.sql): el POS normal nunca
// lo manda, así que confirmar_venta() recibe es_envio=false/motomandado y
// direccion en null por default -- una venta de mostrador no cambia nada.
export async function confirmarVenta(
  sucursalId: string,
  pagos: PagoVenta[],
  lineas: LineaVenta[],
  // Clave del cobro (2026-10-20, ver
  // 20261020130000_venta_idempotente.sql): la genera el POS, una por cobro,
  // y la repite si tiene que reintentar. Si la clave ya tiene venta,
  // confirmar_venta() devuelve ESA en lugar de grabar otra. Es lo que hace
  // que un reintento no se cobre dos veces.
  claveCobro: string,
  envio?: DatosEnvio,
  // Liquidación de consignación (2026-11-12): presente cuando el ticket
  // viene de "Liquidar consignación" en el POS. Pide PIN como el resto de
  // las pantallas que tocan stock fuera de una venta -- se valida acá, no
  // en confirmar_venta().
  consignacion?: ConsignacionLiquidacion,
  // Pedido de la tienda online que se está cobrando (tienda online, fase 2).
  // El POS usa el id del pedido como claveCobro, así que cobrar dos veces el
  // mismo pedido devuelve la misma venta. Acá, ya grabada la venta, se marca
  // el pedido como cobrado (en camino si es con envío, entregado si retira).
  pedidoWebId?: string,
  // Ver el comentario de FacturaARequerida arriba. Null/undefined = como
  // siempre (Factura B a Consumidor Final si el pago no es todo efectivo).
  facturaA?: FacturaARequerida | null,
): Promise<
  | { error: string }
  | { id: string; comprobante: ComprobanteResumen | null; avisoFacturacion: string | null }
> {
  if (consignacion) {
    const pinOk = verificarPinOperaciones(consignacion.pin);
    if ("error" in pinOk) return pinOk;
  }

  // Se valida ACÁ, antes de grabar la venta: un CUIT mal tipeado no tiene
  // que cobrarle al cliente y recién ahí fallar. Nunca se confía en lo que
  // ya validó el navegador.
  let facturaAValidada: FacturaARequerida | null = null;
  if (facturaA && (facturaA.cuit.trim() || facturaA.razonSocial.trim() || facturaA.condicionIvaReceptorId)) {
    const problemaCuit = errorDeCuit(facturaA.cuit);
    if (problemaCuit) return { error: `Factura A: ${problemaCuit}` };
    if (!facturaA.razonSocial.trim()) return { error: "Factura A: falta la razón social del cliente." };
    if (!facturaA.condicionIvaReceptorId) return { error: "Factura A: falta la condición de IVA del cliente." };
    facturaAValidada = {
      cuit: soloDigitos(facturaA.cuit),
      razonSocial: facturaA.razonSocial.trim(),
      condicionIvaReceptorId: facturaA.condicionIvaReceptorId,
    };
  }

  const supabase = await createClient();

  const { data, error } = await supabase.rpc("confirmar_venta", {
    p_sucursal_id: sucursalId,
    p_pagos: pagos,
    p_lineas: lineas,
    p_es_envio: Boolean(envio),
    p_motomandado: envio?.motomandado ?? null,
    p_direccion_envio: envio?.direccionEnvio ?? null,
    p_envio_pagado: envio?.pagado ?? null,
    p_idempotency_key: claveCobro,
    p_consignacion_id: consignacion?.id ?? null,
  });

  if (error) return { error: error.message };

  const ventaId = (data as { id: string }).id;

  // El stock ya se descontó: la tienda online se refresca acá, antes de
  // hablar con ARCA, para que nada de lo que sigue pueda dejarla vieja.
  refrescarTienda();

  // Vincular el pedido web va DESPUÉS de grabar la venta y ANTES de hablar
  // con ARCA (que puede tardar). Si falla, la venta queda igual -- nunca se
  // voltea -- y se avisa fuerte para que nadie vuelva a cargar el pedido: si
  // lo hicieran, la clave de idempotencia devuelve esta misma venta, así que
  // tampoco se duplicaría. Es idempotente, por eso se reintenta una vez.
  let avisoPedidoWeb: string | null = null;
  if (pedidoWebId) {
    let errorVinculo: { message: string } | null = null;
    for (let intento = 0; intento < 2; intento++) {
      const { error: e } = await supabase.rpc("vincular_pedido_web_venta", {
        p_pedido_id: pedidoWebId,
        p_venta_id: ventaId,
      });
      errorVinculo = e;
      if (!e) break;
    }
    if (errorVinculo) {
      avisoPedidoWeb = `La venta se registró, pero no se pudo marcar el pedido web como cobrado (${errorVinculo.message}). No lo cargues de nuevo.`;
    }
  }

  // Facturación automática de lo que no es efectivo (decisión del usuario
  // 2026-10-19, reemplaza el "no se factura sola" del 2026-10-08): débito,
  // crédito, transferencia, QR, Mercado Pago y Cuenta DNI se facturan acá
  // mismo, como Factura B a Consumidor Final. El efectivo no.
  //
  // Factura A (2026-11-26): si `facturaAValidada` viene cargada -- la
  // cajera lo completó en el POS antes de cobrar -- se emite A con esos
  // datos en vez de la B. Nunca se emiten las dos: no hay nota de crédito
  // todavía para corregir una B ya autorizada.
  //
  // El orden importa y es a propósito: la venta YA está grabada por
  // confirmar_venta() antes de que se hable con ARCA. Si ARCA rechaza,
  // tarda o está caído, la venta sigue existiendo igual y el comprobante
  // queda reintentable desde /vender/facturar -- la facturación nunca
  // voltea una venta (docs/bloque_arca_facturacion.md, sección 4).
  //
  // El POS espera este resultado (hasta ~15s de tope, ver el timeout de
  // lib/arca/wsfe.ts) porque el ticket que imprime la cajera tiene que
  // salir ya con el CAE y el QR: el cliente se lleva la factura en el
  // mismo papel, no vuelve al otro día a buscarla.
  const facturacion = await facturarVentaAutomatica(ventaId, facturaAValidada);
  const comprobante: ComprobanteResumen | null = facturacion.facturado
    ? facturacion.comprobante
    : null;
  const avisoFacturacion =
    [avisoPedidoWeb, facturacion.facturado ? null : facturacion.aviso].filter(Boolean).join(" ") || null;

  revalidatePath("/vender");
  revalidatePath("/envios");
  revalidatePath("/pedidos-web");
  return { id: ventaId, comprobante, avisoFacturacion };
}

// Encadena desarmar_sku() los niveles que hagan falta (x24 -> x6 -> unidad,
// arquitectura.md 1.3: "la cascada se encadena sola") para cubrir una
// cantidad faltante de `skuId`. `cadena` la arma el cliente (conoce el
// catálogo completo ya cargado en la página) con el orden de SKU a
// desarmar de arriba hacia abajo; cada paso es una llamada separada a
// desarmar_sku() porque esa función es de un solo nivel por decisión
// propia (bloque 3: "una decisión humana repetida en el POS, no una
// cascada automática de la base de datos").
export async function desarmarParaVenta(
  sucursalId: string,
  cadena: { skuId: string; cantidad: number }[],
): Promise<{ error: string } | { ok: true }> {
  const supabase = await createClient();

  let pasosHechos = 0;
  for (const paso of cadena) {
    const { error } = await supabase.rpc("desarmar_sku", {
      p_sku_id: paso.skuId,
      p_sucursal_id: sucursalId,
      p_cantidad: paso.cantidad,
    });
    if (error) {
      // Los niveles que ya se desarmaron movieron stock aunque este falle.
      if (pasosHechos > 0) refrescarTienda();
      return { error: error.message };
    }
    pasosHechos += 1;
  }

  revalidatePath("/vender");
  refrescarTienda();
  return { ok: true };
}

export type DevolucionItemInput = {
  ventaItemId: string;
  cantidad: number;
  destino: "stock" | "merma";
};

export type CambioItemInput = {
  skuId: string;
  cantidad: number;
};

// Los mismos medios que una venta (venta_pagos): si pago con tarjeta, la
// plata se le devuelve por el posnet y no sale del cajon (decision del
// usuario 2026-10-19, ver
// supabase/migrations/20261019110000_devolucion_medio_reembolso.sql).
export type MedioReembolso = "efectivo" | "debito" | "credito" | "transferencia" | "qr" | "mercado_pago" | "cuenta_dni";

export async function confirmarDevolucion(input: {
  ventaId: string;
  items: DevolucionItemInput[];
  resolucion: "dinero" | "cambio";
  cambioItems: CambioItemInput[];
  observaciones: string | null;
  medioReembolso: MedioReembolso;
}): Promise<{ error: string } | { id: string }> {
  const supabase = await createClient();

  const { data, error } = await supabase.rpc("confirmar_devolucion", {
    p_venta_id: input.ventaId,
    p_items: input.items.map((i) => ({
      venta_item_id: i.ventaItemId,
      cantidad: i.cantidad,
      destino: i.destino,
    })),
    p_resolucion: input.resolucion,
    p_cambio_items:
      input.resolucion === "cambio"
        ? input.cambioItems.map((c) => ({ sku_id: c.skuId, cantidad: c.cantidad }))
        : null,
    p_observaciones: input.observaciones,
    // En un cambio por otro producto no hay plata: la funcion lo ignora.
    p_medio_reembolso: input.resolucion === "dinero" ? input.medioReembolso : null,
  });

  if (error) return { error: error.message };

  revalidatePath("/vender");
  revalidatePath("/vender/caja");
  revalidatePath("/vender/devoluciones");
  revalidatePath("/reportes/caja");
  refrescarTienda();
  return { id: (data as { id: string }).id };
}

// El empleado es obligatorio (decisión del usuario 2026-10-06): la cuenta
// con la que se entra al sistema son tres, pero el mostrador lo atienden
// varias personas. Sin esto, una diferencia de caja no se le puede atribuir
// a nadie. Mismo criterio que la merma.
export async function abrirCaja(
  sucursalId: string,
  empleadoId: string,
): Promise<{ error: string } | { ok: true }> {
  const supabase = await createClient();

  const { error } = await supabase.rpc("abrir_caja", {
    p_sucursal_id: sucursalId,
    p_empleado_id: empleadoId,
  });

  if (error) return { error: error.message };

  revalidatePath("/vender");
  revalidatePath("/vender/caja");
  return { ok: true };
}

// Puede ser una persona distinta de la que abrió: el turno cambia de manos.
export async function cerrarCaja(
  cajaId: string,
  efectivoDeclarado: number,
  empleadoId: string,
): Promise<{ error: string } | { ok: true }> {
  const supabase = await createClient();

  const { error } = await supabase.rpc("cerrar_caja", {
    p_caja_id: cajaId,
    p_efectivo_declarado: efectivoDeclarado,
    p_empleado_id: empleadoId,
  });

  if (error) return { error: error.message };

  revalidatePath("/vender");
  revalidatePath("/vender/caja");
  return { ok: true };
}

// Entrada/salida de efectivo que no es una venta (ej. retirar plata,
// poner fondo extra a mitad de turno) -- ver
// 20260919090000_movimientos_caja.sql. Se puede disparar tanto desde el
// POS (atajo rápido F7/F8) como desde /vender/caja.
export async function registrarMovimientoCaja(
  cajaId: string,
  tipo: "entrada" | "salida",
  monto: number,
  motivo: string,
): Promise<{ error: string } | { ok: true }> {
  const supabase = await createClient();

  const { error } = await supabase.rpc("registrar_movimiento_caja", {
    p_caja_id: cajaId,
    p_tipo: tipo,
    p_monto: monto,
    p_motivo: motivo,
  });

  if (error) return { error: error.message };

  revalidatePath("/vender");
  revalidatePath("/vender/caja");
  return { ok: true };
}
