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

import { createHash } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { presentacionLabel } from "@/app/(app)/productos/_lib/presentacion";
import { cargarCatalogoTienda, cargarSucursalPorSlug } from "./catalogo";
import { cotizarCarrito, type LineaCarrito } from "./carrito";
import { estadoHorario } from "./horarios";
import type { EstadoPedidoWeb, ModalidadPedido } from "./estados-pedido";
import { permitirEnMemoria } from "./limite-consultas";
import { slugSucursal } from "./slug";
import { clavesTelefono, interpretarDatoConsulta, mismoTelefono } from "./telefono";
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
      error: "Cambió el precio de algún producto. Revisá los precios del carrito y volvé a confirmar.",
      refrescar: true,
    };
  }

  // Dentro del horario sale ahora; fuera, queda programado para la próxima apertura.
  const horario = estadoHorario(sucursal.horarios, new Date(), sucursal.horariosEspeciales);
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
  estado: EstadoPedidoWeb;
  modalidad: ModalidadPedido;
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

// ---------------------------------------------------------------------------
// "Mis pedidos": recuperar un pedido sin cuenta (2026-12-22)
// ---------------------------------------------------------------------------
// Tres formas de volver a un pedido, ninguna deja ver datos personales de otro cliente:
//  - Por número de pedido O por teléfono, en un solo campo (2026-12-26: pedido del
//    usuario, para que sea fácil). Como no hay forma de verificar que quien consulta
//    es el dueño, esta consulta devuelve SOLO el estado (número, sucursal, envío o
//    retiro, fecha y en qué paso está): nunca dirección, productos, montos, nombre
//    ni el código del pedido. El detalle completo queda para quien tiene el link de
//    seguimiento (el código son 16 caracteres al azar, no se adivinan).
//  - Cada intento pasa por un freno (por IP, por número y por teléfono), y un número
//    que no existe da la misma respuesta que un teléfono sin pedidos.
//  - Desde el dispositivo: los códigos guardados abren el detalle completo.
// El número de pedido es correlativo, así que cualquiera puede probar #1, #2, #3…:
// por eso lo que devuelve es tan poco.

const ERROR_NO_ENCONTRADO = "No encontramos un pedido con ese dato. Revisá el número o el teléfono.";
const ERROR_MUCHOS_INTENTOS = "Hiciste muchos intentos seguidos. Probá de nuevo en unos minutos.";

const hashear = (ip: string) =>
  createHash("sha256").update(`moe-consulta|${ip}`).digest("hex").slice(0, 24);

// Freno de intentos. Primero la base (tienda_consulta_permitida: sobrevive a los
// reinicios y vale para todas las instancias); si esa función todavía no existe
// o falla, cae a un freno en memoria. Nunca deja la consulta sin freno.
async function permitirConsulta(
  sb: ReturnType<typeof createAdminClient>,
  clave: string,
  max: number,
  ventanaSegundos: number,
): Promise<boolean> {
  try {
    const { data, error } = await sb.rpc("tienda_consulta_permitida", {
      p_clave: clave,
      p_max: max,
      p_ventana_segundos: ventanaSegundos,
    });
    if (!error && typeof data === "boolean") return data;
  } catch {
    // Cae al freno en memoria.
  }
  return permitirEnMemoria(clave, max, ventanaSegundos * 1000);
}

// Lo único que se muestra de un pedido encontrado por número o teléfono.
export type EstadoPublicoPedido = {
  numero: number;
  estado: EstadoPedidoWeb;
  modalidad: ModalidadPedido;
  programadoPara: string | null;
  creadoEn: string;
  sucursalNombre: string;
};

export type ResultadoConsulta = { ok: true; pedidos: EstadoPublicoPedido[] } | { ok: false; error: string };

// Cuántos pedidos de un mismo teléfono se muestran, y hasta cuántos días atrás se busca.
const MAX_PEDIDOS_POR_TELEFONO = 5;
const DIAS_BUSQUEDA_TELEFONO = 45;

type FilaEstado = {
  numero: number | string;
  estado: EstadoPedidoWeb;
  modalidad: ModalidadPedido;
  programado_para: string | null;
  creado_en: string;
  sucursal: unknown;
};

const aEstadoPublico = (f: FilaEstado): EstadoPublicoPedido => ({
  numero: Number(f.numero),
  estado: f.estado,
  modalidad: f.modalidad,
  programadoPara: f.programado_para,
  creadoEn: f.creado_en,
  sucursalNombre: (f.sucursal as { nombre: string } | null)?.nombre ?? "",
});

const COLUMNAS_ESTADO = "numero, estado, modalidad, programado_para, creado_en, sucursal:sucursales ( nombre )";

export async function consultarPedidoPorDato(entrada: {
  dato: string;
  trampa?: string;
  ip: string;
}): Promise<ResultadoConsulta> {
  // Campo trampa completado: es un bot. Misma respuesta que un pedido inexistente.
  if (entrada.trampa) return { ok: false, error: ERROR_NO_ENCONTRADO };

  const dato = interpretarDatoConsulta(limpiar(entrada.dato, 30));
  if (!dato) return { ok: false, error: "Escribí tu número de pedido (por ejemplo #0123) o tu teléfono." };

  const sb = createAdminClient();
  const clavesLimite =
    dato.tipo === "numero"
      ? [`consulta:pedido:${dato.numero}`]
      : clavesTelefono(dato.telefono).map((c) => `consulta:tel:${c}`);
  const permitidos = await Promise.all([
    permitirConsulta(sb, `consulta:ip:${hashear(entrada.ip)}`, 10, 15 * 60),
    ...clavesLimite.map((clave) => permitirConsulta(sb, clave, 10, 60 * 60)),
  ]);
  if (permitidos.includes(false)) return { ok: false, error: ERROR_MUCHOS_INTENTOS };

  if (dato.tipo === "numero") {
    const { data } = await sb.from("pedidos_web").select(COLUMNAS_ESTADO).eq("numero", dato.numero).maybeSingle();
    return data ? { ok: true, pedidos: [aEstadoPublico(data as unknown as FilaEstado)] } : { ok: false, error: ERROR_NO_ENCONTRADO };
  }

  // El teléfono se guarda tal como lo escribió el cliente: se compara con tolerancia
  // de formato, sobre los pedidos recientes.
  const desde = new Date(Date.now() - DIAS_BUSQUEDA_TELEFONO * 24 * 60 * 60 * 1000).toISOString();
  const { data } = await sb
    .from("pedidos_web")
    .select(`telefono, ${COLUMNAS_ESTADO}`)
    .gte("creado_en", desde)
    .order("creado_en", { ascending: false })
    .limit(1000);
  const propios = ((data ?? []) as unknown as (FilaEstado & { telefono: string })[])
    .filter((f) => mismoTelefono(f.telefono, dato.telefono))
    .slice(0, MAX_PEDIDOS_POR_TELEFONO);
  return propios.length > 0 ? { ok: true, pedidos: propios.map(aEstadoPublico) } : { ok: false, error: ERROR_NO_ENCONTRADO };
}

// Lo mínimo para listar un pedido en "Mis pedidos": sin nombre, teléfono ni dirección.
export type ResumenPedidoWeb = {
  codigo: string;
  numero: number;
  estado: EstadoPedidoWeb;
  modalidad: ModalidadPedido;
  programadoPara: string | null;
  creadoEn: string;
  sucursalNombre: string;
  sucursalSlug: string;
  subtotal: number;
};

export type ResultadoResumenes = { ok: true; pedidos: ResumenPedidoWeb[] } | { ok: false; error: string };

// Estado de los pedidos cuyos códigos tiene guardados este dispositivo.
export async function resumenPedidosPorCodigos(codigos: unknown, ip: string): Promise<ResultadoResumenes> {
  const lista = [
    ...new Set((Array.isArray(codigos) ? codigos : []).filter((c): c is string => typeof c === "string")),
  ]
    .filter((c) => /^[0-9a-f]{16}$/.test(c))
    .slice(0, 12);
  if (lista.length === 0) return { ok: true, pedidos: [] };

  const sb = createAdminClient();
  if (!(await permitirConsulta(sb, `consulta:dispositivo:${hashear(ip)}`, 30, 15 * 60))) {
    return { ok: false, error: ERROR_MUCHOS_INTENTOS };
  }

  const { data, error } = await sb
    .from("pedidos_web")
    .select("codigo, numero, estado, modalidad, programado_para, creado_en, subtotal, sucursal:sucursales ( nombre )")
    .in("codigo", lista)
    .order("creado_en", { ascending: false });
  if (error) return { ok: false, error: "No pudimos consultar tus pedidos. Probá de nuevo en un rato." };

  return {
    ok: true,
    pedidos: (data ?? []).map((p) => {
      const sucursal = p.sucursal as unknown as { nombre: string } | null;
      return {
        codigo: p.codigo,
        numero: Number(p.numero),
        estado: p.estado,
        modalidad: p.modalidad,
        programadoPara: p.programado_para,
        creadoEn: p.creado_en,
        sucursalNombre: sucursal?.nombre ?? "",
        sucursalSlug: slugSucursal(sucursal?.nombre ?? ""),
        subtotal: Number(p.subtotal),
      };
    }),
  };
}
