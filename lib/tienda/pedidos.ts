// Creación y lectura de pedidos web. SOLO servidor.
//
// El flujo de crear un pedido:
//   1. Se valida la forma de lo que mandó el navegador.
//   2. Se vuelve a cargar el catálogo FRESCO (sin el caché de 60s de las
//      páginas) y se recotiza el carrito: el precio que vale es el del
//      servidor, nunca el que dice el navegador.
//   3. Si el total cambió respecto de lo que vio el cliente, se avisa y no
//      se graba: mejor frenar que cobrar distinto a lo prometido.
//   4. Se decide si sale ahora o queda programado, según el horario de la
//      sucursal (también del servidor).
//   5. crear_pedido_web() valida stock y datos y graba pedido + items en una
//      sola transacción. Un pedido web NO mueve stock: lo mueve el POS cuando
//      la cajera lo cobra (CLAUDE.md, regla 1).

import { createAdminClient } from "@/lib/supabase/admin";
import { presentacionLabel } from "@/app/(app)/productos/_lib/presentacion";
import { cargarCatalogoTienda, cargarSucursalPorSlug } from "./catalogo";
import { cotizarCarrito, type LineaCarrito } from "./carrito";
import { estadoHorario } from "./horarios";
import type { MedioPagoWeb, PagoEstadoWeb } from "./transferencia";

export type EntradaPedido = {
  sucursalSlug: string;
  modalidad: "envio" | "retiro";
  nombre: string;
  telefono: string;
  direccion: string;
  notas: string;
  mayorDeEdad: boolean;
  clave: string;
  lineas: LineaCarrito[];
  // Cómo va a pagar (2026-12-05). Con transferencia los productos van a
  // precio de lista (las promos son solo para efectivo) y el envío nunca entra:
  // se paga en efectivo al repartidor.
  medioPago: MedioPagoWeb;
  // Solo efectivo, opcional: con cuánto va a pagar, para que el repartidor
  // lleve vuelto.
  pagaCon: number | null;
  // Lo que vio el cliente en pantalla (sin envío), para detectar cambios de precio.
  totalEsperado: number;
  // Campo trampa: un humano no lo ve, un bot lo completa.
  trampa: string;
};

export type ResultadoPedido =
  | { ok: true; codigo: string }
  | { ok: false; error: string; refrescar?: boolean };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Tope de cordura contra datos absurdos, no una regla de negocio.
const MAX_UNIDADES_POR_PRODUCTO = 999;
const MAX_LINEAS = 100;

function limpiar(texto: unknown, largo: number): string {
  return typeof texto === "string" ? texto.trim().slice(0, largo) : "";
}

export async function crearPedidoWeb(entrada: EntradaPedido): Promise<ResultadoPedido> {
  // Un bot que completó el campo trampa recibe "ok" falso y no se graba nada.
  if (entrada.trampa) return { ok: true, codigo: "0000000000000000" };

  const modalidad = entrada.modalidad === "retiro" ? "retiro" : "envio";
  const nombre = limpiar(entrada.nombre, 120);
  const telefono = limpiar(entrada.telefono, 30);
  const direccion = limpiar(entrada.direccion, 250);
  const notas = limpiar(entrada.notas, 500);
  const clave = limpiar(entrada.clave, 80);
  const medioPago: MedioPagoWeb = entrada.medioPago === "transferencia" ? "transferencia" : "efectivo";
  const pagaConCrudo = Number(entrada.pagaCon);
  const pagaCon =
    medioPago === "efectivo" && Number.isFinite(pagaConCrudo) && pagaConCrudo > 0 && pagaConCrudo < 100_000_000
      ? Math.round(pagaConCrudo * 100) / 100
      : null;

  if (!nombre) return { ok: false, error: "Falta tu nombre." };
  if (telefono.replace(/\D/g, "").length < 8) {
    return { ok: false, error: "Revisá el teléfono: tiene que tener al menos 8 números." };
  }
  if (modalidad === "envio" && !direccion) {
    return { ok: false, error: "Falta la dirección de entrega." };
  }
  if (!entrada.mayorDeEdad) {
    return { ok: false, error: "Tenés que confirmar que sos mayor de 18 años." };
  }
  if (!clave) return { ok: false, error: "No pudimos procesar el pedido. Probá de nuevo." };

  const lineas = Array.isArray(entrada.lineas) ? entrada.lineas : [];
  if (lineas.length === 0 || lineas.length > MAX_LINEAS) {
    return { ok: false, error: "El carrito está vacío." };
  }
  for (const l of lineas) {
    if (
      typeof l?.skuId !== "string" ||
      !UUID.test(l.skuId) ||
      !Number.isInteger(l.cantidad) ||
      l.cantidad < 1 ||
      l.cantidad > MAX_UNIDADES_POR_PRODUCTO
    ) {
      return { ok: false, error: "Hay un producto del carrito con datos inválidos.", refrescar: true };
    }
  }

  const sucursal = await cargarSucursalPorSlug(entrada.sucursalSlug);
  if (!sucursal) return { ok: false, error: "No encontramos esa sucursal." };
  if (!sucursal.aceptaPedidos) {
    return { ok: false, error: "Por el momento esta sucursal no está tomando pedidos online." };
  }

  const catalogo = await cargarCatalogoTienda(sucursal);
  const cotizacion = cotizarCarrito(lineas, catalogo);

  // Algún producto del carrito ya no está en el catálogo (se sacó o perdió el precio).
  const pedidas = new Set(lineas.map((l) => l.skuId));
  const cotizadas = new Set(cotizacion.items.map((i) => i.skuId));
  if (cotizacion.items.length === 0 || [...pedidas].some((id) => !cotizadas.has(id))) {
    return {
      ok: false,
      error: "Algún producto del carrito ya no está disponible. Revisalo y volvé a confirmar.",
      refrescar: true,
    };
  }

  // El total que vio el cliente depende del medio que eligió.
  const totalDelMedio = medioPago === "transferencia" ? cotizacion.totalLista : cotizacion.totalEfectivo;
  const itemsDelMedio = medioPago === "transferencia" ? cotizacion.itemsLista : cotizacion.items;

  if (Math.abs(totalDelMedio - Number(entrada.totalEsperado)) > 0.5) {
    return {
      ok: false,
      error: "Cambió el precio de algún producto. Revisá el total del carrito y volvé a confirmar.",
      refrescar: true,
    };
  }

  // Dentro del horario sale ahora; fuera, queda programado para la próxima apertura.
  const horario = estadoHorario(sucursal.horarios);
  const programadoPara = horario.abierto ? null : (horario.proxima?.iso ?? null);

  const sb = createAdminClient();
  const { data, error } = await sb.rpc("crear_pedido_web", {
    p_sucursal_id: sucursal.id,
    p_modalidad: modalidad,
    p_nombre: nombre,
    p_telefono: telefono,
    p_direccion: direccion || null,
    p_notas: notas || null,
    p_programado_para: programadoPara,
    p_mayor_de_edad: true,
    p_clave: clave,
    p_items: itemsDelMedio.map((i) => ({
      sku_id: i.skuId,
      cantidad: i.cantidad,
      precio_unitario: i.precioUnitario,
      promocion_id: i.promocionId,
      promocion_nombre: i.promocionNombre,
    })),
    p_medio_pago: medioPago,
    p_paga_con: pagaCon,
  });

  if (error) {
    // Los mensajes que levanta la función están escritos para la persona
    // ("No hay stock suficiente de ..."). Cualquier otra cosa es un error
    // nuestro: no se le muestra el detalle técnico.
    const esMensajeNuestro = error.code === "P0001";
    return {
      ok: false,
      error: esMensajeNuestro ? error.message : "No pudimos registrar el pedido. Probá de nuevo en un rato.",
      refrescar: esMensajeNuestro && /stock|disponible/i.test(error.message),
    };
  }

  return { ok: true, codigo: (data as { codigo: string }).codigo };
}

export type PedidoWebVista = {
  numero: number;
  codigo: string;
  estado: "nuevo" | "aceptado" | "en_camino" | "listo_para_retirar" | "entregado" | "cancelado";
  modalidad: "envio" | "retiro";
  programadoPara: string | null;
  nombre: string;
  direccion: string | null;
  subtotal: number;
  costoEnvio: number | null;
  creadoEn: string;
  sucursalNombre: string;
  medioPago: MedioPagoWeb;
  pagoEstado: PagoEstadoWeb;
  // Lo que la empleada pidió transferir (null hasta que lo pide).
  montoTransferencia: number | null;
  items: {
    cantidad: number;
    precioUnitario: number;
    nombre: string;
    presentacion: string | null;
    promocionNombre: string | null;
  }[];
};

// Para la página de seguimiento. El código es lo único que da acceso: no es
// adivinable (16 caracteres al azar).
export async function cargarPedidoPorCodigo(codigo: string): Promise<PedidoWebVista | null> {
  if (!/^[0-9a-f]{16}$/.test(codigo)) return null;

  const sb = createAdminClient();
  const { data: pedido } = await sb
    .from("pedidos_web")
    .select(
      `id, numero, codigo, estado, modalidad, programado_para, nombre, direccion,
       subtotal, costo_envio, creado_en, medio_pago_previsto, pago_estado,
       monto_transferencia, sucursal:sucursales ( nombre )`,
    )
    .eq("codigo", codigo)
    .maybeSingle();
  if (!pedido) return null;

  const { data: items } = await sb
    .from("pedidos_web_items")
    .select(
      `cantidad, precio_unitario, promocion_nombre,
       sku:skus ( tipo_presentacion, volumen, unidad_volumen, unidades_contenidas, nombre,
                  producto:productos ( nombre ) )`,
    )
    .eq("pedido_web_id", pedido.id);

  type ItemFila = {
    cantidad: number;
    precio_unitario: number;
    promocion_nombre: string | null;
    sku: {
      tipo_presentacion: "unidad" | "pack" | "cajon" | "estuche";
      volumen: number;
      unidad_volumen: string;
      unidades_contenidas: number;
      nombre: string;
      producto: { nombre: string } | null;
    } | null;
  };

  const sucursal = pedido.sucursal as unknown as { nombre: string } | null;

  return {
    numero: Number(pedido.numero),
    codigo: pedido.codigo,
    estado: pedido.estado,
    modalidad: pedido.modalidad,
    programadoPara: pedido.programado_para,
    nombre: pedido.nombre,
    direccion: pedido.direccion,
    subtotal: Number(pedido.subtotal),
    costoEnvio: pedido.costo_envio == null ? null : Number(pedido.costo_envio),
    creadoEn: pedido.creado_en,
    sucursalNombre: sucursal?.nombre ?? "",
    medioPago: pedido.medio_pago_previsto,
    pagoEstado: pedido.pago_estado,
    montoTransferencia: pedido.monto_transferencia == null ? null : Number(pedido.monto_transferencia),
    items: ((items ?? []) as unknown as ItemFila[]).map((i) => ({
      cantidad: i.cantidad,
      precioUnitario: Number(i.precio_unitario),
      nombre: i.sku?.producto?.nombre ?? i.sku?.nombre ?? "Producto",
      presentacion: i.sku ? presentacionLabel(i.sku) : null,
      promocionNombre: i.promocion_nombre,
    })),
  };
}
