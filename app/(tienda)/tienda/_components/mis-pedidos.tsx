"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore, useTransition } from "react";
import { formatoMoneda } from "@/app/(app)/vender/_lib/formato";
import { ZONA_ARGENTINA } from "@/lib/fecha";
import { contactoSucursal } from "@/lib/tienda/contacto";
import {
  etiquetaEstado,
  PASOS_PEDIDO,
  type EstadoPedidoWeb,
  type ModalidadPedido,
} from "@/lib/tienda/estados-pedido";
import type { EstadoPublicoPedido, ResumenPedidoWeb } from "@/lib/tienda/pedidos";
import {
  interpretarPedidosLocales,
  leerPedidosLocalesCrudo,
  olvidarPedidoLocal,
  suscribirPedidosLocales,
} from "@/lib/tienda/pedidos-locales";
import { numeroPedido } from "@/lib/tienda/transferencia";
import { buscarPedidoWeb, pedidosDeEsteDispositivo } from "../actions";
import { IconoBuscar, IconoFlechaIzq, IconoPaquete } from "./iconos";
import { useTienda } from "./tienda-provider";

const colorEstado: Record<EstadoPedidoWeb, string> = {
  nuevo: "bg-bg-2 text-text",
  aceptado: "bg-moe-soft text-moe-deep",
  en_camino: "bg-ok-bg text-ok",
  listo_para_retirar: "bg-ok-bg text-ok",
  entregado: "bg-bg-2 text-text-2",
  cancelado: "bg-err-bg text-err",
};

function fechaCorta(iso: string): string {
  return new Intl.DateTimeFormat("es-AR", {
    timeZone: ZONA_ARGENTINA,
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(iso));
}

const nombreCorto = (m: ModalidadPedido) => (m === "envio" ? "Envío" : "Retiro");

// Pantalla "Mis pedidos": sin cuenta, sin contraseña. Un solo campo para buscar por
// número de pedido O por teléfono (cualquiera de los dos), que muestra el estado, y
// debajo los pedidos hechos desde este dispositivo, que abren el detalle completo.
export function MisPedidos() {
  const { sucursal } = useTienda();

  // Los pedidos que este dispositivo guardó. El snapshot es el texto crudo de
  // localStorage: es estable entre lecturas, a diferencia de un arreglo nuevo.
  const crudo = useSyncExternalStore(suscribirPedidosLocales, leerPedidosLocalesCrudo, () => "[]");
  const lista = interpretarPedidosLocales(crudo);
  const claveCodigos = lista.map((p) => p.codigo).join(",");

  // Estado actual de esos pedidos, pedido al servidor una vez por conjunto de códigos.
  const [consulta, setConsulta] = useState<{
    clave: string;
    pedidos: ResumenPedidoWeb[];
    error: string | null;
  } | null>(null);

  useEffect(() => {
    if (!claveCodigos) return;
    let vigente = true;
    pedidosDeEsteDispositivo(claveCodigos.split(",")).then((r) => {
      if (!vigente) return;
      setConsulta({ clave: claveCodigos, pedidos: r.ok ? r.pedidos : [], error: r.ok ? null : r.error });
    });
    return () => {
      vigente = false;
    };
  }, [claveCodigos]);

  const cargando = claveCodigos !== "" && consulta?.clave !== claveCodigos;
  const resumenes = new Map((consulta?.clave === claveCodigos ? consulta.pedidos : []).map((p) => [p.codigo, p]));
  // Una referencia que el servidor no reconoce (pedido que ya no existe) no se muestra.
  // Si la consulta falló, se muestran todas tal como están guardadas.
  const visibles = lista.filter((p) => cargando || consulta?.error || resumenes.has(p.codigo));

  // Búsqueda: un solo campo, número de pedido o teléfono.
  const [dato, setDato] = useState("");
  const [trampa, setTrampa] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [encontrados, setEncontrados] = useState<EstadoPublicoPedido[] | null>(null);
  const [buscando, iniciar] = useTransition();

  function buscar(ev: React.FormEvent) {
    ev.preventDefault();
    setError(null);
    if (!dato.replace(/\D/g, "")) {
      setEncontrados(null);
      setError("Escribí tu número de pedido o tu teléfono.");
      document.getElementById("campo-dato")?.focus();
      return;
    }
    iniciar(async () => {
      const r = await buscarPedidoWeb({ dato, trampa });
      if (r.ok) {
        setEncontrados(r.pedidos);
      } else {
        setEncontrados(null);
        setError(r.error);
      }
    });
  }

  const whatsapp = contactoSucursal(sucursal.slug, "Hola Bebidas Moe, quiero consultar por un pedido.");

  return (
    <div className="mx-auto max-w-[560px] px-4 pb-14 pt-3 md:pt-6">
      <Link
        href={`/tienda/${sucursal.slug}`}
        className="press -ml-2 inline-flex h-11 items-center gap-1.5 rounded-lg px-2 text-[14.5px] font-medium text-text-2 hover:text-text"
      >
        <IconoFlechaIzq className="h-5 w-5" />
        Volver a la tienda
      </Link>

      <h1 className="mt-1 font-display text-[30px] font-bold leading-tight tracking-tight md:text-[38px]">
        Mis pedidos
      </h1>

      {/* Un solo renglón: número de pedido o teléfono, cualquiera de los dos. */}
      <form onSubmit={buscar} noValidate role="search" className="mt-3">
        <label htmlFor="campo-dato" className="sr-only">
          Número de pedido o teléfono
        </label>
        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1">
            <IconoBuscar className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-text-2" />
            {/* 16px: con menos, el iPhone hace zoom al tocar el campo. */}
            <input
              id="campo-dato"
              value={dato}
              onChange={(e) => setDato(e.target.value.replace(/[^\d#+()\-\s]/g, "").slice(0, 30))}
              inputMode="tel"
              autoComplete="off"
              enterKeyHint="search"
              placeholder="N° de pedido o teléfono"
              className="h-12 w-full rounded-xl border border-borde-campo bg-bg pl-11 pr-3 text-[16px] text-text placeholder:text-text-2"
            />
          </div>
          <button
            type="submit"
            disabled={buscando}
            className="press h-12 shrink-0 rounded-xl bg-moe px-5 text-[16px] font-semibold text-white hover:bg-moe-deep disabled:opacity-60"
          >
            {buscando ? "Buscando…" : "Buscar"}
          </button>
        </div>

        {/* Campo trampa para bots: fuera de pantalla, un humano no lo completa. */}
        <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            No completar
            <input tabIndex={-1} autoComplete="off" value={trampa} onChange={(e) => setTrampa(e.target.value)} />
          </label>
        </div>
      </form>

      {error && (
        <p role="alert" className="mt-3 rounded-xl bg-err-bg px-4 py-3 text-[14.5px] text-err">
          {error}
        </p>
      )}

      {encontrados && (
        <ul aria-label="Pedidos encontrados" className="mt-3 space-y-2.5">
          {encontrados.map((p) => (
            <li key={p.numero} className="rounded-2xl border border-border p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[17px] font-semibold tabular-nums">Pedido {numeroPedido(p.numero)}</p>
                  <p className="mt-0.5 text-[13.5px] text-text-2">
                    {p.sucursalNombre} · {nombreCorto(p.modalidad)} · {fechaCorta(p.creadoEn)}
                  </p>
                  {p.programadoPara && p.estado === "nuevo" && (
                    <p className="mt-0.5 text-[13.5px] text-text-2">Programado para {fechaCorta(p.programadoPara)}</p>
                  )}
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-[12.5px] font-semibold ${colorEstado[p.estado]}`}>
                  {etiquetaEstado(p.estado, p.modalidad)}
                </span>
              </div>
              <Progreso estado={p.estado} modalidad={p.modalidad} />
            </li>
          ))}
        </ul>
      )}

      {/* Pedidos de este dispositivo: abren el detalle completo. */}
      {visibles.length > 0 && (
        <section aria-labelledby="en-este-dispositivo" className="mt-6">
          <h2 id="en-este-dispositivo" className="mb-2 text-[15px] font-semibold">
            En este dispositivo
          </h2>
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border">
            {visibles.map((p) => {
              const r = resumenes.get(p.codigo);
              const numeroMostrado = r?.numero ?? p.numero;
              return (
                <li key={p.codigo}>
                  <Link
                    href={`/tienda/${r?.sucursalSlug || p.sucursal}/pedido/${p.codigo}`}
                    className="press flex min-h-[72px] items-center justify-between gap-3 px-4 py-3 hover:bg-bg-2"
                  >
                    <span className="min-w-0">
                      <span className="block text-[16px] font-semibold tabular-nums">
                        {numeroMostrado ? `Pedido ${numeroPedido(numeroMostrado)}` : "Pedido"}
                      </span>
                      <span className="mt-0.5 block truncate text-[13.5px] text-text-2">
                        {r
                          ? `${r.sucursalSlug === sucursal.slug ? "" : `${r.sucursalNombre} · `}${nombreCorto(r.modalidad)} · ${fechaCorta(r.creadoEn)}`
                          : fechaCorta(p.creadoEn)}
                      </span>
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-1">
                      {r ? (
                        <>
                          <span className={`rounded-full px-2.5 py-1 text-[12.5px] font-semibold ${colorEstado[r.estado]}`}>
                            {etiquetaEstado(r.estado, r.modalidad)}
                          </span>
                          <span className="text-[13px] tabular-nums text-text-2">{formatoMoneda.format(r.subtotal)}</span>
                        </>
                      ) : (
                        <span className="text-[13px] text-text-2">{cargando ? "Cargando…" : "Ver"}</span>
                      )}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          {consulta?.error && (
            <p role="alert" className="mt-2 text-[13.5px] text-text-2">
              {consulta.error}
            </p>
          )}
          <button
            type="button"
            onClick={() => lista.forEach((p) => olvidarPedidoLocal(p.codigo))}
            className="press -ml-2 mt-1 inline-flex h-11 items-center rounded-lg px-2 text-[13.5px] font-medium text-text-2 underline underline-offset-4 hover:text-text"
          >
            Borrar de este dispositivo
          </button>
        </section>
      )}

      {visibles.length === 0 && !encontrados && !error && (
        <div className="mt-4 flex items-center gap-3 rounded-2xl bg-bg-2 px-4 py-4">
          <IconoPaquete className="h-6 w-6 shrink-0 text-text-2" />
          <p className="text-[15px] leading-snug text-text-2">
            Buscá tu pedido con el número o con el teléfono con el que lo hiciste.
          </p>
        </div>
      )}

      {whatsapp && (
        <p className="mt-5 text-[14px] leading-snug text-text-2">
          ¿No lo encontrás?{" "}
          <a
            href={whatsapp.link}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-text underline underline-offset-4"
          >
            Escribinos por WhatsApp
          </a>
          .
        </p>
      )}
    </div>
  );
}

// Barra de avance del pedido: un tramo por paso real del sistema (4 pasos).
function Progreso({ estado, modalidad }: { estado: EstadoPedidoWeb; modalidad: ModalidadPedido }) {
  if (estado === "cancelado") return null;
  const pasos = PASOS_PEDIDO[modalidad];
  const indice = Math.max(0, pasos.findIndex(([e]) => e === estado));
  return (
    <div
      role="img"
      aria-label={`Paso ${indice + 1} de ${pasos.length}: ${pasos[indice][1]}`}
      className="mt-3 flex gap-1.5"
    >
      {pasos.map(([e], i) => (
        <span
          key={e}
          className={`h-1.5 flex-1 rounded-full ${i <= indice ? (estado === "entregado" ? "bg-text" : "bg-moe") : "bg-border"}`}
        />
      ))}
    </div>
  );
}
