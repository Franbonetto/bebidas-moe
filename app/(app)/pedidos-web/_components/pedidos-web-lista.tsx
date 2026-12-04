"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatoMoneda } from "@/app/(app)/vender/_lib/formato";
import { formatoFechaHora } from "@/app/(app)/compras/_lib/formato";
import { linkWhatsapp, telefonoWhatsapp } from "@/lib/whatsapp";
import {
  mensajeConsultaPedido,
  mensajeFaltaAlgo,
  mensajePedirTransferencia,
  numeroPedido,
} from "@/lib/tienda/transferencia";
import { cambiarEstadoPedidoWeb, confirmarPagoPedidoWeb, solicitarTransferenciaPedidoWeb } from "../actions";
import {
  ESTADO_BADGE,
  ESTADO_LABEL,
  vistaDePedido,
  type EstadoPedidoWeb,
  type PedidoWebFila,
  type VistaPedidosWeb,
} from "../_lib/tipos";

// Pensada para el celular (2026-12-05): una columna, botones de al menos 44px
// de alto y un solo botón principal por pedido, el que toca apretar ahora.

const MIN_AMARILLO = 30;
const MIN_ROJO = 60;

// Reloj de la pantalla: se actualiza cada 30 segundos para que el "hace X min"
// y el color de las tarjetas no queden congelados. Arranca en null para no
// desfasar el HTML del servidor con el del navegador.
function useAhora(): number | null {
  const [ahora, setAhora] = useState<number | null>(null);
  useEffect(() => {
    setAhora(Date.now());
    const id = setInterval(() => setAhora(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);
  return ahora;
}

function haceCuanto(minutos: number): string {
  if (minutos < 1) return "recién";
  if (minutos < 60) return `hace ${minutos} min`;
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return m === 0 ? `hace ${h} h` : `hace ${h} h ${m} min`;
}

export function PedidosWebLista({
  pedidos,
  sucursalNombre,
  puedeOperar,
  vista,
}: {
  pedidos: PedidoWebFila[];
  sucursalNombre: string;
  puedeOperar: boolean;
  vista: VistaPedidosWeb;
}) {
  const ahora = useAhora();

  if (pedidos.length === 0) {
    const vacio: Record<VistaPedidosWeb, [string, string]> = {
      por_contactar: [
        `No hay pedidos nuevos por contactar en ${sucursalNombre}`,
        "Cuando un cliente pida desde la tienda, aparece acá solo y suena un aviso.",
      ],
      esperando_pago: [
        "No hay pedidos esperando una transferencia",
        "Acá quedan los pedidos a los que ya les pediste transferir, hasta que entre la plata.",
      ],
      a_preparar: [
        "No hay pedidos para preparar",
        "Los pedidos aceptados (en efectivo, o con la transferencia ya recibida) aparecen acá.",
      ],
      en_camino: ["No hay pedidos en camino", "Los envíos ya cargados en el sistema esperan acá hasta que se entreguen."],
      terminados: [
        `No hubo pedidos web terminados en ${sucursalNombre} en los últimos 7 días`,
        "Los pedidos entregados o cancelados se ven acá durante una semana.",
      ],
    };
    const [titulo, detalle] = vacio[vista];
    return (
      <div className="rounded-card border border-border bg-bg p-8 text-center">
        <p className="text-[14px] font-medium text-text">{titulo}</p>
        <p className="mt-1 text-[13px] text-text-2">{detalle}</p>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {pedidos.map((p) => (
        <PedidoCard key={p.id} pedido={p} puedeOperar={puedeOperar} ahora={ahora} />
      ))}
    </ul>
  );
}

function PedidoCard({
  pedido: p,
  puedeOperar,
  ahora,
}: {
  pedido: PedidoWebFila;
  puedeOperar: boolean;
  ahora: number | null;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [cancelando, setCancelando] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [confirmandoPago, setConfirmandoPago] = useState(false);
  // Monto a transferir: arranca en el total de productos del pedido y se puede
  // corregir (por ejemplo si se reemplazó algún producto).
  const [monto, setMonto] = useState(String(Math.round(p.montoTransferencia ?? p.subtotal)));

  const vista = vistaDePedido(p);
  const porTransferencia = p.medioPago === "transferencia";
  const whatsapp = telefonoWhatsapp(p.telefono);

  // Un pedido programado para cuando abre la sucursal no corre contra el reloj.
  const programado =
    p.programadoPara !== null &&
    (p.estado === "nuevo" || p.estado === "aceptado" || p.estado === "listo_para_retirar") &&
    (ahora === null || new Date(p.programadoPara).getTime() > ahora);

  // Cuánto lleva esperando lo que le toca a la empleada: contactar al cliente
  // (desde que entró) o que entre la plata (desde que se pidió la
  // transferencia). Amarillo a los 30 minutos, rojo a los 60. No cancela nada:
  // solo avisa para que no se olvide un pedido.
  const desde = vista === "esperando_pago" ? (p.pagoSolicitadoEn ?? p.creadoEn) : p.creadoEn;
  const minutos =
    ahora !== null && (vista === "por_contactar" || vista === "esperando_pago") && !programado
      ? Math.max(0, Math.floor((ahora - new Date(desde).getTime()) / 60_000))
      : null;
  const nivel = minutos === null ? null : minutos >= MIN_ROJO ? "rojo" : minutos >= MIN_AMARILLO ? "amarillo" : null;

  const tarjeta =
    nivel === "rojo"
      ? "border-err/50 bg-err-bg/40"
      : nivel === "amarillo"
        ? "border-warn/50 bg-warn-bg/50"
        : "border-border bg-bg";

  const montoNumero = Number(monto.replace(",", "."));
  const montoValido = Number.isFinite(montoNumero) && montoNumero > 0;

  const itemsMensaje = p.items.map((i) => ({ cantidad: i.cantidad, nombre: i.nombre, presentacion: i.presentacion }));

  function enlaceWhatsapp(mensaje: string): string | null {
    return whatsapp ? linkWhatsapp(whatsapp, mensaje) : null;
  }

  const linkConsulta = enlaceWhatsapp(mensajeConsultaPedido({ nombre: p.nombre, numero: p.numero }));
  const linkFaltaAlgo = enlaceWhatsapp(mensajeFaltaAlgo({ nombre: p.nombre, numero: p.numero }));
  const linkPedirTransferencia = (montoMensaje: number) =>
    enlaceWhatsapp(
      mensajePedirTransferencia({
        nombre: p.nombre,
        numero: p.numero,
        items: itemsMensaje,
        monto: montoMensaje,
        conEnvio: p.modalidad === "envio",
      }),
    );

  function cambiar(estado: EstadoPedidoWeb, motivoCancelacion?: string) {
    setError(null);
    startTransition(async () => {
      const r = await cambiarEstadoPedidoWeb(p.id, estado, motivoCancelacion);
      if ("error" in r) {
        setError(r.error);
        return;
      }
      setCancelando(false);
      setMotivo("");
      router.refresh();
    });
  }

  // Marca el pedido como "esperando pago" y abre el WhatsApp con el mensaje
  // armado (productos, monto, alias, titular). Primero se registra: si falla,
  // no se abre nada y el error queda a la vista.
  function pedirTransferencia() {
    if (!montoValido) {
      setError("Poné el monto a transferir.");
      return;
    }
    const enlace = linkPedirTransferencia(montoNumero);
    setError(null);
    startTransition(async () => {
      const r = await solicitarTransferenciaPedidoWeb(p.id, montoNumero);
      if ("error" in r) {
        setError(r.error);
        return;
      }
      router.refresh();
      if (enlace) {
        // Si el navegador bloquea la ventana nueva (celulares), se sigue en esta.
        const ventana = window.open(enlace, "_blank", "noopener");
        if (!ventana) window.location.assign(enlace);
      }
    });
  }

  function confirmarPago() {
    setError(null);
    startTransition(async () => {
      const r = await confirmarPagoPedidoWeb(p.id);
      if ("error" in r) {
        setError(r.error);
        return;
      }
      setConfirmandoPago(false);
      router.refresh();
    });
  }

  // El POS donde se cobra depende de cómo lo pidió: con envío va a Envíos
  // (motomandado y dirección), para retirar va al Punto de venta.
  const hrefPos =
    p.modalidad === "envio"
      ? `/envios?sucursal=${p.sucursalId}&pedidoWeb=${p.id}`
      : `/vender?sucursal=${p.sucursalId}&pedidoWeb=${p.id}`;
  const etiquetaPos = p.modalidad === "envio" ? "Cargar en Envíos" : "Cobrar en el POS";

  const boton =
    "inline-flex min-h-11 w-full items-center justify-center rounded-[8px] px-4 text-[14px] font-medium disabled:opacity-60 sm:w-auto";
  const botonPrimario = `${boton} bg-moe text-white hover:opacity-90`;
  const botonSecundario = `${boton} border border-border bg-bg text-text hover:bg-bg-2`;
  const botonWhatsapp = `${boton} border border-ok/40 bg-ok-bg text-ok hover:opacity-90`;

  const puedeCancelar = p.estado === "nuevo" || p.estado === "aceptado" || p.estado === "listo_para_retirar";

  return (
    <li className={`rounded-card border p-4 ${tarjeta}`}>
      {/* Encabezado: número, estado y cuánto lleva esperando */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <h2 className="text-[17px] font-semibold tabular-nums text-text">{numeroPedido(p.numero)}</h2>
            <span className={`rounded-full px-2 py-[2px] text-[11.5px] font-medium ${ESTADO_BADGE[p.estado]}`}>
              {ESTADO_LABEL[p.estado]}
            </span>
            <span className="rounded-full bg-bg-2 px-2 py-[2px] text-[11.5px] font-medium text-text-2">
              {p.modalidad === "envio" ? "Con envío" : "Retira"}
            </span>
            <span
              className={`rounded-full px-2 py-[2px] text-[11.5px] font-medium ${
                porTransferencia ? "bg-info-bg text-info" : "bg-bg-2 text-text-2"
              }`}
            >
              {porTransferencia ? "Transferencia" : "Efectivo"}
            </span>
            {porTransferencia && p.pagoEstado === "recibido" && (
              <span className="rounded-full bg-ok-bg px-2 py-[2px] text-[11.5px] font-medium text-ok">
                Pago recibido
              </span>
            )}
            {programado && (
              <span className="rounded-full bg-orange-bg px-2 py-[2px] text-[11.5px] font-medium text-orange">
                Programado: {formatoFechaHora.format(new Date(p.programadoPara!))}
              </span>
            )}
          </div>
          <p
            className={`mt-1 text-[12.5px] ${
              nivel === "rojo" ? "font-semibold text-err" : nivel === "amarillo" ? "font-semibold text-warn" : "text-text-3"
            }`}
          >
            {vista === "esperando_pago" ? "Se pidió la transferencia " : "Entró "}
            {minutos !== null ? haceCuanto(minutos) : formatoFechaHora.format(new Date(desde))}
          </p>
        </div>

        <div className="shrink-0 text-right">
          <p className="text-[18px] font-semibold tabular-nums text-text">
            {formatoMoneda.format(porTransferencia && p.montoTransferencia ? p.montoTransferencia : p.subtotal)}
          </p>
          <p className="text-[12px] text-text-2">
            {porTransferencia ? "productos, por transferencia" : "productos, en efectivo"}
          </p>
        </div>
      </div>

      {/* Cliente: el teléfono es un botón que abre el chat, sin agendar */}
      <div className="mt-3 text-[14px]">
        <p className="font-medium text-text">{p.nombre}</p>
        {whatsapp ? (
          <a
            href={linkConsulta ?? "#"}
            target="_blank"
            rel="noreferrer"
            className="mt-1 inline-flex min-h-11 items-center gap-2 rounded-[8px] border border-ok/40 bg-ok-bg px-3 text-[15px] font-semibold tabular-nums text-ok"
          >
            <span aria-hidden>💬</span> {p.telefono}
            <span className="text-[12.5px] font-medium">· abrir WhatsApp</span>
          </a>
        ) : (
          <p className="tabular-nums text-text-2">{p.telefono}</p>
        )}
        {p.modalidad === "envio" && p.direccion && <p className="mt-1.5 text-text">{p.direccion}</p>}
        {p.modalidad === "envio" && (
          <p className="text-[12.5px] text-text-2">
            {p.costoEnvio == null ? "Envío a confirmar" : `Envío ${formatoMoneda.format(p.costoEnvio)}`}
            {" · el envío se paga en efectivo al repartidor"}
          </p>
        )}
        {!porTransferencia && p.pagaCon && (
          <p className="mt-1 text-[13px] font-medium text-text">
            Paga con {formatoMoneda.format(p.pagaCon)}: que el repartidor lleve vuelto.
          </p>
        )}
        {p.notas && <p className="mt-1.5 rounded-[6px] bg-warn-bg px-2 py-1 text-[13px] text-warn">“{p.notas}”</p>}
        {p.estado === "cancelado" && p.canceladoMotivo && (
          <p className="mt-1.5 text-[13px] text-err">Motivo de la cancelación: {p.canceladoMotivo}</p>
        )}
      </div>

      <ul className="mt-3 space-y-0.5 border-t border-border pt-3 text-[13.5px]">
        {p.items.map((it, i) => (
          <li key={i} className="text-text">
            <span className="tabular-nums">{it.cantidad} ×</span> {it.nombre}
            {it.presentacion && <span className="text-text-2"> · {it.presentacion}</span>}
            {it.promocionNombre && <span className="ml-1 text-[11.5px] text-moe">({it.promocionNombre})</span>}
          </li>
        ))}
      </ul>

      {puedeOperar && (
        <div className="mt-3 space-y-2 border-t border-border pt-3">
          {/* --- Por contactar: efectivo --- */}
          {vista === "por_contactar" && !porTransferencia && (
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <button type="button" disabled={pending} onClick={() => cambiar("aceptado")} className={botonPrimario}>
                {pending ? "Guardando…" : "Aceptar pedido"}
              </button>
              {linkFaltaAlgo && (
                <a href={linkFaltaAlgo} target="_blank" rel="noreferrer" className={botonSecundario}>
                  Falta algo: avisarle
                </a>
              )}
            </div>
          )}

          {/* --- Por contactar: transferencia --- */}
          {vista === "por_contactar" && porTransferencia && (
            <>
              <p className="text-[12.5px] leading-snug text-text-2">
                Primero fijate que haya stock de todo. Si está todo, pedile la transferencia: se abre el WhatsApp con el
                mensaje armado.
              </p>
              <div>
                <label htmlFor={`monto-${p.id}`} className="mb-1 block text-[12.5px] font-medium text-text">
                  Monto a transferir (productos, sin envío)
                </label>
                <input
                  id={`monto-${p.id}`}
                  value={monto}
                  onChange={(e) => setMonto(e.target.value.replace(/[^\d.,]/g, ""))}
                  inputMode="decimal"
                  className="h-11 w-full rounded-[8px] border border-border bg-bg px-3 text-[16px] tabular-nums text-text outline-none focus:border-moe sm:w-48"
                />
              </div>
              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                <button
                  type="button"
                  disabled={pending || !montoValido}
                  onClick={pedirTransferencia}
                  className={botonPrimario}
                >
                  {pending ? "Guardando…" : "Confirmar y pedir transferencia"}
                </button>
                {linkFaltaAlgo && (
                  <a href={linkFaltaAlgo} target="_blank" rel="noreferrer" className={botonSecundario}>
                    Falta algo: avisarle
                  </a>
                )}
              </div>
            </>
          )}

          {/* --- Esperando pago --- */}
          {vista === "esperando_pago" && !confirmandoPago && (
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <button
                type="button"
                disabled={pending}
                onClick={() => setConfirmandoPago(true)}
                className={botonPrimario}
              >
                Pago recibido
              </button>
              {linkPedirTransferencia(p.montoTransferencia ?? p.subtotal) && (
                <a
                  href={linkPedirTransferencia(p.montoTransferencia ?? p.subtotal)!}
                  target="_blank"
                  rel="noreferrer"
                  className={botonSecundario}
                >
                  Reenviar los datos
                </a>
              )}
            </div>
          )}

          {vista === "esperando_pago" && confirmandoPago && (
            <div className="rounded-[8px] border border-ok/40 bg-ok-bg p-3">
              <p className="text-[13.5px] font-medium text-ok">
                ¿Entró {formatoMoneda.format(p.montoTransferencia ?? p.subtotal)} a la cuenta? Fijate en el banco, no solo
                en el comprobante.
              </p>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <button type="button" disabled={pending} onClick={confirmarPago} className={botonPrimario}>
                  {pending ? "Guardando…" : "Sí, entró el pago"}
                </button>
                <button type="button" onClick={() => setConfirmandoPago(false)} className={botonSecundario}>
                  Volver
                </button>
              </div>
            </div>
          )}

          {/* --- A preparar --- */}
          {vista === "a_preparar" && (
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <Link href={hrefPos} className={botonPrimario}>
                {etiquetaPos} →
              </Link>
              {p.estado === "aceptado" && p.modalidad === "retiro" && (
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => cambiar("listo_para_retirar")}
                  className={botonSecundario}
                >
                  Ya está listo para retirar
                </button>
              )}
            </div>
          )}

          {/* --- En camino --- */}
          {vista === "en_camino" && (
            <button type="button" disabled={pending} onClick={() => cambiar("entregado")} className={botonPrimario}>
              {pending ? "Guardando…" : "Marcar como entregado"}
            </button>
          )}

          {/* WhatsApp suelto para cualquier otra cosa (en las pestañas donde no hay un botón propio) */}
          {linkConsulta && (vista === "a_preparar" || vista === "en_camino" || vista === "esperando_pago") && (
            <a href={linkConsulta} target="_blank" rel="noreferrer" className={botonWhatsapp}>
              Escribirle por WhatsApp
            </a>
          )}

          {puedeCancelar && !cancelando && (
            <div className="text-right">
              <button
                type="button"
                onClick={() => setCancelando(true)}
                className="inline-flex min-h-11 items-center px-1 text-[13px] text-err underline hover:no-underline"
              >
                {vista === "esperando_pago" ? "No llegó el pago: cancelar pedido" : "Cancelar pedido"}
              </button>
            </div>
          )}
        </div>
      )}

      {cancelando && (
        <div className="mt-3 rounded-[8px] border border-err/30 bg-err-bg p-3">
          <label htmlFor={`motivo-${p.id}`} className="block text-[13px] font-medium text-err">
            ¿Por qué se cancela? (obligatorio)
          </label>
          {porTransferencia && p.pagoEstado === "recibido" && (
            <p className="mt-1 text-[12.5px] text-err">
              Ya había pagado: hay que devolverle la plata a mano desde el banco. El sistema solo guarda el motivo.
            </p>
          )}
          <input
            id={`motivo-${p.id}`}
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            placeholder={
              vista === "esperando_pago" ? "Ej: no transfirió" : "Ej: el cliente no atendió, falta de stock…"
            }
            className="mt-1 h-11 w-full rounded-[8px] border border-border bg-bg px-3 text-[16px] text-text outline-none focus:border-moe"
          />
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              disabled={pending || !motivo.trim()}
              onClick={() => cambiar("cancelado", motivo)}
              className={`${boton} bg-err text-white hover:opacity-90`}
            >
              {pending ? "Cancelando…" : "Confirmar cancelación"}
            </button>
            <button
              type="button"
              onClick={() => {
                setCancelando(false);
                setMotivo("");
              }}
              className={botonSecundario}
            >
              Volver
            </button>
          </div>
        </div>
      )}

      {error && <p className="mt-2 text-[13px] text-err">{error}</p>}
    </li>
  );
}
