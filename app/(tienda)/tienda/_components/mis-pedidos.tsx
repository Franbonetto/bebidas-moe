"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, useTransition } from "react";
import { formatoMoneda } from "@/app/(app)/vender/_lib/formato";
import { ZONA_ARGENTINA } from "@/lib/fecha";
import { contactoSucursal } from "@/lib/tienda/contacto";
import { etiquetaEstado, type EstadoPedidoWeb } from "@/lib/tienda/estados-pedido";
import type { ResumenPedidoWeb } from "@/lib/tienda/pedidos";
import {
  interpretarPedidosLocales,
  leerPedidosLocalesCrudo,
  olvidarPedidoLocal,
  suscribirPedidosLocales,
} from "@/lib/tienda/pedidos-locales";
import { numeroPedido } from "@/lib/tienda/transferencia";
import { buscarPedidoWeb, pedidosDeEsteDispositivo } from "../actions";
import { IconoFlechaIzq, IconoPaquete } from "./iconos";
import { useTienda } from "./tienda-provider";

// 16px en los campos: con menos, el iPhone hace zoom al tocar el input.
const entrada =
  "h-12 w-full rounded-xl border border-borde-campo bg-bg px-3.5 text-[16px] text-text placeholder:text-text-2";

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

// Pantalla "Mis pedidos": sin cuenta, sin contraseña. Muestra los pedidos hechos
// desde este dispositivo (con su estado al día) y deja encontrar cualquier otro
// con el número de pedido y el teléfono de la compra.
export function MisPedidos() {
  const router = useRouter();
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

  // Formulario de búsqueda por número y teléfono.
  const [numero, setNumero] = useState("");
  const [telefono, setTelefono] = useState("");
  const [trampa, setTrampa] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [buscando, iniciar] = useTransition();

  function buscar(ev: React.FormEvent) {
    ev.preventDefault();
    setError(null);
    if (!numero.replace(/\D/g, "")) {
      setError("Escribí el número de pedido, por ejemplo #0123.");
      document.getElementById("campo-numero")?.focus();
      return;
    }
    if (telefono.replace(/\D/g, "").length < 8) {
      setError("Revisá el teléfono: tiene que tener al menos 8 números.");
      document.getElementById("campo-telefono-consulta")?.focus();
      return;
    }
    iniciar(async () => {
      const r = await buscarPedidoWeb({ numero, telefono, trampa });
      if (r.ok) router.push(r.ruta);
      else setError(r.error);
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

      {/* Pedidos de este dispositivo */}
      <section aria-label="Pedidos de este dispositivo" className="mt-4">
        {visibles.length === 0 ? (
          <div className="flex items-center gap-3 rounded-2xl bg-bg-2 px-4 py-4">
            <IconoPaquete className="h-6 w-6 shrink-0 text-text-2" />
            <p className="text-[15px] leading-snug text-text-2">
              Todavía no hay pedidos en este dispositivo. Si pediste desde otro, buscalo abajo.
            </p>
          </div>
        ) : (
          <>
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
                            ? `${r.sucursalSlug === sucursal.slug ? "" : `${r.sucursalNombre} · `}${r.modalidad === "envio" ? "Envío" : "Retiro"} · ${fechaCorta(r.creadoEn)}`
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
          </>
        )}
      </section>

      {/* Buscar por número de pedido y teléfono */}
      <section aria-labelledby="buscar-pedido" className="mt-6 rounded-2xl border border-border p-4">
        <h2 id="buscar-pedido" className="font-display text-[20px] font-bold tracking-tight">
          Buscar un pedido
        </h2>
        <p className="mt-0.5 text-[14px] text-text-2">Con el número de pedido y el teléfono de la compra.</p>

        <form onSubmit={buscar} noValidate className="mt-3 space-y-3">
          <div>
            <label htmlFor="campo-numero" className="mb-1.5 block text-[14.5px] font-medium">
              Número de pedido
            </label>
            <input
              id="campo-numero"
              value={numero}
              onChange={(e) => setNumero(e.target.value.replace(/[^\d#]/g, "").slice(0, 12))}
              inputMode="numeric"
              autoComplete="off"
              placeholder="Ej: #0123"
              className={entrada}
            />
          </div>
          <div>
            <label htmlFor="campo-telefono-consulta" className="mb-1.5 block text-[14.5px] font-medium">
              Teléfono
            </label>
            <input
              id="campo-telefono-consulta"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value.slice(0, 30))}
              inputMode="tel"
              autoComplete="tel"
              placeholder="Con código de área"
              className={entrada}
            />
          </div>

          {/* Campo trampa para bots: fuera de pantalla, un humano no lo completa. */}
          <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <label>
              No completar
              <input tabIndex={-1} autoComplete="off" value={trampa} onChange={(e) => setTrampa(e.target.value)} />
            </label>
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-err-bg px-4 py-3 text-[14.5px] text-err">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={buscando}
            className="press h-12 w-full rounded-xl bg-moe text-[16px] font-semibold text-white hover:bg-moe-deep disabled:opacity-60"
          >
            {buscando ? "Buscando…" : "Ver pedido"}
          </button>
        </form>
      </section>

      {whatsapp && (
        <p className="mt-4 text-[14px] leading-snug text-text-2">
          ¿No tenés el número?{" "}
          <a
            href={whatsapp.link}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-text underline underline-offset-4"
          >
            Escribinos por WhatsApp
          </a>{" "}
          y lo buscamos.
        </p>
      )}
    </div>
  );
}
