"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { TipoComprobante } from "./_lib/comprobante";
import type { MedioPago } from "./_lib/pagos";
import { verificarPinOperaciones } from "@/lib/pin";
import { refrescarTienda } from "@/lib/tienda/refrescar";

export type LineaCompra = {
  sku_id: string;
  cantidad: number;
  costo_unitario: number;
  // Opcional: no todos los productos vencen (ej. vinos), otros sí (ej.
  // gaseosa) -- se carga si corresponde, nunca es obligatorio.
  fecha_vencimiento: string | null;
};

// Dato fiscal del comprobante, tal como figura en el papel. Vive en el
// encabezado de la compra, no en las líneas: el costo por línea sigue
// siendo el precio final pagado (IVA incluido), que es lo que usan el
// margen y la cascada de precios.
export type ComprobanteCompra = {
  tipo_comprobante: TipoComprobante;
  numero_factura: string | null;
  fecha_factura: string | null;
  // El pie de la factura, tal cual figura en el papel. Solo Factura A: es la
  // única que discrimina.
  neto_gravado: number | null;
  iva: number | null;
  // Bebidas con alcohol: en una factura de licor pueden ser el 17% del
  // comprobante. El IVA se calcula sobre el neto gravado, no sobre neto +
  // internos.
  impuestos_internos: number | null;
  // Pago a cuenta del propio IVA: se descuenta de lo que hay que depositar.
  percepcion_iva: number | null;
  // Va a Ingresos Brutos, no toca el IVA. Se guarda para que el pie cuadre.
  percepcion_iibb: number | null;
};

// El flete que se pagó aparte para que la mercadería llegue al local.
// Opcional (null = no hubo) y no es un dato del comprobante: va al lado,
// porque existe igual con remito y porque no es fiscal -- no discrimina
// IVA ni entra en el balance. Sí entra al costo de los productos, repartido
// entre las líneas como los impuestos del pie
// (supabase/migrations/20261021090000_flete_compra.sql).
function validarFlete(flete: number | null): string | null {
  if (flete === null) return null;
  if (!Number.isFinite(flete) || flete < 0) return "El flete no puede ser un monto negativo.";
  return null;
}

function validarLineas(lineas: LineaCompra[]): string | null {
  if (lineas.length === 0) return "Agregá al menos una línea.";
  for (const l of lineas) {
    if (!l.sku_id) return "Falta seleccionar el SKU en alguna línea.";
    if (!Number.isInteger(l.cantidad) || l.cantidad <= 0)
      return "La cantidad tiene que ser un entero mayor a cero.";
    if (typeof l.costo_unitario !== "number" || l.costo_unitario < 0)
      return "El costo unitario no puede ser negativo.";
  }
  return null;
}

// Mismo criterio que validar_comprobante_fiscal_compra() en la base: acá es
// para dar el mensaje antes de ir al servidor, la validación real vive en
// Postgres (la app no es la última palabra sobre qué es un comprobante
// válido).
function validarComprobante(c: ComprobanteCompra): string | null {
  if (!c.tipo_comprobante) return "Indicá con qué vino la mercadería: Factura A, Factura B o remito.";

  if (c.tipo_comprobante === "factura_a" || c.tipo_comprobante === "factura_b") {
    if (!c.numero_factura) return "Cargá el número de la factura.";
    if (!c.fecha_factura) return "Cargá la fecha de la factura.";
  }

  if (c.tipo_comprobante === "factura_a") {
    if (c.neto_gravado === null || c.iva === null)
      return "La Factura A tiene el IVA discriminado: cargá el neto gravado y el IVA.";
    if (c.neto_gravado <= 0) return "El neto gravado tiene que ser mayor a cero.";
    if (c.iva < 0) return "El IVA no puede ser negativo.";
  }

  for (const [valor, nombre] of [
    [c.impuestos_internos, "Los impuestos internos"],
    [c.percepcion_iva, "La percepción de IVA"],
    [c.percepcion_iibb, "La percepción de IIBB"],
  ] as const) {
    if (valor !== null && valor < 0) return `${nombre} no puede ser un monto negativo.`;
  }

  return null;
}

// Único camino para cargar una compra (arquitectura.md 1.6, decisión del
// usuario 2026-09-21: "no trabaja así el local" -- se sacó el flujo de
// "Nueva compra" en varias tandas/borrador, siempre llega todo junto).
// cargar_compra_directa() crea la compra, la confirma, la recibe completa
// y actualiza stock/costo/precio en una sola transacción.
export async function cargarCompraDirecta(datos: {
  proveedor_id: string;
  comprobante: ComprobanteCompra;
  flete: number | null;
  lineas: LineaCompra[];
}, pin: string): Promise<{ error: string } | { id: string }> {
  const pinOk = verificarPinOperaciones(pin);
  if ("error" in pinOk) return pinOk;

  const supabase = await createClient();

  if (!datos.proveedor_id) return { error: "Elegí un proveedor." };

  const errorComprobante = validarComprobante(datos.comprobante);
  if (errorComprobante) return { error: errorComprobante };

  const errorFlete = validarFlete(datos.flete);
  if (errorFlete) return { error: errorFlete };

  const errorLineas = validarLineas(datos.lineas);
  if (errorLineas) return { error: errorLineas };

  const { data, error } = await supabase.rpc("cargar_compra_directa", {
    p_proveedor_id: datos.proveedor_id,
    p_numero_factura: datos.comprobante.numero_factura,
    p_fecha_factura: datos.comprobante.fecha_factura,
    p_lineas: datos.lineas,
    p_tipo_comprobante: datos.comprobante.tipo_comprobante,
    p_neto_gravado: datos.comprobante.neto_gravado,
    p_iva: datos.comprobante.iva,
    p_impuestos_internos: datos.comprobante.impuestos_internos,
    p_percepcion_iva: datos.comprobante.percepcion_iva,
    p_percepcion_iibb: datos.comprobante.percepcion_iibb,
    p_flete: datos.flete,
  });

  if (error) return { error: error.message };

  revalidatePath("/compras");
  revalidatePath("/productos");
  revalidatePath("/reportes/iva");
  refrescarTienda();
  return { id: data as string };
}

// La mercadería llegó con remito y la factura llegó después (o se cargó mal
// el tipo, o el flete se pagó y nadie lo cargó). Cambia SOLO el comprobante
// fiscal y el flete -- no toca stock ni el total de la compra -- y deja una
// fila inmutable en compras_reclasificacion_fiscal con quién, cuándo y por
// qué. El costo de los productos sí se recalcula: hasta que apareció la
// factura (o el flete) no había nada para repartir entre las líneas.
export async function reclasificarComprobanteCompra(datos: {
  compra_id: string;
  comprobante: ComprobanteCompra;
  flete: number | null;
  motivo: string;
}, pin: string): Promise<{ error: string } | { ok: true }> {
  const pinOk = verificarPinOperaciones(pin);
  if ("error" in pinOk) return pinOk;

  const supabase = await createClient();

  const errorComprobante = validarComprobante(datos.comprobante);
  if (errorComprobante) return { error: errorComprobante };

  const errorFlete = validarFlete(datos.flete);
  if (errorFlete) return { error: errorFlete };

  if (!datos.motivo.trim())
    return { error: "Escribí por qué se cambia el comprobante de esta compra." };

  const { error } = await supabase.rpc("reclasificar_comprobante_compra", {
    p_compra_id: datos.compra_id,
    p_tipo_comprobante: datos.comprobante.tipo_comprobante,
    p_numero_factura: datos.comprobante.numero_factura,
    p_fecha_factura: datos.comprobante.fecha_factura,
    p_motivo: datos.motivo.trim(),
    p_neto_gravado: datos.comprobante.neto_gravado,
    p_iva: datos.comprobante.iva,
    p_impuestos_internos: datos.comprobante.impuestos_internos,
    p_percepcion_iva: datos.comprobante.percepcion_iva,
    p_percepcion_iibb: datos.comprobante.percepcion_iibb,
    p_flete: datos.flete,
  });

  if (error) return { error: error.message };

  revalidatePath("/compras");
  revalidatePath(`/compras/${datos.compra_id}`);
  revalidatePath("/productos");
  revalidatePath("/reportes/iva");
  return { ok: true };
}

// Registrar un pago sobre una boleta puntual. Sin PIN: es una pantalla
// privada del dueño (distinto del PIN de "entrada de mercadería", que frena
// a la encargada en el mostrador -- acá el que opera ya es el dueño).
// registrar_pago_compra() valida en la base que quien llama sea el dueño.
export async function registrarPagoCompra(datos: {
  compra_id: string;
  monto: number;
  medio_pago: MedioPago;
  nota: string | null;
}): Promise<{ error: string } | { ok: true }> {
  const supabase = await createClient();

  if (!Number.isFinite(datos.monto) || datos.monto <= 0)
    return { error: "El monto tiene que ser mayor a cero." };

  const { error } = await supabase.rpc("registrar_pago_compra", {
    p_compra_id: datos.compra_id,
    p_monto: datos.monto,
    p_medio_pago: datos.medio_pago,
    p_nota: datos.nota,
  });

  if (error) return { error: error.message };

  revalidatePath("/compras");
  revalidatePath(`/compras/${datos.compra_id}`);
  revalidatePath("/proveedores");
  return { ok: true };
}

// Anular un pago cargado mal. No lo edita ni lo borra: agrega una fila
// 'reversa' con motivo obligatorio (reversar_pago_compra()). Si ese pago
// había generado un excedente a favor en la cuenta del proveedor, también
// se revierte.
export async function reversarPagoCompra(datos: {
  pago_id: string;
  compra_id: string;
  motivo: string;
}): Promise<{ error: string } | { ok: true }> {
  const supabase = await createClient();

  if (!datos.motivo.trim()) return { error: "Escribí por qué se anula este pago." };

  const { error } = await supabase.rpc("reversar_pago_compra", {
    p_pago_id: datos.pago_id,
    p_motivo: datos.motivo.trim(),
  });

  if (error) return { error: error.message };

  revalidatePath("/compras");
  revalidatePath(`/compras/${datos.compra_id}`);
  revalidatePath("/proveedores");
  return { ok: true };
}
