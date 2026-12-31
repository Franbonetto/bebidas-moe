"use client";

import { useEffect, useMemo, useRef, useState, useTransition, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  resolverTicketEfectivo,
  coincideFragmentos,
  type ComboDef,
  type PromoCantidadDef,
  type Tramo,
} from "@/lib/promociones";
import { presentacionLabel, type SkuPresentacion } from "@/app/(app)/productos/_lib/presentacion";
import {
  confirmarVenta,
  desarmarParaVenta,
  registrarMovimientoCaja,
  type ComprobanteResumen,
  type LineaVenta,
  type PagoVenta,
} from "../actions";
import { liquidarConsignacionSinVenta } from "../consignaciones/actions";
import { formatoMoneda } from "../_lib/formato";
import { AbrirCajaForm, type EmpleadoOpcion } from "./abrir-caja-form";
import { PinProvider, usePinOperaciones } from "@/app/(app)/_components/pin-gate";
import type { PedidoWebPos } from "@/app/(app)/pedidos-web/_lib/tipos";
import { errorDeCuit } from "@/lib/cuit";

export type SkuPos = {
  id: string;
  nombre: string;
  marcaNombre: string | null;
  codigoInterno: string;
  codigoBarras: string | null;
  presentacion: SkuPresentacion;
  esRetornable: boolean;
  valorDeposito: number;
  // El SKU que se desarma EN este (ej. para la lata, el pack x6). Null si
  // nada se desarma en este SKU.
  padreDesarme: { id: string; cantidad: number } | null;
  stock: number;
  precioEfectivo: number | null;
  precioOtroMedio: number | null;
  origen: "excepcion" | "manual" | "recargo" | "sin_precio";
  bajoCostoEfectivo: boolean;
  vendidosUltimos30Dias: number;
  // Solo viaja al navegador de quien ya puede ver costos en pantalla
  // (ve_costos(): dueño y Olavarría), para poder advertir cuando un precio
  // tipeado a mano queda por debajo del costo -- CLAUDE.md, Promociones:
  // "advertir siempre si el precio final queda bajo el costo". Para el
  // resto llega en null, y el lápiz tampoco se les muestra.
  costoReferencia: number | null;
};

export type ComboData = ComboDef;
export type PromoCantidadData = PromoCantidadDef;

type MedioPago = "efectivo" | "debito" | "credito" | "transferencia" | "qr" | "mercado_pago" | "cuenta_dni";

// Una línea del ticket. `precioManual` y `recargoFrio` son el pedido del
// usuario 2026-10-17 y son independientes entre sí: el lápiz REEMPLAZA el
// precio del catálogo (un producto cargado mal, o sin precio), el recargo
// por frío se SUMA arriba de lo que haya (la Coca de la heladera). Se puede
// tener uno, el otro o los dos.
//
// Los dos son por unidad, y solo duran esta venta: el catálogo no se toca.
type LineaTicket = {
  skuId: string;
  cantidad: number;
  precioManual: number | null;
  recargoFrio: number;
  // Liquidación de consignación (2026-11-12): no null cuando esta unidad
  // viene de "Liquidar consignación" -- esa unidad ya salió del stock al
  // entregarse, así que confirmar_venta() no la descuenta de nuevo, y la
  // cantidad de esta línea no puede superar lo pendiente de ese item (ver
  // ConsignacionTicket más abajo).
  consignacionItemId: string | null;
};

function tieneAjustePrecio(l: LineaTicket) {
  return l.precioManual != null || l.recargoFrio > 0;
}

// Un precio tipeado a mano vale lo mismo pague como pague (decisión
// 2026-10-17: reemplaza al precio, no es un descuento), así que pisa tanto
// el de efectivo como el de otro medio. El recargo por frío, en cambio, se
// suma a los dos por igual y deja intacta la diferencia entre ellos: una
// Coca fría pagada en efectivo sigue teniendo su descuento.
function precioEfectivoLinea(l: LineaTicket, sku: SkuPos | undefined) {
  return (l.precioManual ?? sku?.precioEfectivo ?? 0) + l.recargoFrio;
}

function precioOtroMedioLinea(l: LineaTicket, sku: SkuPos | undefined) {
  return (l.precioManual ?? sku?.precioOtroMedio ?? 0) + l.recargoFrio;
}

// Lo que se manda a la base para dejar registrado CÓMO se llegó a ese
// precio (20261017090000_precio_manual_y_recargo_frio.sql). El precio ya
// viaja con el recargo adentro: esto es el rastro, no una parte de la
// cuenta. Una línea sin tocar no manda nada y se guarda como siempre.
function rastroAjuste(l: LineaTicket, sku: SkuPos | undefined) {
  if (!tieneAjustePrecio(l)) return {};
  return {
    recargo_frio: l.recargoFrio,
    precio_editado: l.precioManual != null,
    // null también cuando el producto no tenía precio cargado, que es el
    // caso que motivó el lápiz. Por eso `precio_editado` es una columna
    // aparte y no se deduce de este campo.
    precio_catalogo: l.precioManual == null ? null : (sku?.precioOtroMedio ?? null),
  };
}

// "Advertir siempre si el precio final queda bajo el costo" (CLAUDE.md,
// Promociones) también cuando el precio lo escribió una persona. Sin costo
// en las props -- que es lo que le llega a Laprida -- no hay nada que
// comparar y esto es siempre false.
function bajoCostoLinea(l: LineaTicket, sku: SkuPos | undefined) {
  if (!sku || sku.costoReferencia == null) return false;
  return precioEfectivoLinea(l, sku) < sku.costoReferencia;
}

// Producto particular: lo que se vende y no está (ni va a estar) en el
// catálogo -- una picada armada en el momento, una canasta de regalería con
// vinos distintos adentro. Pedido del usuario 2026-10-07. No tiene SKU, así
// que no mueve stock ni entra en promociones: el precio que se tipea es el
// precio final.
type ParticularTicket = { id: string; descripcion: string; precio: number; cantidad: number };

// Pago dividido: hasta 3 medios por venta (ver
// 20260919100000_venta_pagos.sql). Si hay más de un pago, o el único no es
// efectivo, se pierde el precio/descuento de efectivo para toda la venta
// -- decisión de negocio confirmada, no se prorratea por línea.
type Pago = { medioPago: MedioPago; monto: number };

// Consignación que se está liquidando en este ticket (2026-11-12, ver
// supabase/migrations/20261112090000_consignaciones.sql). `items` es la
// foto de lo pendiente al momento de cargarla: fija el tope de cada línea
// tagueada, no se recalcula mientras se edita el ticket.
export type ConsignacionTicket = {
  id: string;
  clienteNombre: string;
  items: { itemId: string; skuId: string; skuNombre: string; cantidadPendiente: number }[];
};

export type ConsignacionPosOpcion = ConsignacionTicket;

type Ticket = {
  id: string;
  lineas: LineaTicket[];
  particulares: ParticularTicket[];
  envaseChecked: Record<string, boolean>;
  pagos: Pago[];
  // Solo se usan en modoEnvio (ver PosClient) -- uno por ticket, para poder
  // tener más de un pedido de envío en espera con su propio moto/dirección.
  motomandado: string;
  direccionEnvio: string;
  // ¿Ya está pago? (2026-10-19) null = la cajera todavía no eligió, y sin
  // elegir no se puede cobrar.
  envioPagado: boolean | null;
  // Consignación que se liquida con este ticket, si corresponde. Null en
  // un ticket de venta normal.
  consignacion: ConsignacionTicket | null;
  // Pedido de la tienda online que se está cobrando en este ticket (tienda
  // online, fase 2). Null en una venta normal.
  pedidoWeb: PedidoWebPos | null;
  // Factura A pedida al cobrar con un medio que no es efectivo (2026-11-26):
  // si se completan los tres, la facturación automática emite A con estos
  // datos en vez de la B a Consumidor Final de siempre. Vacíos = como
  // siempre. Por ticket, igual que motomandado/dirección, para no pisarse
  // entre tickets abiertos a la vez.
  facturaACuit: string;
  facturaARazonSocial: string;
  facturaACondicionIvaId: string;
  // "Pagó con" (2026-12-31): lo que dio el cliente en billetes, para que el
  // POS calcule el vuelto. Es solo una cuenta en pantalla: no se guarda ni
  // toca la caja, que sigue registrando el total de la venta. Opcional, y
  // por ticket para que dos tickets en espera no se pisen.
  pagaCon: string;
};

function ticketVacio(id: string): Ticket {
  return {
    id,
    lineas: [],
    particulares: [],
    envaseChecked: {},
    pagos: [],
    motomandado: "",
    direccionEnvio: "",
    envioPagado: null,
    consignacion: null,
    pedidoWeb: null,
    facturaACuit: "",
    facturaARazonSocial: "",
    facturaACondicionIvaId: "",
    pagaCon: "",
  };
}

// Lo tipeado en "Pagó con", como lo escribiría cualquiera en el mostrador:
// "20000", "20.000" o "$20.000". El punto es de miles, la coma de decimales.
function leerMontoPagaCon(texto: string): number | null {
  const limpio = texto.replace(/[$\s.]/g, "").replace(",", ".");
  if (limpio === "") return null;
  const monto = Number(limpio);
  return Number.isFinite(monto) && monto > 0 ? monto : null;
}

// Orden pensado para los atajos F1-F5 (pedido del usuario 2026-09-21:
// "F5 poner crédito"; 2026-09-29: F3 transferencia y F4 débito). Cantidad se
// corrió a F6 y Nuevo ticket a F11 para hacerle lugar (ver useEffect de
// atajos globales más abajo).
//
// 2026-10-28: se agregan Mercado Pago y Cuenta DNI, discriminados del QR
// genérico (el dueño los quiere ver aparte en los cierres de caja). Van 2do
// y 3ro, justo después de Efectivo (pedido del usuario). No quedan F-keys
// libres sin pisar Cantidad/Entrada/Egresos/Ver precio/Buscar/Nuevo
// ticket/Cobrar (F6-F12), así que Débito y Crédito -- los menos usados en
// el local -- pierden su tecla dedicada: siguen eligiéndose con el mouse.
//
// El orden del array es el de los botones en pantalla: se mueven junto con
// la tecla, para que lo que se ve siga el orden F1, F2, F3... y no haya que
// buscar cuál es cuál.
const MEDIOS_BASE: { id: MedioPago; label: string; tecla?: string }[] = [
  { id: "efectivo", label: "Efectivo", tecla: "F1" },
  { id: "mercado_pago", label: "Mercado Pago", tecla: "F2" },
  { id: "cuenta_dni", label: "Cuenta DNI", tecla: "F3" },
  { id: "qr", label: "QR", tecla: "F4" },
  { id: "transferencia", label: "Transferencia", tecla: "F5" },
  { id: "debito", label: "Débito" },
  { id: "credito", label: "Crédito" },
];

// Mercado Pago y Transferencia, solo en Laprida (pedido del usuario
// 2026-11-06): esa sucursal no los usa y se saca la opción del mostrador,
// no de la base -- una venta vieja con alguno de los dos sigue intacta y
// confirmar_venta() sigue aceptándolos si llegaran por otra vía.
function mediosPago(esCentral: boolean) {
  return esCentral ? MEDIOS_BASE : MEDIOS_BASE.filter((m) => m.id !== "mercado_pago" && m.id !== "transferencia");
}

const ORIGEN_LABEL: Record<Tramo["origen"], string> = {
  combo: "Promo combo",
  cantidad: "Promo cantidad",
  excepcion: "Precio excepción",
  manual: "",
  recargo: "",
  sin_precio: "Sin precio cargado",
};

function textoBusqueda(sku: SkuPos) {
  return `${sku.marcaNombre ?? ""} ${sku.nombre} ${presentacionLabel(sku.presentacion)}`;
}

// "3*código" o "3*nombre" -> cantidad 3. Sin el patrón, cantidad 1 y el
// texto entero se usa para buscar.
function parseQuery(q: string): { cantidad: number; texto: string } {
  const m = q.match(/^(\d+)\*(.+)$/);
  if (m) return { cantidad: Math.max(1, parseInt(m[1], 10)), texto: m[2] };
  return { cantidad: 1, texto: q };
}

const inputClass =
  "w-full rounded-[6px] border border-border bg-bg px-[10px] py-[6px] text-[14.5px] text-text outline-none focus:border-moe";

// Precio de un producto en las listas del POS: el normal arriba y, cuando
// pagando en efectivo sale distinto, el de efectivo debajo (pedido del
// usuario 2026-10-14: "este vino vale 10000 y abajo que diga pagando en
// efectivo vale 9000").
//
// No contradice el "un solo total a la vista" de arquitectura.md 1.8: esa
// regla es sobre el TOTAL del ticket, que sigue siendo un solo número. Acá
// se trata del precio de cada producto en la lista, donde ver los dos es
// justamente lo que se necesita para contestarle al cliente.
function PrecioProducto({
  sku,
  alineado = "derecha",
}: {
  sku: SkuPos;
  alineado?: "derecha" | "izquierda";
}) {
  if (sku.precioEfectivo == null) {
    return <span className="tabular-nums text-text-3">sin precio</span>;
  }

  const lista = sku.precioOtroMedio ?? sku.precioEfectivo;

  // Sin diferencia no hay nada que aclarar: un solo número.
  if (lista === sku.precioEfectivo) {
    return <span className="tabular-nums text-text-2">{formatoMoneda.format(lista)}</span>;
  }

  return (
    <span
      className={`flex flex-col leading-tight ${
        alineado === "derecha" ? "items-end" : "items-start"
      }`}
    >
      <span className="tabular-nums text-text-2">{formatoMoneda.format(lista)}</span>
      <span className="tabular-nums text-[11.5px] text-ok">
        efectivo {formatoMoneda.format(sku.precioEfectivo)}
      </span>
    </span>
  );
}

// PinProvider tiene que envolver desde AFUERA a quien llama
// usePinOperaciones() -- por eso el componente exportado es un wrapper
// fino y todo el POS real vive en PosClientInner. Liquidar una
// consignación pide PIN igual que entregarla (2026-11-12).
export function PosClient(props: Parameters<typeof PosClientInner>[0]) {
  return (
    <PinProvider>
      <PosClientInner {...props} />
    </PinProvider>
  );
}

function PosClientInner({
  sucursalId,
  sucursalNombre,
  puedeFacturar,
  puedeTocarPrecios,
  condicionesIvaFacturaA = [],
  skus,
  combos,
  promosCantidad,
  estadoCaja,
  cajaId,
  cantidadTicketsHoy,
  empleados,
  modoEnvio = false,
  esCentral = false,
  consignacionesActivas = [],
  consignacionInicialId = null,
  pedidoWebInicial = null,
}: {
  sucursalId: string;
  sucursalNombre: string;
  puedeFacturar: boolean;
  // Condiciones de IVA válidas para Factura A (sin "Consumidor Final"),
  // para el campo rápido de Factura A al cobrar con débito/crédito/etc
  // (2026-11-26). Vacío en /envios, que nunca factura automático.
  condicionesIvaFacturaA?: { id: string; nombre: string }[];
  // Recargo por frío y lápiz de precio: dueño y encargado de Olavarría, no
  // Laprida (decisión del usuario 2026-10-17). confirmar_venta() lo vuelve
  // a chequear, esto solo decide si los íconos se dibujan.
  puedeTocarPrecios: boolean;
  skus: SkuPos[];
  combos: ComboData[];
  promosCantidad: PromoCantidadData[];
  estadoCaja: "sin_abrir" | "abierta" | "cerrada";
  cajaId: string | null;
  cantidadTicketsHoy: number;
  empleados: EmpleadoOpcion[];
  // Envíos (2026-09-21): mismo motor de venta, pero pide motomandado y
  // dirección a mano, nunca factura automático (el ticket impreso tiene
  // que ser siempre el interno, nunca la factura ARCA), y esconde los
  // accesos que no aplican a un pedido para delivery (Facturar,
  // Devoluciones).
  modoEnvio?: boolean;
  // Préstamos a proveedores (2026-10-31) solo se originan desde la central
  // (Olavarría, ver 20261031090000_prestamos_proveedor.sql): el acceso solo
  // se muestra mirando esa sucursal, aunque quien ve costos pueda estar
  // parado en la pantalla de Laprida.
  esCentral?: boolean;
  // Consignaciones activas de la central, para "Liquidar consignación"
  // (2026-11-12). Vacío en /envios y para quien no ve costos.
  consignacionesActivas?: ConsignacionPosOpcion[];
  // Llegó por "Liquidar en el POS" desde /vender/consignaciones
  // (?consignacion=id): se carga sola en el primer ticket al entrar.
  consignacionInicialId?: string | null;
  // Llegó por "Cargar en Envíos" / "Cobrar en el POS" desde la bandeja de
  // Pedidos web (?pedidoWeb=id): se carga solo en el primer ticket al entrar.
  pedidoWebInicial?: PedidoWebPos | null;
}) {
  const router = useRouter();
  const pedirPin = usePinOperaciones();
  const mediosBase = useMemo(() => mediosPago(esCentral), [esCentral]);
  const [tickets, setTickets] = useState<Ticket[]>(() => [ticketVacio("1")]);
  const [ticketActivoId, setTicketActivoId] = useState("1");
  const contadorTicketRef = useRef(1);

  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [lineaSeleccionada, setLineaSeleccionada] = useState<string | null>(null);
  const [editandoCantidadSkuId, setEditandoCantidadSkuId] = useState<string | null>(null);
  const [cantidadEditada, setCantidadEditada] = useState("");
  const [verPrecioAbierto, setVerPrecioAbierto] = useState(false);
  const [verPrecioQuery, setVerPrecioQuery] = useState("");
  const [movimientoTipo, setMovimientoTipo] = useState<"entrada" | "salida" | null>(null);
  const [movimientoMonto, setMovimientoMonto] = useState("");
  const [movimientoMotivo, setMovimientoMotivo] = useState("");
  const [movimientoError, setMovimientoError] = useState<string | null>(null);
  const [pendingMovimiento, startTransitionMovimiento] = useTransition();

  // Confirmación visible de que la venta se registró: el ticket se limpia
  // solo (para arrancar el siguiente), así que sin esto no queda ningún
  // rastro en pantalla de que la venta anterior se guardó.
  // El vuelto viaja con la confirmación porque el ticket (y con él el
  // "Pagó con") se limpia al cobrar: si la cajera cobró antes de dar el
  // vuelto, el número le sigue a la vista hasta la venta siguiente.
  const [ventaConfirmada, setVentaConfirmada] = useState<{ total: number; vuelto: number | null } | null>(null);
  const [ultimaVenta, setUltimaVenta] = useState<{
    id: string;
    comprobante: ComprobanteResumen | null;
    // Por qué esta venta no terminó facturada. null = no correspondía
    // (fue en efectivo), un texto = hay algo que resolver a mano.
    aviso: string | null;
  } | null>(null);
  const [mostrarPago, setMostrarPago] = useState(false);
  // Alta de un producto particular (picada, canasta de regalería): se pide
  // qué es y cuánto sale, nada más. No hay catálogo detrás.
  // Recargo por frío y lápiz de precio (2026-10-17): los dos editan el
  // precio de una línea del ticket, así que comparten el mismo popover.
  const [ajusteSkuId, setAjusteSkuId] = useState<string | null>(null);
  const [ajusteModo, setAjusteModo] = useState<"precio" | "frio">("precio");
  const [ajusteValor, setAjusteValor] = useState("");
  const [ajusteError, setAjusteError] = useState<string | null>(null);
  const [mostrarParticular, setMostrarParticular] = useState(false);
  const [particularDescripcion, setParticularDescripcion] = useState("");
  const [particularPrecio, setParticularPrecio] = useState("");
  const [particularCantidad, setParticularCantidad] = useState("1");
  const primerMedioRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Candado del cobro (2026-10-20: "no puede cobrarse una misma venta en el
  // mismo momento exacto"). El botón ya estaba bloqueado con `pending`,
  // pero los atajos de teclado -- el Enter del modal de pago, el F12 --
  // llamaban a confirmar() sin mirar nada, y el modal recién se cierra
  // cuando TERMINA todo: con la facturación automática esperando el CAE,
  // eso son hasta 30 segundos con la puerta abierta. Va en un ref y no en
  // un estado porque tiene que valer en el mismo tick, antes de cualquier
  // re-render.
  const cobrandoRef = useRef(false);

  // Una clave por cobro, no por intento: si el intento anterior cortó sin
  // respuesta (la plataforma corta la request mientras ARCA no contesta),
  // el reintento manda LA MISMA clave y la base lo reconoce como el mismo
  // cobro en vez de grabar una segunda venta. Por ticket, para que dos
  // tickets en espera no compartan clave.
  const clavesCobroRef = useRef<Record<string, string>>({});

  useEffect(() => {
    if (mostrarPago) primerMedioRef.current?.focus();
  }, [mostrarPago]);

  // La pistola escribe donde esté el foco, y cualquier cosa se lo lleva:
  // cobrar, tocar una línea del ticket, apretar "+", cerrar un modal. A
  // partir de ahí el escaneo siguiente se pierde en el aire y hay que
  // volver a hacer click en el buscador (pedido del usuario 2026-10-19:
  // "que la pistola una vez que escanee siempre permanezca en el buscador
  // de código de barra").
  //
  // Entonces el buscador se reclama el foco apenas nadie más lo necesita:
  // cuando se cierra un modal, y después de cada click que no haya caído
  // dentro de un campo de texto.
  const hayFocoAjeno =
    mostrarPago ||
    verPrecioAbierto ||
    mostrarParticular ||
    movimientoTipo !== null ||
    ajusteSkuId !== null ||
    editandoCantidadSkuId !== null;

  useEffect(() => {
    // Mientras hay un modal abierto el teclado es de él: el monto del pago,
    // el precio del lápiz, el motivo de la salida de caja.
    if (hayFocoAjeno) return;

    // Se acaba de cerrar uno (o de cobrar): el foco vuelve solo.
    searchInputRef.current?.focus();

    // Solo con mouse. En una tablet, robarle el foco a cada toque haría
    // aparecer el teclado en pantalla todo el tiempo.
    if (!window.matchMedia("(pointer: fine)").matches) return;

    function volverAlBuscador(e: MouseEvent) {
      const destino = e.target as HTMLElement | null;
      // Si el click cayó en un campo, es porque alguien quiere escribir
      // ahí (el motomandado, la dirección, la cantidad de una línea).
      if (destino?.closest("input, textarea, select, [contenteditable='true']")) return;
      searchInputRef.current?.focus();
    }

    document.addEventListener("click", volverAlBuscador);
    return () => document.removeEventListener("click", volverAlBuscador);
  }, [hayFocoAjeno]);

  const skuPorId = useMemo(() => new Map(skus.map((s) => [s.id, s])), [skus]);

  // Llegó desde "Liquidar en el POS" (/vender/consignaciones) con
  // ?consignacion=id: se carga una sola vez al entrar y se limpia el query
  // param para que un refresh no la vuelva a cargar en un ticket nuevo.
  const consignacionInicialCargadaRef = useRef(false);
  useEffect(() => {
    if (consignacionInicialCargadaRef.current || !consignacionInicialId) return;
    consignacionInicialCargadaRef.current = true;
    cargarConsignacion(consignacionInicialId);
    const params = new URLSearchParams(window.location.search);
    params.delete("consignacion");
    const resto = params.toString();
    router.replace(window.location.pathname + (resto ? `?${resto}` : ""));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Mismo mecanismo para un pedido de la tienda online: se carga una sola
  // vez y se limpia el query param para que un refresh no lo duplique.
  const pedidoWebCargadoRef = useRef(false);
  useEffect(() => {
    if (pedidoWebCargadoRef.current || !pedidoWebInicial) return;
    pedidoWebCargadoRef.current = true;
    cargarPedidoWeb(pedidoWebInicial);
    const params = new URLSearchParams(window.location.search);
    params.delete("pedidoWeb");
    const resto = params.toString();
    router.replace(window.location.pathname + (resto ? `?${resto}` : ""));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ticketActivo = tickets.find((t) => t.id === ticketActivoId) ?? tickets[0];
  const {
    lineas,
    particulares,
    envaseChecked,
    pagos,
    motomandado,
    direccionEnvio,
    envioPagado,
    facturaACuit,
    facturaARazonSocial,
    facturaACondicionIvaId,
    pagaCon,
  } = ticketActivo;

  // Un pedido web pagado por transferencia (2026-12-05) se cobra con ese medio
  // en las dos sucursales, aunque el mostrador de Laprida no lo ofrezca: el
  // cliente ya transfirió al alias de la empresa. Solo para ese ticket.
  const transferenciaWeb = ticketActivo.pedidoWeb?.medioPago === "transferencia";
  const medios = useMemo(() => {
    if (!transferenciaWeb || mediosBase.some((m) => m.id === "transferencia")) return mediosBase;
    const transferencia = MEDIOS_BASE.find((m) => m.id === "transferencia");
    return transferencia ? [...mediosBase, { ...transferencia, tecla: undefined }] : mediosBase;
  }, [mediosBase, transferenciaWeb]);

  function actualizarTicketActivo(fn: (t: Ticket) => Ticket) {
    setTickets((prev) => prev.map((t) => (t.id === ticketActivoId ? fn(t) : t)));
  }

  function nuevoTicket() {
    contadorTicketRef.current += 1;
    const id = String(contadorTicketRef.current);
    setTickets((prev) => [...prev, ticketVacio(id)]);
    setTicketActivoId(id);
    setLineaSeleccionada(null);
    setQuery("");
    searchInputRef.current?.focus();
  }

  function cerrarTicket(id: string) {
    if (tickets.length <= 1) return;
    const ticket = tickets.find((t) => t.id === id);
    if (
      ticket &&
      (ticket.lineas.length > 0 || ticket.particulares.length > 0) &&
      !window.confirm("Este ticket tiene productos sin cobrar. ¿Descartarlo?")
    ) {
      return;
    }
    const restantes = tickets.filter((t) => t.id !== id);
    setTickets(restantes);
    if (id === ticketActivoId) setTicketActivoId(restantes[0].id);
  }

  const { texto: textoQuery, cantidad: cantidadQuery } = parseQuery(query);

  const resultados = useMemo(() => {
    const q = textoQuery.trim();
    if (!q) return [];
    const yaEnCarrito = new Set(lineas.map((l) => l.skuId));
    return skus
      .filter((s) => !yaEnCarrito.has(s.id))
      .filter((s) => coincideFragmentos(textoBusqueda(s), q))
      .slice(0, 8);
  }, [skus, lineas, textoQuery]);

  const resultadosVerPrecio = useMemo(() => {
    const q = verPrecioQuery.trim();
    if (!q) return [];
    return skus.filter((s) => coincideFragmentos(textoBusqueda(s), q)).slice(0, 8);
  }, [skus, verPrecioQuery]);

  const accesos = useMemo(
    () =>
      [...skus]
        .filter((s) => s.vendidosUltimos30Dias > 0)
        .sort((a, b) => b.vendidosUltimos30Dias - a.vendidosUltimos30Dias)
        .slice(0, 10),
    [skus],
  );

  function obtenerBase(skuId: string) {
    const sku = skuPorId.get(skuId);
    return {
      precioEfectivo: sku?.precioEfectivo ?? null,
      origen: sku?.origen ?? "sin_precio",
      bajoCosto: sku?.bajoCostoEfectivo ?? false,
    };
  }

  // Las líneas con el precio tocado a mano no pasan por el motor de
  // promociones: una promo y un precio escrito por una persona son dos
  // respuestas distintas a "cuánto sale esto", y manda lo escrito
  // (confirmar_venta() además rechaza una línea que traiga las dos cosas).
  // A esas se les arma el tramo acá, con su precio y sin promoción.
  const tramosPorSku = useMemo(
    () => {
      const mapa = resolverTicketEfectivo(
        lineas.filter((l) => !tieneAjustePrecio(l)),
        combos,
        promosCantidad,
        obtenerBase,
      );
      for (const l of lineas) {
        if (!tieneAjustePrecio(l)) continue;
        const sku = skuPorId.get(l.skuId);
        mapa.set(l.skuId, [
          {
            cantidad: l.cantidad,
            precioUnitario: precioEfectivoLinea(l, sku),
            origen: "manual",
            promocionId: null,
            promocionNombre: null,
            bajoCosto: bajoCostoLinea(l, sku),
          },
        ]);
      }
      return mapa;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lineas, combos, promosCantidad, skus],
  );

  let totalOtroMedio = 0;
  let totalEfectivo = 0;
  let depositoTotal = 0;
  for (const l of lineas) {
    const sku = skuPorId.get(l.skuId);
    if (!sku) continue;
    totalOtroMedio += precioOtroMedioLinea(l, sku) * l.cantidad;
    if (sku.esRetornable && envaseChecked[l.skuId]) {
      depositoTotal += sku.valorDeposito * l.cantidad;
    }
  }
  for (const tramos of tramosPorSku.values()) {
    for (const t of tramos) totalEfectivo += t.precioUnitario * t.cantidad;
  }
  // Un particular vale lo mismo pague como pague: no tiene categoría, así
  // que no hay descuento por efectivo ni promoción que aplicarle.
  const totalParticulares = particulares.reduce((acc, p) => acc + p.precio * p.cantidad, 0);
  totalOtroMedio += totalParticulares;
  totalEfectivo += totalParticulares;

  totalOtroMedio += depositoTotal;
  totalEfectivo += depositoTotal;

  // Un combo se cobra como un todo: el reparto entre sus productos es una
  // cuenta interna (venta_items guarda un precio por línea), no un precio
  // que alguien haya decidido. Así que en pantalla no se muestra por
  // producto -- se muestra el nombre del combo y su total, igual que en el
  // ticket impreso (usuario 2026-10-08: "no quiero que figuren esos precios
  // hechos al azar").
  const combosDelTicket = new Map<string, { nombre: string; total: number }>();
  for (const tramos of tramosPorSku.values()) {
    for (const t of tramos) {
      if (t.origen !== "combo" || !t.promocionId) continue;
      const actual = combosDelTicket.get(t.promocionId) ?? {
        nombre: t.promocionNombre ?? "Combo",
        total: 0,
      };
      actual.total += t.precioUnitario * t.cantidad;
      combosDelTicket.set(t.promocionId, actual);
    }
  }

  const hayDescuento = Math.round(totalEfectivo) < Math.round(totalOtroMedio);
  const cantidadUnidades =
    lineas.reduce((acc, l) => acc + l.cantidad, 0) +
    particulares.reduce((acc, p) => acc + p.cantidad, 0);
  // Lo que decide si hay algo para cobrar: un ticket puede tener solo una
  // picada y ninguna línea de catálogo.
  const hayItems = lineas.length > 0 || particulares.length > 0;

  // Pago dividido: con más de un medio (o el único no siendo efectivo) se
  // pierde el precio de efectivo para toda la venta -- ver comentario en
  // el tipo Pago. sumaPagos/restante sirven para validar que lo tipeado
  // cierre exacto antes de dejar cobrar.
  const esEfectivoPuro = pagos.length === 1 && pagos[0].medioPago === "efectivo";
  // Ya se eligió un medio de pago y no es efectivo puro: ninguna promoción
  // aplica y cada unidad va a su precio individual (arquitectura.md 1.7,
  // "todas las promociones son solo en efectivo"; confirmar_venta() además
  // lo rechaza si la app intentara lo contrario). Una venta con pago
  // dividido tampoco es efectivo puro: parte se cobró con otro medio.
  const promosNoAplican = pagos.length > 0 && !esEfectivoPuro;
  const totalACobrar = esEfectivoPuro ? totalEfectivo : totalOtroMedio;
  // El último medio de pago se acomoda solo cuando cambia el total
  // (decisión del usuario 2026-10-17). Antes el monto quedaba congelado en
  // el valor que tenía al elegir el medio: se editaba un precio con el
  // lápiz, el total de arriba cambiaba, el del medio no, y al cobrar
  // saltaba "ajustá los montos" -- que con un solo medio era imposible de
  // hacer, porque el monto no era editable ni se podía sacar el medio.
  //
  // Se ajusta DURANTE el render y no en un useEffect: es el patrón que
  // documenta React para "corregir estado cuando cambia otro valor", no
  // dibuja el número viejo ni un instante, y no dispara el render extra
  // que sí tendría un efecto.
  //
  // La condición es que haya cambiado el TOTAL, nunca los pagos. Esa es la
  // diferencia entre acomodar y molestar: si se recalculara con cada
  // tecla, no se podría tipear "6000 en efectivo" para después dividir el
  // resto, porque lo pisaría al instante.
  const [totalAnterior, setTotalAnterior] = useState(totalACobrar);
  if (totalAnterior !== totalACobrar) {
    setTotalAnterior(totalACobrar);
    if (pagos.length > 0) {
      const ultimoIdx = pagos.length - 1;
      const otros = pagos.slice(0, ultimoIdx).reduce((acc, p) => acc + p.monto, 0);
      // Si se sacaron productos y lo ya cargado en los otros medios se pasa
      // del total, el último queda en cero y el aviso muestra lo que sobra:
      // un monto negativo no significa nada y la base lo rechaza igual.
      const ultimo = Math.max(0, Math.round((totalACobrar - otros) * 100) / 100);
      if (ultimo !== pagos[ultimoIdx].monto) {
        actualizarTicketActivo((t) => ({
          ...t,
          pagos: t.pagos.map((p, i) => (i === ultimoIdx ? { ...p, monto: ultimo } : p)),
        }));
      }
    }
  }

  const sumaPagos = pagos.reduce((acc, p) => acc + p.monto, 0);
  const restante = Math.round((totalACobrar - sumaPagos) * 100) / 100;

  // Vuelto (2026-12-31): solo mientras el total grande es el de efectivo
  // -- sin medio elegido todavía, o efectivo puro. Con tarjeta, QR o un
  // pago dividido no hay vuelto que dar. En /envios no va: la plata la
  // cobra el motomandado en la puerta, no la cajera.
  const muestraVuelto = !modoEnvio && hayItems && (pagos.length === 0 || esEfectivoPuro);
  const montoPagaCon = leerMontoPagaCon(pagaCon);
  // Negativo = el billete no alcanza; se muestra como "Faltan".
  const vuelto = muestraVuelto && montoPagaCon != null ? Math.round(montoPagaCon - totalEfectivo) : null;

  function agregarSku(sku: SkuPos, cantidad = 1) {
    // El cartel de la venta anterior se va cuando la cajera arranca la
    // siguiente, no por un temporizador -- ver el bloque del cartel.
    if (ventaConfirmada != null) setVentaConfirmada(null);
    actualizarTicketActivo((t) => {
      // Si este SKU es parte de la consignación que se está liquidando en
      // este ticket, la línea nace tagueada y topeada a lo pendiente -- no
      // hay forma de que un producto de la consignación entre como venta
      // normal por el buscador (2026-11-12).
      const itemConsignacion = t.consignacion?.items.find((i) => i.skuId === sku.id) ?? null;
      const tope = itemConsignacion?.cantidadPendiente;

      const idx = t.lineas.findIndex((l) => l.skuId === sku.id);
      let lineas: LineaTicket[];
      if (idx >= 0) {
        lineas = [...t.lineas];
        const nueva = lineas[idx].cantidad + cantidad;
        lineas[idx] = { ...lineas[idx], cantidad: tope != null ? Math.min(tope, nueva) : nueva };
      } else {
        lineas = [
          ...t.lineas,
          {
            skuId: sku.id,
            cantidad: tope != null ? Math.min(tope, cantidad) : cantidad,
            precioManual: null,
            recargoFrio: 0,
            consignacionItemId: itemConsignacion?.itemId ?? null,
          },
        ];
      }
      const envaseChecked =
        sku.esRetornable && !(sku.id in t.envaseChecked)
          ? { ...t.envaseChecked, [sku.id]: true }
          : t.envaseChecked;
      return { ...t, lineas, envaseChecked };
    });
    setLineaSeleccionada(sku.id);
    setQuery("");
    // Si el producto entró por click en la lista de resultados, el foco se
    // quedó en el resultado: sin esto, el escaneo siguiente se pierde.
    searchInputRef.current?.focus();
  }

  // El tope de una línea de consignación es lo pendiente AL CARGARLA (la
  // foto en t.consignacion.items), no "lo que queda después de mis
  // ediciones": eso es lo que ya garantiza que nunca se pueda vender más
  // de lo que salió en esa consignación.
  function topeConsignacion(t: Ticket, skuId: string) {
    return t.consignacion?.items.find((i) => i.skuId === skuId)?.cantidadPendiente ?? null;
  }

  function ajustarCantidad(skuId: string, delta: number) {
    actualizarTicketActivo((t) => {
      const tope = topeConsignacion(t, skuId);
      return {
        ...t,
        lineas: t.lineas
          .map((l) => {
            if (l.skuId !== skuId) return l;
            const nueva = l.cantidad + delta;
            return { ...l, cantidad: tope != null ? Math.min(tope, nueva) : nueva };
          })
          .filter((l) => l.cantidad > 0),
      };
    });
  }

  function fijarCantidad(skuId: string, cantidad: number) {
    actualizarTicketActivo((t) => {
      const tope = topeConsignacion(t, skuId);
      const final = tope != null ? Math.min(tope, cantidad) : cantidad;
      return {
        ...t,
        lineas:
          final > 0
            ? t.lineas.map((l) => (l.skuId === skuId ? { ...l, cantidad: final } : l))
            : t.lineas.filter((l) => l.skuId !== skuId),
      };
    });
  }

  function quitarLinea(skuId: string) {
    actualizarTicketActivo((t) => ({ ...t, lineas: t.lineas.filter((l) => l.skuId !== skuId) }));
    setLineaSeleccionada(null);
  }

  // Carga una consignación activa en el ticket: si el ticket de hoy está
  // vacío se usa ese, si no se abre uno nuevo (2026-11-12). Cada item
  // entra como línea con cantidad = pendiente (todo vendido por default,
  // la cajera baja lo que no se vendió) y tageada para que
  // confirmar_venta() no descuente stock de nuevo.
  function cargarConsignacion(consignacionId: string) {
    const opcion = consignacionesActivas.find((c) => c.id === consignacionId);
    if (!opcion) return;

    const lineasIniciales: LineaTicket[] = opcion.items.map((item) => ({
      skuId: item.skuId,
      cantidad: item.cantidadPendiente,
      precioManual: null,
      recargoFrio: 0,
      consignacionItemId: item.itemId,
    }));

    const ticketLibre =
      ticketActivo.lineas.length === 0 &&
      ticketActivo.particulares.length === 0 &&
      ticketActivo.consignacion === null;

    if (ticketLibre) {
      actualizarTicketActivo((t) => ({ ...t, lineas: lineasIniciales, consignacion: opcion }));
    } else {
      contadorTicketRef.current += 1;
      const id = String(contadorTicketRef.current);
      setTickets((prev) => [
        ...prev,
        { ...ticketVacio(id), lineas: lineasIniciales, consignacion: opcion },
      ]);
      setTicketActivoId(id);
    }
    setLineaSeleccionada(null);
    setQuery("");
    searchInputRef.current?.focus();
  }

  // Carga un pedido de la tienda online en un ticket. Las líneas son solo
  // producto y cantidad: el precio lo calcula este POS con su motor (el de la
  // web es de referencia). Si el pedido es con envío, la dirección viene
  // cargada y "¿ya está pago?" arranca en NO: en la web se paga en efectivo
  // al recibir. El motomandado lo completa la cajera.
  function cargarPedidoWeb(pedido: PedidoWebPos) {
    const lineasIniciales: LineaTicket[] = [];
    let faltantes = 0;
    for (const l of pedido.lineas) {
      if (!skuPorId.has(l.skuId)) {
        faltantes += 1;
        continue;
      }
      lineasIniciales.push({
        skuId: l.skuId,
        cantidad: l.cantidad,
        precioManual: null,
        recargoFrio: 0,
        consignacionItemId: null,
      });
    }

    const datos: Partial<Ticket> = {
      lineas: lineasIniciales,
      pedidoWeb: pedido,
      // Transferencia: el cliente ya pagó los productos (la empleada confirmó
      // que entró la plata antes de aceptar el pedido), así que el medio viene
      // elegido y el monto se acomoda solo al total en cuanto hay líneas. El
      // envío NO entra en la transferencia: lo cobra el repartidor en efectivo
      // y no pasa por el POS (decisión del 2026-12-05).
      ...(pedido.medioPago === "transferencia" ? { pagos: [{ medioPago: "transferencia" as const, monto: 0 }] } : {}),
      ...(modoEnvio
        ? {
            direccionEnvio: pedido.direccion ?? "",
            envioPagado: pedido.medioPago === "transferencia" ? true : false,
          }
        : {}),
    };

    const ticketLibre =
      ticketActivo.lineas.length === 0 &&
      ticketActivo.particulares.length === 0 &&
      ticketActivo.consignacion === null &&
      ticketActivo.pedidoWeb === null;

    if (ticketLibre) {
      actualizarTicketActivo((t) => ({ ...t, ...datos }));
    } else {
      contadorTicketRef.current += 1;
      const id = String(contadorTicketRef.current);
      setTickets((prev) => [...prev, { ...ticketVacio(id), ...datos }]);
      setTicketActivoId(id);
    }
    if (faltantes > 0) {
      setError(
        `${faltantes} producto${faltantes > 1 ? "s" : ""} del pedido no está${faltantes > 1 ? "n" : ""} en el catálogo y no se cargó: agregalo a mano si hace falta.`,
      );
    }
    setLineaSeleccionada(null);
    setQuery("");
    searchInputRef.current?.focus();
  }

  // Soltar el pedido web de este ticket: vacía el ticket y no toca el pedido
  // (sigue esperando en la bandeja). Nada se grabó todavía.
  function soltarPedidoWeb() {
    actualizarTicketActivo((t) => ({
      ...t,
      pedidoWeb: null,
      lineas: [],
      particulares: [],
      pagos: [],
      direccionEnvio: "",
      envioPagado: null,
    }));
  }

  // Se arrepintió / eligió la consignación equivocada: suelta el ticket
  // sin tocar la consignación en la base (nada se grabó todavía).
  function cancelarConsignacion() {
    actualizarTicketActivo((t) => ({
      ...t,
      consignacion: null,
      lineas: t.lineas.filter((l) => l.consignacionItemId == null),
    }));
  }

  const [pendingSinVenta, startTransitionSinVenta] = useTransition();
  const [errorSinVenta, setErrorSinVenta] = useState<string | null>(null);

  // El cliente no vendió nada: devuelve todo. No hay cobro de por medio,
  // así que no pasa por confirmar_venta() -- solo repone stock y cierra
  // (ver liquidar_consignacion_sin_venta()).
  async function devolverConsignacionSinVenta() {
    const consignacionActiva = ticketActivo.consignacion;
    if (!consignacionActiva) return;
    setErrorSinVenta(null);

    const pin = await pedirPin();
    if (!pin) return;

    startTransitionSinVenta(async () => {
      const resultado = await liquidarConsignacionSinVenta(consignacionActiva.id, pin);
      if ("error" in resultado) {
        setErrorSinVenta(resultado.error);
        return;
      }
      actualizarTicketActivo((t) => ({
        ...t,
        consignacion: null,
        lineas: t.lineas.filter((l) => l.consignacionItemId == null),
      }));
      router.refresh();
    });
  }

  function alternarEnvase(skuId: string) {
    actualizarTicketActivo((t) => ({ ...t, envaseChecked: { ...t.envaseChecked, [skuId]: !t.envaseChecked[skuId] } }));
  }

  // Elegir el primer (y hasta ahora único) medio: comportamiento rápido de
  // siempre, un click y ya está el monto completo cargado.
  function elegirMedioUnico(m: MedioPago) {
    const monto = m === "efectivo" ? totalEfectivo : totalOtroMedio;
    actualizarTicketActivo((t) => ({ ...t, pagos: [{ medioPago: m, monto }] }));
  }

  // Agrega un segundo/tercer medio con el resto pendiente ya calculado
  // (con el total "otro medio", porque a partir de acá deja de ser 100%
  // efectivo). La cajera puede después ajustar los montos a mano.
  function agregarMedioAdicional() {
    if (pagos.length === 0 || pagos.length >= 3) return;
    const sumaActual = pagos.reduce((acc, p) => acc + p.monto, 0);
    const restanteAgregar = Math.max(0, Math.round((totalOtroMedio - sumaActual) * 100) / 100);
    const medioLibre = medios.find((m) => !pagos.some((p) => p.medioPago === m.id))?.id ?? "debito";
    actualizarTicketActivo((t) => ({ ...t, pagos: [...t.pagos, { medioPago: medioLibre, monto: restanteAgregar }] }));
  }

  function quitarMedio(index: number) {
    actualizarTicketActivo((t) => ({ ...t, pagos: t.pagos.filter((_, i) => i !== index) }));
  }

  // Solo cambia el medio. El monto lo acomoda el efecto de arriba: pasar
  // de efectivo a QR cambia el total (se cae la promo), y eso es
  // exactamente lo que ese efecto escucha. Recalcularlo también acá lo
  // ajustaría dos veces.
  function cambiarMedioPago(index: number, medio: MedioPago) {
    actualizarTicketActivo((t) => ({
      ...t,
      pagos: t.pagos.map((p, i) => (i === index ? { ...p, medioPago: medio } : p)),
    }));
  }

  function cambiarMontoPago(index: number, monto: number) {
    actualizarTicketActivo((t) => ({
      ...t,
      pagos: t.pagos.map((p, i) => (i === index ? { ...p, monto } : p)),
    }));
  }

  function moverSeleccion(delta: number) {
    if (lineas.length === 0) return;
    const idx = lineas.findIndex((l) => l.skuId === lineaSeleccionada);
    const siguiente = idx < 0 ? 0 : Math.min(lineas.length - 1, Math.max(0, idx + delta));
    setLineaSeleccionada(lineas[siguiente].skuId);
  }

  function abrirEdicionCantidad(skuId: string) {
    const linea = lineas.find((l) => l.skuId === skuId);
    if (!linea) return;
    setEditandoCantidadSkuId(skuId);
    setCantidadEditada(String(linea.cantidad));
  }

  function confirmarEdicionCantidad() {
    if (!editandoCantidadSkuId) return;
    const n = parseInt(cantidadEditada, 10);
    if (Number.isFinite(n) && n > 0) fijarCantidad(editandoCantidadSkuId, n);
    setEditandoCantidadSkuId(null);
  }

  function onScanKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const q = textoQuery.trim();
    if (!q) {
      // Primer Enter con el campo vacío: abre "¿Cómo paga?" (el segundo
      // Enter que cobra de verdad se maneja a nivel global más abajo,
      // porque el modal le saca el foco a este input apenas se abre).
      if (hayItems) setMostrarPago(true);
      return;
    }

    const porCodigoBarras = skus.find((s) => s.codigoBarras === q);
    if (porCodigoBarras) {
      agregarSku(porCodigoBarras, cantidadQuery);
      return;
    }
    if (resultados.length === 1) {
      agregarSku(resultados[0], cantidadQuery);
    }
  }

  // Cadena de desarme (arquitectura.md 1.3): sube hasta 2 niveles (pack x6,
  // pack x24) buscando de dónde sacar el faltante. Se encadena sola, el
  // encargado solo aprieta un botón.
  function sugerirDesarme(sku: SkuPos, faltante: number) {
    const padreInfo = sku.padreDesarme;
    if (!padreInfo) return null;
    const padre = skuPorId.get(padreInfo.id);
    if (!padre) return null;

    const necesitaPadre = Math.ceil(faltante / padreInfo.cantidad);

    if (padre.stock >= necesitaPadre) {
      return [{ skuId: padre.id, cantidad: necesitaPadre }];
    }

    const abueloInfo = padre.padreDesarme;
    if (!abueloInfo) return null;
    const abuelo = skuPorId.get(abueloInfo.id);
    if (!abuelo) return null;

    const padreFaltante = necesitaPadre - Math.max(padre.stock, 0);
    const necesitaAbuelo = Math.ceil(padreFaltante / abueloInfo.cantidad);
    if (abuelo.stock >= necesitaAbuelo) {
      return [
        { skuId: abuelo.id, cantidad: necesitaAbuelo },
        { skuId: padre.id, cantidad: necesitaPadre },
      ];
    }
    return null;
  }

  // Se ejecuta solo, sin avisar ni pedir confirmación (decisión del
  // usuario 2026-09-20: en horario de mucha demanda no se pueden detener a
  // clickear nada). Recorre las líneas del ticket en orden; cada
  // desarmar_sku() es atómico y usa el stock real al momento de llamarla,
  // así que si dos líneas del mismo ticket tiran del mismo pack padre, la
  // segunda ya ve el stock actualizado por la primera.
  async function autoDesarmarFaltantes(): Promise<{ error: string } | { ok: true }> {
    for (const l of lineas) {
      const sku = skuPorId.get(l.skuId);
      if (!sku) continue;
      const faltante = Math.max(0, l.cantidad - sku.stock);
      if (faltante <= 0) continue;
      const cadena = sugerirDesarme(sku, faltante);
      if (!cadena) continue;
      const resultado = await desarmarParaVenta(sucursalId, cadena);
      if ("error" in resultado) return resultado;
    }
    return { ok: true };
  }

  // Las líneas de producto particular son iguales con cualquier medio de
  // pago: precio final, sin promoción ni descuento.
  function lineasParticulares(): LineaVenta[] {
    return particulares.map((p) => ({
      sku_id: null,
      descripcion: p.descripcion,
      cantidad: p.cantidad,
      precio_unitario: p.precio,
      precio_lista_unitario: p.precio,
      promocion_id: null,
      con_envase: false,
    }));
  }

  function abrirParticular() {
    setParticularDescripcion("");
    setParticularPrecio("");
    setParticularCantidad("1");
    setMostrarParticular(true);
  }

  function agregarParticular() {
    const descripcion = particularDescripcion.trim();
    const precio = Number(particularPrecio);
    const cantidad = Number(particularCantidad);

    if (!descripcion) {
      setError("Escribí qué estás vendiendo.");
      return;
    }
    if (particularPrecio.trim() === "" || !Number.isFinite(precio) || precio < 0) {
      setError("Cargá el precio del producto particular.");
      return;
    }
    if (!Number.isInteger(cantidad) || cantidad <= 0) {
      setError("La cantidad tiene que ser un número entero mayor a cero.");
      return;
    }

    setError(null);
    actualizarTicketActivo((t) => ({
      ...t,
      particulares: [
        ...t.particulares,
        { id: crypto.randomUUID(), descripcion, precio, cantidad },
      ],
    }));
    setMostrarParticular(false);
  }

  function quitarParticular(id: string) {
    actualizarTicketActivo((t) => ({
      ...t,
      particulares: t.particulares.filter((p) => p.id !== id),
    }));
  }

  function abrirAjuste(skuId: string, modo: "precio" | "frio") {
    const l = lineas.find((x) => x.skuId === skuId);
    const sku = skuPorId.get(skuId);
    // El lápiz arranca con el precio que se está por cobrar (el de la
    // última edición, o el del catálogo) para corregirlo en vez de
    // escribirlo de cero. El recargo arranca vacío salvo que ya tenga uno.
    const actual =
      modo === "precio" ? (l?.precioManual ?? sku?.precioOtroMedio ?? null) : (l?.recargoFrio ?? 0);
    setAjusteSkuId(skuId);
    setAjusteModo(modo);
    setAjusteValor(actual == null || actual === 0 ? "" : String(actual));
    setAjusteError(null);
  }

  function cerrarAjuste() {
    setAjusteSkuId(null);
    setAjusteError(null);
  }

  function guardarAjuste() {
    if (!ajusteSkuId) return;
    const valor = Number(ajusteValor);
    if (ajusteValor.trim() === "" || !Number.isFinite(valor) || valor < 0) {
      setAjusteError("Escribí un monto en pesos, sin signos ni letras.");
      return;
    }
    const skuId = ajusteSkuId;
    const modo = ajusteModo;
    actualizarTicketActivo((t) => ({
      ...t,
      lineas: t.lineas.map((l) =>
        l.skuId !== skuId
          ? l
          : modo === "precio"
            ? { ...l, precioManual: valor }
            : { ...l, recargoFrio: valor },
      ),
    }));
    cerrarAjuste();
  }

  // Volver atrás: cada uno se saca por su lado, porque son independientes
  // (se puede querer dejar el recargo y soltar el precio a mano, o al
  // revés).
  function sacarAjuste(skuId: string, modo: "precio" | "frio") {
    actualizarTicketActivo((t) => ({
      ...t,
      lineas: t.lineas.map((l) =>
        l.skuId !== skuId
          ? l
          : modo === "precio"
            ? { ...l, precioManual: null }
            : { ...l, recargoFrio: 0 },
      ),
    }));
    cerrarAjuste();
  }

  function construirLineasVenta(esEfectivoPuro: boolean): LineaVenta[] {
    if (!esEfectivoPuro) {
      return lineas.map((l): LineaVenta => {
        const sku = skuPorId.get(l.skuId);
        const precio = precioOtroMedioLinea(l, sku);
        return {
          sku_id: l.skuId,
          cantidad: l.cantidad,
          precio_unitario: precio,
          precio_lista_unitario: precio,
          promocion_id: null,
          con_envase: Boolean(sku?.esRetornable && envaseChecked[l.skuId]),
          consignacion_item_id: l.consignacionItemId,
          ...rastroAjuste(l, sku),
        };
      }).concat(lineasParticulares());
    }

    const resultado: LineaVenta[] = [];
    for (const l of lineas) {
      const sku = skuPorId.get(l.skuId);
      if (!sku) continue;
      const tramos = tramosPorSku.get(l.skuId) ?? [];
      for (const t of tramos) {
        resultado.push({
          sku_id: l.skuId,
          cantidad: t.cantidad,
          precio_unitario: t.precioUnitario,
          // Con precio tocado a mano el de lista también lleva el recargo:
          // así la diferencia entre los dos sigue siendo el descuento por
          // efectivo y nada más (con el lápiz no hay diferencia, porque el
          // precio escrito reemplaza a los dos).
          precio_lista_unitario: tieneAjustePrecio(l)
            ? precioOtroMedioLinea(l, sku)
            : (sku.precioOtroMedio ?? t.precioUnitario),
          promocion_id: t.promocionId,
          con_envase: Boolean(sku.esRetornable && envaseChecked[l.skuId]),
          consignacion_item_id: l.consignacionItemId,
          ...rastroAjuste(l, sku),
        });
      }
    }
    return resultado.concat(lineasParticulares());
  }

  async function confirmar() {
    if (estadoCaja !== "abierta") {
      setError("La caja de hoy ya está cerrada.");
      return;
    }
    if (!hayItems) {
      setError("El ticket no tiene productos.");
      return;
    }
    if (pagos.length === 0) {
      setError("Elegí el medio de pago antes de cobrar.");
      return;
    }
    if (restante !== 0) {
      setError(
        restante > 0
          ? `Faltan ${formatoMoneda.format(restante)} por asignar a algún medio de pago.`
          : `Sobran ${formatoMoneda.format(-restante)}: ajustá los montos para que sumen el total.`,
      );
      return;
    }
    if (modoEnvio && (!motomandado.trim() || !direccionEnvio.trim())) {
      setError("Completá el motomandado y la dirección antes de cobrar.");
      return;
    }
    if (modoEnvio && envioPagado === null) {
      setError("Marcá si el pedido ya está pago antes de cobrar.");
      return;
    }
    // Factura A pedida al cobrar (2026-11-26): si se completó algo, los
    // tres datos son obligatorios -- a medias no se puede facturar.
    const pideFacturaA =
      facturaACuit.trim() !== "" || facturaARazonSocial.trim() !== "" || facturaACondicionIvaId !== "";
    if (pideFacturaA) {
      const problemaCuit = errorDeCuit(facturaACuit);
      if (problemaCuit) {
        setError(`Factura A: ${problemaCuit}`);
        return;
      }
      if (!facturaARazonSocial.trim()) {
        setError("Factura A: falta la razón social del cliente.");
        return;
      }
      if (!facturaACondicionIvaId) {
        setError("Factura A: falta la condición de IVA del cliente.");
        return;
      }
    }
    setError(null);

    // Ya hay un cobro en vuelo: esto no es una venta nueva, es el mismo
    // cobro apretado dos veces (el Enter de la pistola, el dedo apoyado,
    // la espera de ARCA que parece que se colgó). Se ignora. Se marca ANTES
    // de pedir el PIN de consignación, si corresponde: si no, el Enter con
    // el que se confirma el PIN (que no le hace stopPropagation al atajo
    // global) dispararía un segundo confirmar() mientras el primero espera.
    if (cobrandoRef.current) return;
    cobrandoRef.current = true;

    const consignacionActiva = ticketActivo.consignacion;
    let pinConsignacion: string | null = null;
    if (consignacionActiva) {
      pinConsignacion = await pedirPin();
      if (!pinConsignacion) {
        cobrandoRef.current = false;
        return;
      }
    }

    const ticketCobrado = ticketActivoId;
    // Un pedido web se cobra con SU id como clave: así el mismo pedido no
    // puede terminar en dos ventas aunque se vuelva a cargar (un cobro, una
    // venta). Cualquier otro ticket genera su clave como siempre.
    const pedidoWebActivo = ticketActivo.pedidoWeb;
    const claveCobro = pedidoWebActivo
      ? pedidoWebActivo.id
      : (clavesCobroRef.current[ticketCobrado] ??= crypto.randomUUID());
    const totalCobrado = totalACobrar;
    // Solo un vuelto que se da: si el billete no alcanzaba, no hay nada que
    // recordarle a la cajera después de cobrar.
    const vueltoCobrado = esEfectivoPuro && vuelto != null && vuelto >= 0 ? vuelto : null;
    const pagosVenta: PagoVenta[] = pagos.map((p) => ({ medio_pago: p.medioPago, monto: p.monto }));
    const facturaAParaCobrar = pideFacturaA
      ? {
          cuit: facturaACuit.trim(),
          razonSocial: facturaARazonSocial.trim(),
          condicionIvaReceptorId: facturaACondicionIvaId,
        }
      : null;
    startTransition(async () => {
      try {
        const desarme = await autoDesarmarFaltantes();
        if ("error" in desarme) {
          setError(desarme.error);
          return;
        }
        const resultado = await confirmarVenta(
          sucursalId,
          pagosVenta,
          construirLineasVenta(esEfectivoPuro),
          claveCobro,
          modoEnvio
            ? {
                motomandado: motomandado.trim(),
                direccionEnvio: direccionEnvio.trim(),
                pagado: envioPagado,
              }
            : undefined,
          consignacionActiva && pinConsignacion
            ? { id: consignacionActiva.id, pin: pinConsignacion }
            : undefined,
          pedidoWebActivo?.id,
          facturaAParaCobrar,
        );
        if ("error" in resultado) {
          // La clave NO se borra: si el error fue "la caja ya está
          // cerrada" no se grabó nada y da igual, pero si fue un corte en
          // el camino la venta puede estar grabada, y el reintento tiene
          // que viajar con la misma clave para que no se cobre de nuevo.
          setError(resultado.error);
          return;
        }

        // Cobro cerrado: la clave ya cumplió. El próximo cobro de este
        // mostrador arranca con una nueva, así que dos ventas iguales a
        // propósito siguen siendo dos ventas.
        delete clavesCobroRef.current[ticketCobrado];

        const restantes = tickets.filter((t) => t.id !== ticketCobrado);
        if (restantes.length > 0) {
          setTickets(restantes);
          setTicketActivoId(restantes[0].id);
        } else {
          contadorTicketRef.current += 1;
          const nuevoId = String(contadorTicketRef.current);
          setTickets([ticketVacio(nuevoId)]);
          setTicketActivoId(nuevoId);
        }

        setMostrarPago(false);
        setLineaSeleccionada(null);
        setUltimaVenta({
          id: resultado.id,
          comprobante: resultado.comprobante,
          aviso: resultado.avisoFacturacion,
        });

        setVentaConfirmada({ total: totalCobrado, vuelto: vueltoCobrado });

        // Cobrando desde el panel no se cierra ningún modal, así que el
        // efecto de arriba no se entera: el foco se devuelve a mano para que
        // el primer escaneo de la venta siguiente no se pierda.
        searchInputRef.current?.focus();

        router.refresh();
      } finally {
        // Pase lo que pase se suelta el candado: si no, un error dejaría el
        // POS sin poder cobrar hasta recargar la página.
        cobrandoRef.current = false;
      }
    });
  }

  function abrirMovimientoCaja(tipo: "entrada" | "salida") {
    if (!cajaId) return;
    setMovimientoTipo(tipo);
    setMovimientoMonto("");
    setMovimientoMotivo("");
    setMovimientoError(null);
  }

  function confirmarMovimientoCaja() {
    if (!movimientoTipo || !cajaId) return;
    const monto = Number(movimientoMonto);
    if (!Number.isFinite(monto) || monto <= 0) {
      setMovimientoError("Ingresá un monto válido.");
      return;
    }
    if (!movimientoMotivo.trim()) {
      setMovimientoError("El motivo es obligatorio.");
      return;
    }
    startTransitionMovimiento(async () => {
      const resultado = await registrarMovimientoCaja(cajaId, movimientoTipo, monto, movimientoMotivo.trim());
      if ("error" in resultado) {
        setMovimientoError(resultado.error);
        return;
      }
      setMovimientoTipo(null);
      router.refresh();
    });
  }

  // Atajos globales de teclado -- pensados para que la cajera no tenga que
  // soltar el teclado. F5 se intercepta SIEMPRE (si no, el navegador
  // recarga la página y se pierden los tickets en espera).
  useEffect(() => {
    function onKeyDown(e: globalThis.KeyboardEvent) {
      // Doble Enter para cobrar (pedido del usuario 2026-09-21): el primer
      // Enter (con el buscador vacío, ver onScanKeyDown) abre "¿Cómo
      // paga?"; acá, con el modal ya abierto y un medio+monto que ya
      // cierran, el segundo Enter cobra directo. Va a nivel global (no
      // atado al input) porque el modal le saca el foco al buscador apenas
      // se abre.
      if (e.key === "Enter" && mostrarPago && pagos.length > 0 && restante === 0) {
        e.preventDefault();
        // Tecla mantenida apretada: el navegador repite el evento decenas
        // de veces por segundo. Un cobro se pide una vez (2026-10-20).
        if (e.repeat) return;
        confirmar();
        return;
      }
      if (e.key === "F1" || e.key === "F2" || e.key === "F3" || e.key === "F4" || e.key === "F5") {
        e.preventDefault();
        if (lineas.length === 0) return;
        const medio = {
          F1: "efectivo",
          F2: "mercado_pago",
          F3: "cuenta_dni",
          F4: "qr",
          F5: "transferencia",
        } as const;
        // Laprida no tiene botón para Mercado Pago ni Transferencia: el
        // atajo tampoco los deja elegir, si no la tecla seguiría
        // habilitando lo que el mostrador esconde.
        const medioElegido = medio[e.key];
        if (!medios.some((m) => m.id === medioElegido)) return;
        elegirMedioUnico(medioElegido);
        return;
      }
      if (e.key === "F6") {
        e.preventDefault();
        if (lineaSeleccionada) abrirEdicionCantidad(lineaSeleccionada);
        return;
      }
      if (e.key === "F9") {
        e.preventDefault();
        setVerPrecioAbierto(true);
        return;
      }
      if (e.key === "F10") {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }
      if (e.key === "F11") {
        e.preventDefault();
        nuevoTicket();
        return;
      }
      if (e.key === "F12") {
        e.preventDefault();
        if (e.repeat) return;
        if (!hayItems) return;
        if (pagos.length > 0 && restante === 0) confirmar();
        else setMostrarPago(true);
        return;
      }
      if (e.key === "F7") {
        e.preventDefault();
        abrirMovimientoCaja("entrada");
        return;
      }
      if (e.key === "F8") {
        e.preventDefault();
        abrirMovimientoCaja("salida");
        return;
      }

      const enCampoTexto = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
      if (enCampoTexto) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        moverSeleccion(1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        moverSeleccion(-1);
      } else if (e.key === "Delete") {
        e.preventDefault();
        if (lineaSeleccionada) quitarLinea(lineaSeleccionada);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lineas, lineaSeleccionada, pagos, restante, tickets, ticketActivoId, cajaId, mostrarPago, medios]);

  if (estadoCaja === "sin_abrir") {
    return (
      <AbrirCajaForm
        sucursalId={sucursalId}
        sucursalNombre={sucursalNombre}
        empleados={empleados}
      />
    );
  }

  // Selector de medios de pago -- reusado en el panel siempre visible y en
  // el modal "¿Cómo paga?". Arranca mostrando los 4 medios en botones
  // grandes (elige uno, listo); en cuanto hay un pago cargado, cada medio
  // pasa a ser una fila editable con "+ dividir en otro medio" para sumar
  // hasta 3.
  function renderSelectorPagos(refPrimerBoton?: typeof primerMedioRef) {
    if (pagos.length === 0) {
      return (
        <div className="mb-2 grid grid-cols-2 gap-[7px]">
          {medios.map((m, i) => (
            <button
              key={m.id}
              ref={i === 0 ? refPrimerBoton : undefined}
              type="button"
              onClick={() => elegirMedioUnico(m.id)}
              className="flex items-center justify-between rounded-card border border-border bg-bg px-[8px] py-[8px] text-left text-[14px] font-medium text-text hover:bg-bg-2"
            >
              {m.label}
              {m.tecla && (
                <kbd className="rounded-[4px] border border-border bg-bg-2 px-[5px] py-[1px] text-[12px] font-medium text-text-3">
                  {m.tecla}
                </kbd>
              )}
            </button>
          ))}
        </div>
      );
    }

    return (
      <div className="mb-2 flex flex-col gap-[6px]">
        {pagos.map((p, i) => (
          <div key={i} className="flex items-center gap-[6px]">
            <select
              value={p.medioPago}
              onChange={(e) => cambiarMedioPago(i, e.target.value as MedioPago)}
              className="rounded-[6px] border border-border bg-bg px-[6px] py-[5px] text-[14px] text-text outline-none focus:border-moe"
            >
              {medios.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
            {/* Editable siempre, aunque sea el único medio: es lo que
                permite cobrar 6000 en efectivo y dividir el resto, y lo que
                saca a la cajera del callejón cuando el monto no cierra. */}
            <input
              type="number"
              value={p.monto}
              onChange={(e) => cambiarMontoPago(i, Number(e.target.value) || 0)}
              className="w-[100px] flex-1 rounded-[6px] border border-border bg-bg px-[8px] py-[5px] text-right text-[14.5px] tabular-nums text-text outline-none focus:border-moe"
            />
            <button
              type="button"
              onClick={() => quitarMedio(i)}
              title="Sacar este medio de pago"
              className="shrink-0 text-[14.5px] text-text-3 hover:text-err"
            >
              ×
            </button>
          </div>
        ))}

        {pagos.length < 3 && (
          <button
            type="button"
            onClick={agregarMedioAdicional}
            className="self-start text-[13.5px] font-medium text-moe hover:underline"
          >
            + Dividir en otro medio
          </button>
        )}

        {restante !== 0 && (
          <p className={`text-[13.5px] font-medium ${restante > 0 ? "text-warn" : "text-err"}`}>
            {restante > 0
              ? `Falta asignar ${formatoMoneda.format(restante)}`
              : `Sobran ${formatoMoneda.format(-restante)}: ajustá los montos`}
          </p>
        )}

        {/* Factura A al cobrar con un medio que no es efectivo (2026-11-26):
            sin esto, la facturación automática siempre manda B a
            Consumidor Final y, una vez autorizada, no hay nota de crédito
            para corregirlo. Vacío = sigue como siempre. */}
        {!modoEnvio && !esEfectivoPuro && condicionesIvaFacturaA.length > 0 && (
          <div className="mt-[4px] rounded-[7px] border border-border bg-bg-2 p-[9px]">
            <p className="mb-[6px] text-[12px] font-medium text-text-2">
              Factura A (opcional) — dejalo vacío para Factura B a Consumidor Final
            </p>
            <div className="flex flex-col gap-[5px]">
              <input
                type="text"
                inputMode="numeric"
                value={facturaACuit}
                onChange={(e) =>
                  actualizarTicketActivo((t) => ({ ...t, facturaACuit: e.target.value }))
                }
                placeholder="CUIT del cliente"
                className="w-full rounded-[6px] border border-border bg-bg px-[8px] py-[5px] text-[13.5px] text-text outline-none focus:border-moe"
              />
              <input
                type="text"
                value={facturaARazonSocial}
                onChange={(e) =>
                  actualizarTicketActivo((t) => ({ ...t, facturaARazonSocial: e.target.value }))
                }
                placeholder="Razón social"
                className="w-full rounded-[6px] border border-border bg-bg px-[8px] py-[5px] text-[13.5px] text-text outline-none focus:border-moe"
              />
              <select
                value={facturaACondicionIvaId}
                onChange={(e) =>
                  actualizarTicketActivo((t) => ({ ...t, facturaACondicionIvaId: e.target.value }))
                }
                className="w-full rounded-[6px] border border-border bg-bg px-[8px] py-[5px] text-[13.5px] text-text outline-none focus:border-moe"
              >
                <option value="">Condición de IVA del cliente…</option>
                {condicionesIvaFacturaA.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-76px)] flex-col sm:h-[calc(100vh-92px)] lg:h-[calc(100vh-24px)]">
      {/* ============ Encabezado + búsqueda + pestañas de ticket ============ */}
      <div className="mb-3 flex shrink-0 items-center justify-between">
        <h1 className="text-[17px] font-semibold text-text">
          {modoEnvio ? "Envíos" : "Punto de venta"} — {sucursalNombre}
        </h1>
        <div className="flex gap-2">
          {!modoEnvio && puedeFacturar && (
            <Link
              href="/vender/facturar"
              className="rounded-[6px] border border-border bg-bg px-[10px] py-[4px] text-[13.5px] font-medium text-text-2 hover:bg-bg-2"
            >
              Facturar
            </Link>
          )}
          {!modoEnvio && esCentral && puedeTocarPrecios && (
            <Link
              href="/vender/prestamos"
              className="rounded-[6px] border border-border bg-bg px-[10px] py-[4px] text-[13.5px] font-medium text-text-2 hover:bg-bg-2"
            >
              Préstamos
            </Link>
          )}
          {!modoEnvio && esCentral && puedeTocarPrecios && (
            <Link
              href="/vender/consignaciones"
              className="rounded-[6px] border border-border bg-bg px-[10px] py-[4px] text-[13.5px] font-medium text-text-2 hover:bg-bg-2"
            >
              Consignaciones
            </Link>
          )}
          {/* Liquidar una consignación activa: carga sus items pendientes
              en el ticket (2026-11-12). No es un link porque necesita
              elegir CUÁL antes de ir a ningún lado. */}
          {!modoEnvio && esCentral && puedeTocarPrecios && consignacionesActivas.length > 0 && (
            <select
              value=""
              onChange={(e) => {
                if (e.target.value) cargarConsignacion(e.target.value);
              }}
              className="rounded-[6px] border border-border bg-bg px-[8px] py-[4px] text-[13.5px] font-medium text-text-2 hover:bg-bg-2"
            >
              <option value="">Liquidar consignación…</option>
              {consignacionesActivas.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.clienteNombre}
                </option>
              ))}
            </select>
          )}
          {!modoEnvio && (
            <Link
              href="/vender/devoluciones"
              className="rounded-[6px] border border-border bg-bg px-[10px] py-[4px] text-[13.5px] font-medium text-text-2 hover:bg-bg-2"
            >
              Devoluciones
            </Link>
          )}
          {/* Egresos: el mismo movimiento de caja que ya hacía F8 (salida de
              efectivo), ahora también con botón a la vista -- pedido del
              usuario 2026-10-19. No es una operación nueva: abre el mismo
              modal y guarda el mismo movimiento_caja. */}
          {!modoEnvio && (
            <button
              type="button"
              onClick={() => abrirMovimientoCaja("salida")}
              disabled={!cajaId}
              title="Salida de efectivo de la caja (F8)"
              className="rounded-[6px] border border-border bg-bg px-[10px] py-[4px] text-[13.5px] font-medium text-text-2 hover:bg-bg-2 disabled:opacity-50"
            >
              Egresos
            </button>
          )}
          <Link
            href="/vender/caja"
            className="rounded-[6px] border border-border bg-bg px-[10px] py-[4px] text-[13.5px] font-medium text-text-2 hover:bg-bg-2"
          >
            Caja del día · {cantidadTicketsHoy} ventas
          </Link>
        </div>
      </div>

      {estadoCaja === "cerrada" && (
        <div className="mb-3 shrink-0 rounded-[7px] border border-warn/30 bg-warn-bg px-[12px] py-[10px] text-[14px] text-warn">
          La caja de hoy ya está cerrada. No se pueden registrar más ventas hasta el próximo día.
        </div>
      )}

      {modoEnvio && (
        <div className="mb-3 grid shrink-0 grid-cols-1 gap-2 sm:grid-cols-2">
          <div>
            <label
              className={`mb-[3px] block text-[12.5px] font-medium ${
                motomandado.trim() ? "text-text-2" : "text-warn"
              }`}
            >
              Motomandado {!motomandado.trim() && "— obligatorio"}
            </label>
            <input
              type="text"
              value={motomandado}
              onChange={(e) => actualizarTicketActivo((t) => ({ ...t, motomandado: e.target.value }))}
              placeholder="Nombre del motomandado"
              className={`w-full rounded-card border bg-bg px-[14px] py-[9px] text-[15px] text-text outline-none focus:border-moe ${
                motomandado.trim() ? "border-border" : "border-warn/60 bg-warn-bg/40"
              }`}
            />
          </div>
          <div>
            <label
              className={`mb-[3px] block text-[12.5px] font-medium ${
                direccionEnvio.trim() ? "text-text-2" : "text-warn"
              }`}
            >
              Dirección {!direccionEnvio.trim() && "— obligatorio"}
            </label>
            <input
              type="text"
              value={direccionEnvio}
              onChange={(e) => actualizarTicketActivo((t) => ({ ...t, direccionEnvio: e.target.value }))}
              placeholder="Dirección de entrega"
              className={`w-full rounded-card border bg-bg px-[14px] py-[9px] text-[15px] text-text outline-none focus:border-moe ${
                direccionEnvio.trim() ? "border-border" : "border-warn/60 bg-warn-bg/40"
              }`}
            />
          </div>

          {/* ¿Ya está pago? (pedido del usuario 2026-10-19) Obligatorio como
              los otros dos, y en amarillo hasta que se elija. No cambia
              nada de la caja: la venta se contabiliza igual, el dato es
              para el que reparte (sale en el ticket) y para el historial.
              Ver 20261019090000_envio_pagado.sql. */}
          <div className="sm:col-span-2">
            <label
              className={`mb-[3px] block text-[12.5px] font-medium ${
                envioPagado === null ? "text-warn" : "text-text-2"
              }`}
            >
              ¿El pedido ya está pago? {envioPagado === null && "— obligatorio"}
            </label>
            <div
              className={`flex items-center gap-2 rounded-card border p-[6px] ${
                envioPagado === null ? "border-warn/60 bg-warn-bg/40" : "border-border bg-bg"
              }`}
            >
              {[
                { valor: true, label: "Sí, ya está pago" },
                { valor: false, label: "No, se cobra al entregar" },
              ].map((opcion) => (
                <button
                  key={String(opcion.valor)}
                  type="button"
                  onClick={() =>
                    actualizarTicketActivo((t) => ({ ...t, envioPagado: opcion.valor }))
                  }
                  className={`rounded-[7px] border px-[14px] py-[7px] text-[14.5px] font-medium ${
                    envioPagado === opcion.valor
                      ? "border-moe bg-moe-soft text-moe"
                      : "border-border bg-bg text-text-2 hover:bg-bg-2"
                  }`}
                >
                  {opcion.label}
                </button>
              ))}
              {envioPagado === false && (
                <span className="text-[13px] text-text-3">
                  El ticket sale marcado para cobrar en la puerta.
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Cobrando un pedido de la tienda online: las líneas ya vienen
          cargadas. El precio lo calcula este POS; el total de la web es solo
          de referencia (lo que vio el cliente al pedir, sin envío). */}
      {ticketActivo.pedidoWeb && (
        <div className="mb-3 shrink-0 rounded-card border border-info/30 bg-info-bg px-[12px] py-[10px] text-[13.5px] text-info">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p>
                Pedido web <strong>#{ticketActivo.pedidoWeb.numero}</strong> de{" "}
                <strong>{ticketActivo.pedidoWeb.nombre}</strong> · {ticketActivo.pedidoWeb.telefono}
              </p>
              <p className="mt-0.5 text-[12.5px]">
                {ticketActivo.pedidoWeb.medioPago === "transferencia" ? (
                  <>
                    Ya transfirió {formatoMoneda.format(ticketActivo.pedidoWeb.totalWeb)} por los productos (precio de lista).
                    {modoEnvio ? " El envío se lo cobra el repartidor en efectivo." : ""}
                  </>
                ) : (
                  <>
                    En la web vio {formatoMoneda.format(ticketActivo.pedidoWeb.totalWeb)} en efectivo, sin envío.
                    {ticketActivo.pedidoWeb.pagaCon
                      ? ` Paga con ${formatoMoneda.format(ticketActivo.pedidoWeb.pagaCon)}: que el repartidor lleve vuelto.`
                      : ""}
                  </>
                )}
                {modoEnvio ? " Completá el motomandado para cobrar." : ""}
              </p>
              {ticketActivo.pedidoWeb.notas && (
                <p className="mt-1 text-[12.5px]">Aclaró: “{ticketActivo.pedidoWeb.notas}”</p>
              )}
            </div>
            <button
              type="button"
              onClick={soltarPedidoWeb}
              className="shrink-0 whitespace-nowrap text-[12.5px] text-info underline hover:no-underline"
            >
              Soltar pedido
            </button>
          </div>
        </div>
      )}

      {/* Liquidando una consignación (2026-11-12): las líneas de abajo ya
          vienen cargadas con lo pendiente, topeadas para no vender más de
          lo que salió. Lo que la cajera no marque como vendido se devuelve
          solo al cobrar. */}
      {!modoEnvio && ticketActivo.consignacion && (
        <div className="mb-3 shrink-0 rounded-card border border-info/30 bg-info-bg px-[12px] py-[10px] text-[13.5px] text-info">
          <div className="flex items-center justify-between gap-2">
            <p>
              Liquidando consignación de <strong>{ticketActivo.consignacion.clienteNombre}</strong>.
              Bajá la cantidad de lo que no se vendió; lo que sobre se devuelve solo al cobrar.
            </p>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={devolverConsignacionSinVenta}
                disabled={pendingSinVenta}
                className="whitespace-nowrap rounded-[6px] border border-info/40 bg-bg px-[10px] py-[4px] text-[12.5px] font-medium text-info hover:bg-bg-2 disabled:opacity-60"
              >
                {pendingSinVenta ? "Devolviendo…" : "No vendió nada, devolver todo"}
              </button>
              <button
                type="button"
                onClick={cancelarConsignacion}
                className="whitespace-nowrap text-[12.5px] text-info underline hover:no-underline"
              >
                Cancelar
              </button>
            </div>
          </div>
          {errorSinVenta && <p className="mt-2 text-[12.5px] text-err">{errorSinVenta}</p>}
        </div>
      )}

      <div className="mb-3 flex shrink-0 items-stretch gap-2">
        <div className="relative flex-1">
          <input
            ref={searchInputRef}
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onScanKeyDown}
            placeholder="Escaneá o escribí el código · 3*código para cantidad · nombre para buscar"
            className="w-full rounded-card border border-border bg-bg px-[14px] py-[11px] text-[16px] text-text outline-none focus:border-moe"
          />
          <span className="pointer-events-none absolute right-[12px] top-1/2 -translate-y-1/2 text-[13px] text-text-3">
            Enter agrega
          </span>
          {resultados.length > 0 && (
            <div className="absolute z-10 mt-1 w-full overflow-hidden rounded-[6px] border border-border bg-bg shadow-sm">
              {resultados.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => agregarSku(s, cantidadQuery)}
                  className="flex w-full items-center justify-between border-b border-[#F1F1F3] px-[12px] py-[8px] text-left text-[14.5px] last:border-b-0 hover:bg-bg-2"
                >
                  <span>
                    <span className="font-medium text-text">{s.nombre}</span>
                    <span className="text-text-3">
                      {" "}
                      · {s.marcaNombre} — {presentacionLabel(s.presentacion)}
                    </span>
                  </span>
                  <PrecioProducto sku={s} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 rounded-card border border-border bg-bg px-[8px]">
          {tickets.map((t, i) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTicketActivoId(t.id);
                setLineaSeleccionada(null);
              }}
              onDoubleClick={() => cerrarTicket(t.id)}
              title={t.lineas.length > 0 ? "Doble click para descartar" : undefined}
              className={`whitespace-nowrap rounded-[6px] px-[10px] py-[7px] text-[14px] font-medium ${
                t.id === ticketActivoId ? "bg-moe-soft text-moe" : "text-text-2 hover:bg-bg-2"
              }`}
            >
              Ticket {i + 1}
              {t.lineas.length > 0 && <span className="ml-1 text-[12px] text-text-3">({t.lineas.length})</span>}
            </button>
          ))}
          <button
            type="button"
            onClick={nuevoTicket}
            title="Nuevo ticket (F11) — dejar este en espera"
            className="grid h-[26px] w-[26px] shrink-0 place-items-center rounded-[6px] text-text-2 hover:bg-bg-2"
          >
            +
          </button>
        </div>
      </div>

      {accesos.length > 0 && (
        <div className="mb-3 grid shrink-0 grid-cols-3 gap-[6px] sm:grid-cols-4 md:grid-cols-6">
          {accesos.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => agregarSku(s)}
              className="rounded-[7px] border border-border bg-bg px-[9px] py-[6px] text-left hover:border-border-strong hover:bg-bg-2"
            >
              <b className="block truncate text-[13px] font-medium leading-tight text-text">{s.nombre}</b>
              <small className="block text-[12.5px] text-text-3">
                <PrecioProducto sku={s} alineado="izquierda" />
              </small>
            </button>
          ))}
        </div>
      )}

      {/* ============ Cuerpo: items a la izquierda, total + atajos a la derecha ============ */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-[1fr_320px]">
        <div className="flex min-h-0 flex-col rounded-card border border-border bg-bg">
          <div className="flex shrink-0 items-center justify-between border-b border-border px-[15px] py-[10px]">
            <h2 className="text-[14.5px] font-semibold text-text">Ticket</h2>
            <span className="text-[13.5px] text-text-3">
              {lineas.length === 0
                ? "Sin productos"
                : `${lineas.length} producto${lineas.length > 1 ? "s" : ""} · ${cantidadUnidades} unidad${cantidadUnidades > 1 ? "es" : ""}`}
            </span>
          </div>

          {/* Cartel de la última venta: confirmación, estado de la factura
              y el botón de imprimir, todo en UN bloque.
              
              Antes eran dos carteles y el de arriba se escondía solo a los
              5 segundos, así que el botón de imprimir daba un salto hacia
              arriba justo cuando la cajera iba a tocarlo y se le erraba
              (pedido del usuario 2026-10-20: "no se llega a tocar el botón,
              es muy corto el tiempo"). Ahora nada se mueve por un reloj: el
              cartel se va cuando la cajera arranca la venta siguiente. */}
          {(ventaConfirmada != null || ultimaVenta) && (
            <div className="mx-[15px] mt-[11px] overflow-hidden rounded-[7px] border border-border">
              {ventaConfirmada != null && (
                <div className="flex items-center gap-2 bg-ok-bg px-[12px] py-[10px] text-[14px] font-medium text-ok">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    className="h-[15px] w-[15px] shrink-0"
                  >
                    <path d="M9 11l3 3L22 4M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
                  </svg>
                  Venta registrada · {formatoMoneda.format(ventaConfirmada.total)}
                  {ventaConfirmada.vuelto != null && ventaConfirmada.vuelto > 0 && (
                    <span className="ml-auto tabular-nums">
                      Vuelto {formatoMoneda.format(ventaConfirmada.vuelto)}
                    </span>
                  )}
                </div>
              )}

              {ultimaVenta && (
                <div className="flex items-center justify-between gap-3 bg-bg-2 px-[12px] py-[10px] text-[13.5px]">
                  {/* Facturación automática (2026-10-19): una venta con tarjeta,
                      transferencia o QR sale facturada de acá. Si ARCA no la
                      autorizó, el motivo se muestra entero -- la cajera lo
                      necesita para saber que tiene que emitirla a mano. */}
                  <span
                    className={
                      ultimaVenta.comprobante ? "text-ok" : ultimaVenta.aviso ? "text-warn" : "text-text-2"
                    }
                  >
                    {ultimaVenta.comprobante
                      ? `Factura ${ultimaVenta.comprobante.tipoCbte} N° ${ultimaVenta.comprobante.numeroComprobante} autorizada`
                      : ultimaVenta.aviso
                        ? `Sin facturar: ${ultimaVenta.aviso}. Emitila a mano desde Facturar.`
                        : "Ticket interno (venta en efectivo)"}
                  </span>
                  {/* Botón de verdad, no un link de texto: esto se toca con
                      el dedo en el mostrador. */}
                  <a
                    href={`/ticket/${ultimaVenta.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 rounded-[6px] bg-moe px-[14px] py-[9px] text-[13.5px] font-medium text-white hover:bg-moe/90"
                  >
                    Imprimir ticket
                  </a>
                </div>
              )}
            </div>
          )}

          <div className="flex-1 overflow-auto">
            {!hayItems ? (
              <div className="p-[40px_20px] text-center text-text-3">
                <p className="mb-1 text-[15px] font-medium text-text-2">Escaneá un producto para empezar</p>
                <p className="text-[14px]">F10 buscar · 3*código cantidad · F11 nuevo ticket</p>
              </div>
            ) : (
              lineas.map((l) => {
                const sku = skuPorId.get(l.skuId);
                if (!sku) return null;
                const tramos = tramosPorSku.get(l.skuId) ?? [];
                const subtotal = tramos.reduce((acc, t) => acc + t.precioUnitario * t.cantidad, 0);
                const faltante = Math.max(0, l.cantidad - sku.stock);
                const sinStock = faltante > 0;
                const seleccionada = l.skuId === lineaSeleccionada;
                // Una línea con promoción no se toca: el precio de la promo
                // lo reparte el sistema entre sus productos y pisar uno lo
                // desincroniza (decisión 2026-10-17, y confirmar_venta()
                // rechaza la combinación igual).
                const enPromo = tramos.some((t) => t.origen === "combo" || t.origen === "cantidad");
                const ajustada = tieneAjustePrecio(l);

                return (
                  <div
                    key={l.skuId}
                    onClick={() => setLineaSeleccionada(l.skuId)}
                    className={`cursor-pointer border-b border-[#F1F1F3] px-[15px] py-[6px] ${
                      seleccionada ? "bg-moe-soft/40" : ""
                    }`}
                  >
                    <div className="grid grid-cols-[auto_1fr_auto_auto] items-center gap-x-[10px] gap-y-[2px]">
                      <div
                        className="flex items-center gap-[5px]"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => ajustarCantidad(l.skuId, -1)}
                          className="grid h-[22px] w-[22px] place-items-center rounded-[5px] border border-border text-[14.5px] text-text-2 hover:bg-bg-2"
                        >
                          −
                        </button>
                        <button
                          type="button"
                          onClick={() => abrirEdicionCantidad(l.skuId)}
                          className="min-w-[26px] rounded-[5px] px-[4px] text-center text-[14.5px] font-medium tabular-nums hover:bg-bg-2"
                          title="Editar cantidad (F6)"
                        >
                          {l.cantidad}
                        </button>
                        <button
                          type="button"
                          onClick={() => ajustarCantidad(l.skuId, 1)}
                          className="grid h-[22px] w-[22px] place-items-center rounded-[5px] border border-border text-[14.5px] text-text-2 hover:bg-bg-2"
                        >
                          +
                        </button>
                      </div>
                      <div className="min-w-0 text-[15px] font-medium leading-tight text-text">
                        {sku.nombre}
                        {l.consignacionItemId && (
                          <span className="ml-[6px] rounded-[4px] bg-info-bg px-[5px] py-[1px] text-[11px] font-medium text-info">
                            Consignación
                          </span>
                        )}
                        <small className="mt-[1px] block text-[13px] font-normal text-text-3">
                          {sku.marcaNombre} · {presentacionLabel(sku.presentacion)} · {sku.codigoInterno} ·{" "}
                          <span className={sinStock ? "font-medium text-warn" : ""}>
                            S:{Math.max(sku.stock, 0)}
                          </span>
                        </small>
                      </div>
                      <div className="whitespace-nowrap text-right text-[15px] tabular-nums text-text">
                        {/* Si la línea entró entera por un combo, el importe
                            va abajo con el nombre del combo, no acá: el
                            número por producto sería el reparto interno.
                            Salvo que se pague con otro medio, donde el combo
                            no aplica y cada producto vale su precio de
                            lista. */}
                        {tramos.length > 0 &&
                        tramos.every((t) => t.origen === "combo") &&
                        !promosNoAplican
                          ? "—"
                          : formatoMoneda.format(
                              promosNoAplican
                                ? precioOtroMedioLinea(l, sku) * l.cantidad
                                : subtotal,
                            )}
                      </div>

                      <div
                        className="flex items-center gap-[8px]"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {/* Lápiz y recargo por frío: solo dueño y Olavarría
                            (2026-10-17), y nunca sobre una línea que está
                            entrando por una promoción. */}
                        {puedeTocarPrecios && !enPromo && (
                          <>
                            <button
                              type="button"
                              onClick={() => abrirAjuste(l.skuId, "precio")}
                              title="Cambiar el precio en esta venta"
                              aria-label="Cambiar el precio en esta venta"
                              className={`grid h-[22px] w-[22px] place-items-center rounded-[5px] hover:bg-bg-2 ${
                                l.precioManual != null ? "text-info" : "text-text-3 hover:text-moe"
                              }`}
                            >
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={1.75}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="h-[14px] w-[14px]"
                              >
                                <path d="M12 20h9" />
                                <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                              </svg>
                            </button>
                            <button
                              type="button"
                              onClick={() => abrirAjuste(l.skuId, "frio")}
                              title="Recargo por frío"
                              aria-label="Recargo por frío"
                              className={`grid h-[22px] w-[22px] place-items-center rounded-[5px] hover:bg-bg-2 ${
                                l.recargoFrio > 0 ? "text-info" : "text-text-3 hover:text-moe"
                              }`}
                            >
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={1.75}
                                strokeLinecap="round"
                                className="h-[14px] w-[14px]"
                              >
                                <path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9 4.9 19.1" />
                              </svg>
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => quitarLinea(l.skuId)}
                          className="text-[13px] text-text-3 hover:text-err"
                        >
                          Quitar
                        </button>
                      </div>

                      {/* El envase solo ocupa su renglón cuando el producto
                          es retornable: para el resto no hay nada que poner
                          y la fila queda en dos líneas. */}
                      {sku.esRetornable && (
                        <label
                          className="col-span-4 mt-[2px] flex w-fit items-center gap-1 text-[13px] text-text-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="checkbox"
                            checked={Boolean(envaseChecked[l.skuId])}
                            onChange={() => alternarEnvase(l.skuId)}
                          />
                          Con envase
                        </label>
                      )}

                      {/* Qué se le tocó a esta línea: un precio distinto al
                          del catálogo no puede quedar sin explicación en
                          pantalla, es la contracara de dejar editarlo. */}
                      {ajustada && (
                        <span className="col-span-4 mt-[1px] flex w-fit flex-wrap items-center gap-[6px]">
                          {l.precioManual != null && (
                            <span className="rounded-[4px] bg-info-bg px-[6px] py-[1.5px] text-[12.5px] font-medium text-info">
                              Precio de esta venta {formatoMoneda.format(l.precioManual)}
                              {sku.precioOtroMedio != null
                                ? ` · catálogo ${formatoMoneda.format(sku.precioOtroMedio)}`
                                : " · no tenía precio cargado"}
                            </span>
                          )}
                          {l.recargoFrio > 0 && (
                            <span className="rounded-[4px] bg-info-bg px-[6px] py-[1.5px] text-[12.5px] font-medium text-info">
                              Recargo por frío +{formatoMoneda.format(l.recargoFrio)} por unidad
                            </span>
                          )}
                        </span>
                      )}

                      {/* Con otro medio de pago la promo no corre: el cartel
                          va tachado y en gris, para que se vea por qué el
                          importe de arriba es el precio individual y no el de
                          la promo. Mismo tratamiento que la fila del combo. */}
                      {tramos.map((t, i) =>
                        t.origen === "combo" || t.origen === "cantidad" ? (
                          <span
                            key={i}
                            className={`col-span-4 mt-[1px] inline-block w-fit rounded-[4px] px-[6px] py-[1.5px] text-[12.5px] font-medium ${
                              promosNoAplican
                                ? "bg-bg-2 text-text-3 line-through"
                                : "bg-ok-bg text-ok"
                            }`}
                          >
                            {t.cantidad} × {t.promocionNombre ?? ORIGEN_LABEL[t.origen]}
                          </span>
                        ) : null,
                      )}

                      {promosNoAplican &&
                        tramos.some((t) => t.origen === "combo" || t.origen === "cantidad") && (
                          <span className="col-span-4 mt-[1px] inline-block w-fit rounded-[4px] bg-warn-bg px-[6px] py-[1.5px] text-[12.5px] font-medium text-warn">
                            La promo es solo en efectivo: va a su precio individual
                          </span>
                        )}

                      {/* El aviso de bajo costo sale del precio de la promo,
                          así que no tiene sentido cuando se está cobrando el
                          precio individual. */}
                      {!promosNoAplican && tramos.some((t) => t.bajoCosto) && (
                        <span className="col-span-4 mt-[1px] inline-block w-fit rounded-[4px] bg-orange-bg px-[6px] py-[1.5px] text-[12.5px] font-medium text-orange">
                          Precio por debajo del costo
                        </span>
                      )}

                    </div>
                  </div>
                );
              })
            )}

            {[...combosDelTicket.entries()].map(([id, combo]) => (
              <div key={id} className="border-b border-[#F1F1F3] bg-ok-bg/30 px-[15px] py-[10px]">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-medium text-text">{combo.nombre}</p>
                    <p className="text-[13px] text-text-3">
                      {promosNoAplican
                        ? "Promoción · no aplica con este medio de pago"
                        : "Promoción · precio en efectivo"}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 text-[15px] font-medium tabular-nums ${
                      promosNoAplican ? "text-text-3 line-through" : "text-text"
                    }`}
                  >
                    {formatoMoneda.format(combo.total)}
                  </span>
                </div>
              </div>
            ))}

            {particulares.map((p) => (
              <div
                key={p.id}
                className="border-b border-[#F1F1F3] bg-info-bg/30 px-[15px] py-[10px]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-medium text-text">{p.descripcion}</p>
                    <p className="text-[13px] text-text-3">
                      Producto particular · {p.cantidad} × {formatoMoneda.format(p.precio)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="text-[15px] font-medium tabular-nums text-text">
                      {formatoMoneda.format(p.precio * p.cantidad)}
                    </span>
                    <button
                      type="button"
                      onClick={() => quitarParticular(p.id)}
                      className="text-[13px] text-text-3 hover:text-err"
                    >
                      Quitar
                    </button>
                  </div>
                </div>
              </div>
            ))}

            <div className="px-[15px] py-[10px]">
              <button
                type="button"
                onClick={abrirParticular}
                className="rounded-[6px] border border-border bg-bg-2 px-[11px] py-[6px] text-[13.5px] text-text-2 hover:border-moe hover:text-moe"
              >
                + Producto particular
              </button>
            </div>
          </div>

          <div className="shrink-0 border-t border-border px-[15px] py-[7px] text-[13px] text-text-3">
            ↑↓ elegir línea · F6 cantidad · Supr borrar
          </div>
        </div>

        {/* ============ Columna derecha: total + atajos ============ */}
        <div className="flex min-h-0 flex-col gap-3 overflow-auto">
          <div className="rounded-card border border-border bg-bg p-[14px_15px]">
            {renderSelectorPagos()}

            {depositoTotal > 0 && (
              <div className="mb-[5px] flex justify-between text-[14.5px] text-text-2">
                <span>Depósito de envases</span>
                <span className="tabular-nums">{formatoMoneda.format(depositoTotal)}</span>
              </div>
            )}

            {/* Un solo total a la vista (usuario 2026-10-08: tres números se
                prestaban a confusión). Mientras no se eligió medio de pago
                se muestra el de efectivo, que es lo que se cobra en la
                mayoría de las ventas; apenas se elige otro, el número pasa a
                ser el de ese medio y se avisa por qué subió. */}
            <div className="mb-[9px] flex items-baseline justify-between">
              <span className="text-[14.5px] font-medium text-text-2">
                {pagos.length === 0 || esEfectivoPuro ? "Total en efectivo" : "Total"}
              </span>
              <span className="text-[24px] font-semibold tabular-nums text-text">
                {formatoMoneda.format(pagos.length === 0 ? totalEfectivo : totalACobrar)}
              </span>
            </div>

            {/* Pagó con / Vuelto (pedido del usuario 2026-12-31): opcional y
                discreto. Si se deja vacío no pasa nada; si se completa, el
                vuelto sale solo. No cambia lo que se cobra ni lo que espera
                la caja. */}
            {muestraVuelto && (
              <div className="mb-[9px] grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="mb-[3px] block text-[12.5px] text-text-3">Pagó con</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={pagaCon}
                    onChange={(e) => {
                      const valor = e.target.value;
                      actualizarTicketActivo((t) => ({ ...t, pagaCon: valor }));
                    }}
                    onKeyDown={(e) => {
                      // Enter o Esc devuelven el foco al buscador, para que el
                      // próximo escaneo no caiga en esta caja.
                      if (e.key === "Enter" || e.key === "Escape") {
                        e.preventDefault();
                        searchInputRef.current?.focus();
                      }
                    }}
                    placeholder="$"
                    className={`${inputClass} h-[34px] text-right tabular-nums`}
                  />
                </label>
                <div>
                  <span className="mb-[3px] block text-[12.5px] text-text-3">Vuelto</span>
                  <div
                    className={`flex h-[34px] items-center justify-end rounded-[6px] border border-border bg-bg-2 px-[10px] text-[14.5px] tabular-nums ${
                      vuelto == null
                        ? "text-text-3"
                        : vuelto < 0
                          ? "text-warn"
                          : "font-semibold text-text"
                    }`}
                  >
                    {vuelto == null
                      ? "—"
                      : vuelto < 0
                        ? `Faltan ${formatoMoneda.format(-vuelto)}`
                        : formatoMoneda.format(vuelto)}
                  </div>
                </div>
              </div>
            )}

            {hayDescuento && promosNoAplican && (
              <p className="mb-[9px] text-[13px] text-warn">
                <span className="tabular-nums line-through">{formatoMoneda.format(totalEfectivo)}</span>{" "}
                era pagando en efectivo.
              </p>
            )}

            {hayDescuento && pagos.length === 0 && (
              <p className="mb-[9px] text-[13px] text-text-3">
                Con otro medio de pago son {formatoMoneda.format(totalOtroMedio)}.
              </p>
            )}

            {error && <p className="mb-2 text-[14px] text-err">{error}</p>}

            <button
              type="button"
              disabled={pending || !hayItems}
              onClick={pagos.length > 0 && restante === 0 ? confirmar : () => setMostrarPago(true)}
              className="w-full rounded-[7px] bg-moe px-[11px] py-[11px] text-[15.5px] font-medium text-white hover:bg-moe/90 disabled:opacity-60"
            >
              {pending
                ? esEfectivoPuro
                  ? "Confirmando…"
                  : "Facturando en ARCA…"
                : pagos.length > 0 && restante === 0
                  ? `Cobrar ${formatoMoneda.format(totalACobrar)}`
                  : "Cobrar (F12)"}
            </button>
          </div>

          <div className="rounded-card border border-border bg-bg p-[14px_15px] text-[14px]">
            <div className="grid grid-cols-2 gap-y-[9px]">
              <AtajoItem label="Buscar" tecla="F10" />
              <AtajoItem label="Cantidad" tecla="F6" />
              <AtajoItem label="Nuevo ticket" tecla="F11" />
              <AtajoItem label="Ver precio" tecla="F9" />
              <AtajoItem label="Cobrar" tecla="F12" />
              <AtajoItem label="Quitar" tecla="Supr" />
              <AtajoItem label="Entrada $" tecla="F7" deshabilitado={!cajaId} />
              <AtajoItem label="Egresos" tecla="F8" deshabilitado={!cajaId} />
            </div>
          </div>
        </div>
      </div>

      {/* ============ Modal: medio de pago ============ */}
      {/* Precio de una línea en esta venta: el lápiz (reemplaza el precio
          del catálogo) y el recargo por frío (se suma por unidad). Pedido
          del usuario 2026-10-17. Los dos comparten popover porque son la
          misma operación con distinto signo. */}
      {ajusteSkuId &&
        (() => {
          const linea = lineas.find((x) => x.skuId === ajusteSkuId);
          const sku = skuPorId.get(ajusteSkuId);
          if (!linea || !sku) return null;

          const esPrecio = ajusteModo === "precio";
          const valor = Number(ajusteValor);
          const valorOk = ajusteValor.trim() !== "" && Number.isFinite(valor) && valor >= 0;
          const base = esPrecio ? valor : (linea.precioManual ?? sku.precioEfectivo ?? 0);
          const precioFinal = base + (esPrecio ? linea.recargoFrio : valor);
          const bajoCosto =
            valorOk && sku.costoReferencia != null && precioFinal < sku.costoReferencia;
          const yaTiene = esPrecio ? linea.precioManual != null : linea.recargoFrio > 0;

          return (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
              onClick={cerrarAjuste}
            >
              <div
                className="w-[400px] rounded-card border border-border bg-bg p-5"
                onClick={(e) => e.stopPropagation()}
              >
                <h2 className="mb-1 text-[15.5px] font-semibold text-text">
                  {esPrecio ? "Precio en esta venta" : "Recargo por frío"}
                </h2>
                <p className="mb-1 text-[13.5px] text-text-2">
                  {sku.nombre} · {presentacionLabel(sku.presentacion)}
                </p>
                <p className="mb-3 text-[13px] text-text-3">
                  {esPrecio
                    ? "Cambia lo que se cobra por este producto en esta venta. El catálogo no se toca: la próxima vez vuelve a salir al precio de siempre."
                    : "Se suma al precio del producto, por cada unidad."}
                </p>

                <label className="mb-[4px] block text-[12.5px] font-medium text-text-2">
                  {esPrecio ? "Precio por unidad" : "Recargo por unidad"}
                </label>
                <input
                  autoFocus
                  type="number"
                  min={0}
                  step="0.01"
                  value={ajusteValor}
                  onChange={(e) => {
                    setAjusteValor(e.target.value);
                    setAjusteError(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      guardarAjuste();
                    }
                    if (e.key === "Escape") cerrarAjuste();
                  }}
                  placeholder="0"
                  className={`${inputClass} tabular-nums`}
                />

                {esPrecio && (
                  <p className="mt-[6px] text-[12.5px] text-text-3">
                    {sku.precioOtroMedio != null
                      ? `En el catálogo está a ${formatoMoneda.format(sku.precioOtroMedio)}`
                      : "Este producto no tiene precio cargado en el catálogo"}
                  </p>
                )}

                {valorOk && (
                  <p className="mt-[6px] text-[12.5px] text-text-2">
                    Se cobra{" "}
                    <span className="font-medium tabular-nums text-text">
                      {linea.cantidad} × {formatoMoneda.format(precioFinal)} ={" "}
                      {formatoMoneda.format(precioFinal * linea.cantidad)}
                    </span>
                  </p>
                )}

                {/* CLAUDE.md, Promociones: advertir siempre si el precio
                    final queda bajo el costo. Avisa, no bloquea. */}
                {bajoCosto && (
                  <p className="mt-[8px] rounded-[6px] bg-orange-bg px-[8px] py-[5px] text-[12.5px] font-medium text-orange">
                    Ese precio queda por debajo del costo
                    {sku.costoReferencia != null
                      ? ` (${formatoMoneda.format(sku.costoReferencia)})`
                      : ""}
                    . Se puede cobrar igual.
                  </p>
                )}

                <p className="mt-[8px] text-[12.5px] text-text-3">
                  Mientras tenga un precio puesto a mano, esta línea no entra en promociones.
                </p>

                {ajusteError && (
                  <p className="mt-[8px] text-[12.5px] font-medium text-err">{ajusteError}</p>
                )}

                <div className="mt-4 flex items-center justify-end gap-3">
                  {yaTiene && (
                    <button
                      type="button"
                      onClick={() => sacarAjuste(linea.skuId, ajusteModo)}
                      className="mr-auto text-[13.5px] text-text-3 hover:text-err"
                    >
                      {esPrecio ? "Volver al precio del catálogo" : "Sacar el recargo"}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={cerrarAjuste}
                    className="text-[13.5px] text-text-3 hover:text-text"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={guardarAjuste}
                    className="rounded-[7px] bg-moe px-[14px] py-[8px] text-[13.5px] font-medium text-white hover:bg-moe/90"
                  >
                    Guardar
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

      {mostrarParticular && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
          onClick={() => setMostrarParticular(false)}
        >
          <div
            className="w-[400px] rounded-card border border-border bg-bg p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="mb-1 text-[15.5px] font-semibold text-text">Producto particular</h2>
            <p className="mb-3 text-[13px] text-text-3">
              Algo que no está en el catálogo: una picada, una canasta de regalería. No descuenta
              stock y no entra en promociones.
            </p>

            <label className="mb-[4px] block text-[12.5px] font-medium text-text-2">
              ¿Qué estás vendiendo?
            </label>
            <input
              autoFocus
              type="text"
              value={particularDescripcion}
              onChange={(e) => setParticularDescripcion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  agregarParticular();
                }
                if (e.key === "Escape") setMostrarParticular(false);
              }}
              placeholder="Ej. Picada para 4 · Canasta regalería"
              className={`${inputClass} mb-3`}
            />

            <div className="mb-3 grid grid-cols-[1fr_110px] gap-3">
              <div>
                <label className="mb-[4px] block text-[12.5px] font-medium text-text-2">
                  Precio por unidad
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={particularPrecio}
                  onChange={(e) => setParticularPrecio(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      agregarParticular();
                    }
                    if (e.key === "Escape") setMostrarParticular(false);
                  }}
                  placeholder="0"
                  className={`${inputClass} tabular-nums`}
                />
              </div>
              <div>
                <label className="mb-[4px] block text-[12.5px] font-medium text-text-2">
                  Cantidad
                </label>
                <input
                  type="number"
                  min={1}
                  step={1}
                  value={particularCantidad}
                  onChange={(e) => setParticularCantidad(e.target.value)}
                  className={`${inputClass} tabular-nums`}
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setMostrarParticular(false)}
                className="text-[13.5px] text-text-3 hover:text-text"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={agregarParticular}
                className="rounded-[7px] bg-moe px-[14px] py-[8px] text-[13.5px] font-medium text-white hover:bg-moe/90"
              >
                Agregar al ticket
              </button>
            </div>
          </div>
        </div>
      )}

      {mostrarPago && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
          onClick={() => setMostrarPago(false)}
        >
          <div className="w-[380px] rounded-card border border-border bg-bg p-5" onClick={(e) => e.stopPropagation()}>
            <h2 className="mb-3 text-[15.5px] font-semibold text-text">¿Cómo paga?</h2>

            {renderSelectorPagos(primerMedioRef)}

            {hayDescuento ? (
              <>
                <div className="mb-[5px] flex items-baseline justify-between">
                  <span className="text-[14.5px] font-medium text-text-2">Total en efectivo</span>
                  <span className="text-[22px] font-semibold tabular-nums text-text">
                    {formatoMoneda.format(totalEfectivo)}
                  </span>
                </div>
                <div className="mb-[9px] flex items-baseline justify-between">
                  <span className="text-[14.5px] font-medium text-text-2">Total en otro medio</span>
                  <span className="text-[17px] font-medium tabular-nums text-text-2">
                    {formatoMoneda.format(totalOtroMedio)}
                  </span>
                </div>
              </>
            ) : (
              <div className="mb-[9px] flex items-baseline justify-between">
                <span className="text-[14.5px] font-medium text-text-2">Total</span>
                <span className="text-[24px] font-semibold tabular-nums text-text">
                  {formatoMoneda.format(totalOtroMedio)}
                </span>
              </div>
            )}

            {error && <p className="mb-2 text-[14px] text-err">{error}</p>}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setMostrarPago(false)}
                className="rounded-[7px] border border-border bg-bg px-[11px] py-[10px] text-[14.5px] font-medium text-text hover:bg-bg-2"
              >
                Seguir escaneando
              </button>
              <button
                type="button"
                disabled={pending || pagos.length === 0 || restante !== 0}
                onClick={confirmar}
                className="flex-1 rounded-[7px] bg-moe px-[11px] py-[10px] text-[15.5px] font-medium text-white hover:bg-moe/90 disabled:opacity-60"
              >
                {pending
                  ? esEfectivoPuro
                    ? "Confirmando…"
                    : "Facturando en ARCA…"
                  : pagos.length === 0
                    ? "Elegí un medio de pago"
                    : restante !== 0
                      ? "Ajustá los montos"
                      : `Cobrar ${formatoMoneda.format(totalACobrar)}`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============ Modal: editar cantidad (F6) ============ */}
      {editandoCantidadSkuId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
          onClick={() => setEditandoCantidadSkuId(null)}
        >
          <div className="w-[280px] rounded-card border border-border bg-bg p-5" onClick={(e) => e.stopPropagation()}>
            <h2 className="mb-3 text-[15.5px] font-semibold text-text">Cantidad</h2>
            <input
              type="number"
              autoFocus
              min={1}
              value={cantidadEditada}
              onChange={(e) => setCantidadEditada(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") confirmarEdicionCantidad();
                if (e.key === "Escape") setEditandoCantidadSkuId(null);
              }}
              className={inputClass}
            />
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditandoCantidadSkuId(null)}
                className="rounded-[6px] border border-border bg-bg px-[12px] py-[6px] text-[14px] font-medium text-text-2 hover:bg-bg-2"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmarEdicionCantidad}
                className="rounded-[6px] bg-moe px-[12px] py-[6px] text-[14px] font-medium text-white hover:bg-moe/90"
              >
                Aplicar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============ Modal: ver precio (F9), sin agregar al ticket ============ */}
      {verPrecioAbierto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
          onClick={() => {
            setVerPrecioAbierto(false);
            setVerPrecioQuery("");
          }}
        >
          <div className="w-[400px] rounded-card border border-border bg-bg p-5" onClick={(e) => e.stopPropagation()}>
            <h2 className="mb-3 text-[15.5px] font-semibold text-text">Ver precio</h2>
            <input
              type="text"
              autoFocus
              value={verPrecioQuery}
              onChange={(e) => setVerPrecioQuery(e.target.value)}
              placeholder="Buscar producto…"
              className={inputClass}
            />
            <div className="mt-2 max-h-[280px] overflow-y-auto">
              {resultadosVerPrecio.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between border-b border-[#F1F1F3] py-[8px] text-[14.5px] last:border-b-0"
                >
                  <span>
                    <span className="font-medium text-text">{s.nombre}</span>
                    <span className="text-text-3">
                      {" "}
                      · {s.marcaNombre} — {presentacionLabel(s.presentacion)}
                    </span>
                  </span>
                  <PrecioProducto sku={s} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ============ Modal: entrada/salida de efectivo (F7/F8) ============ */}
      {movimientoTipo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
          onClick={() => setMovimientoTipo(null)}
        >
          <div className="w-[340px] rounded-card border border-border bg-bg p-5" onClick={(e) => e.stopPropagation()}>
            <h2 className="mb-3 text-[15.5px] font-semibold text-text">
              {movimientoTipo === "entrada" ? "Entrada de efectivo" : "Salida de efectivo"}
            </h2>

            <label className="mb-1 block text-[13.5px] font-medium text-text-2">Monto</label>
            <input
              type="number"
              autoFocus
              min={0}
              value={movimientoMonto}
              onChange={(e) => setMovimientoMonto(e.target.value)}
              className={`${inputClass} mb-3`}
            />

            <label className="mb-1 block text-[13.5px] font-medium text-text-2">Motivo</label>
            <input
              type="text"
              value={movimientoMotivo}
              onChange={(e) => setMovimientoMotivo(e.target.value)}
              placeholder={movimientoTipo === "entrada" ? "Ej. refuerzo de cambio" : "Ej. retiro para depósito"}
              className={inputClass}
            />

            {movimientoError && <p className="mt-2 text-[14px] text-err">{movimientoError}</p>}

            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setMovimientoTipo(null)}
                className="rounded-[6px] border border-border bg-bg px-[12px] py-[6px] text-[14px] font-medium text-text-2 hover:bg-bg-2"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={pendingMovimiento}
                onClick={confirmarMovimientoCaja}
                className="rounded-[6px] bg-moe px-[12px] py-[6px] text-[14px] font-medium text-white hover:bg-moe/90 disabled:opacity-60"
              >
                {pendingMovimiento ? "Guardando…" : "Registrar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AtajoItem({ label, tecla, deshabilitado }: { label: string; tecla: string; deshabilitado?: boolean }) {
  return (
    <div className={`flex items-center justify-between ${deshabilitado ? "opacity-40" : ""}`}>
      <span className="text-text-2">{label}</span>
      <kbd className="rounded-[4px] border border-border bg-bg-2 px-[6px] py-[1px] text-[12.5px] font-medium text-text-2">
        {tecla}
      </kbd>
    </div>
  );
}
