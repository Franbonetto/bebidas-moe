"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatoMoneda } from "@/app/(app)/vender/_lib/formato";
import { formatoFechaHora } from "@/app/(app)/compras/_lib/formato";
import { linkWhatsapp, telefonoWhatsapp } from "@/lib/whatsapp";
import { cambiarEstadoPedidoWeb } from "../actions";
import { ESTADO_BADGE, ESTADO_LABEL, type EstadoPedidoWeb, type PedidoWebFila } from "../_lib/tipos";

export function PedidosWebLista({
  pedidos,
  sucursalNombre,
  puedeOperar,
  mostrando,
}: {
  pedidos: PedidoWebFila[];
  sucursalNombre: string;
  puedeOperar: boolean;
  mostrando: "activos" | "terminados";
}) {
  if (pedidos.length === 0) {
    return (
      <div className="rounded-card border border-border bg-bg p-8 text-center">
        <p className="text-[14px] font-medium text-text">
          {mostrando === "activos"
            ? `No hay pedidos web esperando en ${sucursalNombre}`
            : `No hubo pedidos web terminados en ${sucursalNombre} en los últimos 7 días`}
        </p>
        <p className="mt-1 text-[13px] text-text-2">
          {mostrando === "activos"
            ? "Cuando un cliente pida desde la tienda, aparece acá solo y suena un aviso."
            : "Los pedidos entregados o cancelados se ven acá durante una semana."}
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {pedidos.map((p) => (
        <PedidoCard key={p.id} pedido={p} puedeOperar={puedeOperar} />
      ))}
    </ul>
  );
}

function PedidoCard({ pedido: p, puedeOperar }: { pedido: PedidoWebFila; puedeOperar: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [cancelando, setCancelando] = useState(false);
  const [motivo, setMotivo] = useState("");

  // Un pedido programado para cuando abre la sucursal lo marca mientras siga
  // activo: la hora que muestra es la que importa, no hace falta compararla
  // con el reloj.
  const programado = p.programadoPara !== null && (p.estado === "nuevo" || p.estado === "aceptado" || p.estado === "listo_para_retirar");
  const whatsapp = telefonoWhatsapp(p.telefono);
  const mensaje = `Hola ${p.nombre.split(" ")[0]}! Te escribimos de Bebidas Moe por tu pedido #${p.numero}.`;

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

  // El POS donde se cobra depende de cómo lo pidió: con envío va a Envíos
  // (motomandado y dirección), para retirar va al Punto de venta.
  const hrefPos =
    p.modalidad === "envio"
      ? `/envios?sucursal=${p.sucursalId}&pedidoWeb=${p.id}`
      : `/vender?sucursal=${p.sucursalId}&pedidoWeb=${p.id}`;
  const etiquetaPos = p.modalidad === "envio" ? "Cargar en Envíos" : "Cobrar en el POS";

  const boton =
    "rounded-[6px] px-[12px] py-[7px] text-[13px] font-medium disabled:opacity-60";
  const botonPrimario = `${boton} bg-moe text-white hover:opacity-90`;
  const botonSecundario = `${boton} border border-border bg-bg text-text hover:bg-bg-2`;

  const puedeCancelar = p.estado === "nuevo" || p.estado === "aceptado" || p.estado === "listo_para_retirar";

  return (
    <li className="rounded-card border border-border bg-bg p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-[15px] font-semibold text-text tabular-nums">Pedido #{p.numero}</h2>
            <span className={`rounded-full px-2 py-[2px] text-[11.5px] font-medium ${ESTADO_BADGE[p.estado]}`}>
              {ESTADO_LABEL[p.estado]}
            </span>
            <span className="rounded-full bg-bg-2 px-2 py-[2px] text-[11.5px] font-medium text-text-2">
              {p.modalidad === "envio" ? "Con envío" : "Retira en el local"}
            </span>
            {programado && (
              <span className="rounded-full bg-orange-bg px-2 py-[2px] text-[11.5px] font-medium text-orange">
                Programado: {formatoFechaHora.format(new Date(p.programadoPara!))}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-[12.5px] text-text-3">Entró {formatoFechaHora.format(new Date(p.creadoEn))}</p>
        </div>

        <div className="text-right">
          <p className="text-[16px] font-semibold tabular-nums text-text">{formatoMoneda.format(p.subtotal)}</p>
          <p className="text-[12px] text-text-2">
            productos, en efectivo
            {p.modalidad === "envio" && (p.costoEnvio == null ? " · envío a confirmar" : ` · envío ${formatoMoneda.format(p.costoEnvio)}`)}
          </p>
        </div>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="text-[13px]">
          <p className="font-medium text-text">{p.nombre}</p>
          <p className="text-text-2 tabular-nums">{p.telefono}</p>
          {p.modalidad === "envio" && p.direccion && <p className="mt-1 text-text">{p.direccion}</p>}
          {p.notas && (
            <p className="mt-1 rounded-[6px] bg-warn-bg px-2 py-1 text-[12.5px] text-warn">“{p.notas}”</p>
          )}
          {p.estado === "cancelado" && p.canceladoMotivo && (
            <p className="mt-1 text-[12.5px] text-err">Motivo de la cancelación: {p.canceladoMotivo}</p>
          )}
        </div>

        <ul className="space-y-0.5 text-[13px]">
          {p.items.map((it, i) => (
            <li key={i} className="text-text">
              <span className="tabular-nums">{it.cantidad} ×</span> {it.nombre}
              {it.presentacion && <span className="text-text-2"> · {it.presentacion}</span>}
              {it.promocionNombre && <span className="ml-1 text-[11.5px] text-moe">({it.promocionNombre})</span>}
            </li>
          ))}
        </ul>
      </div>

      {puedeOperar && (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3">
          {p.estado === "nuevo" && (
            <button type="button" disabled={pending} onClick={() => cambiar("aceptado")} className={botonPrimario}>
              {pending ? "Guardando…" : "Aceptar pedido"}
            </button>
          )}

          {(p.estado === "aceptado" || p.estado === "listo_para_retirar") && (
            <Link href={hrefPos} className={`${botonPrimario} inline-block`}>
              {etiquetaPos} →
            </Link>
          )}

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

          {p.estado === "en_camino" && (
            <button type="button" disabled={pending} onClick={() => cambiar("entregado")} className={botonPrimario}>
              {pending ? "Guardando…" : "Marcar como entregado"}
            </button>
          )}

          {whatsapp && (
            <a
              href={linkWhatsapp(whatsapp, mensaje)}
              target="_blank"
              rel="noreferrer"
              className={`${botonSecundario} inline-block`}
            >
              Escribirle por WhatsApp
            </a>
          )}

          {puedeCancelar && !cancelando && (
            <button
              type="button"
              onClick={() => setCancelando(true)}
              className="ml-auto text-[12.5px] text-err underline hover:no-underline"
            >
              Cancelar pedido
            </button>
          )}
        </div>
      )}

      {cancelando && (
        <div className="mt-3 rounded-[6px] border border-err/30 bg-err-bg p-3">
          <label htmlFor={`motivo-${p.id}`} className="block text-[12.5px] font-medium text-err">
            ¿Por qué se cancela? (obligatorio)
          </label>
          <input
            id={`motivo-${p.id}`}
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            placeholder="Ej: el cliente no atendió, falta de stock…"
            className="mt-1 w-full rounded-[6px] border border-border bg-bg px-2 py-[6px] text-[13px] text-text outline-none focus:border-moe"
          />
          <div className="mt-2 flex gap-2">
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

      {error && <p className="mt-2 text-[12.5px] text-err">{error}</p>}
    </li>
  );
}
