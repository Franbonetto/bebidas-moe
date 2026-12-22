import Link from "next/link";
import { notFound } from "next/navigation";
import { formatoMoneda } from "@/app/(app)/vender/_lib/formato";
import { ZONA_ARGENTINA } from "@/lib/fecha";
import { PASOS_PEDIDO, nombreModalidad } from "@/lib/tienda/estados-pedido";
import { cargarPedidoPorCodigo } from "@/lib/tienda/pedidos";
import { contactoSucursal } from "@/lib/tienda/contacto";
import { slugSucursal } from "@/lib/tienda/slug";
import { normalizarNombre } from "@/lib/tienda/texto";
import { DATOS_TRANSFERENCIA, mensajeComprobante, numeroPedido, type PagoEstadoWeb } from "@/lib/tienda/transferencia";
import { CopiarAlias } from "../../../_components/copiar-alias";
import { IconoPaquete, IconoTilde } from "../../../_components/iconos";
import { CompartirSeguimiento, GuardarPedidoLocal } from "../../../_components/seguimiento-acciones";
import { SeguimientoRefresco } from "../../../_components/seguimiento-refresco";
import { ENVIO_AL_REPARTIDOR, ENVIO_APARTE } from "../../../_components/textos-pedido";

// El estado cambia desde el POS: esta página nunca se cachea.
export const dynamic = "force-dynamic";

export const metadata = { title: "Seguimiento de tu pedido", robots: { index: false, follow: false } };

const ESTADO_TRANSFERENCIA: Record<PagoEstadoWeb, string> = {
  no_aplica: "",
  pendiente: "Pendiente",
  solicitado: "Esperando pago",
  recibido: "Recibida",
};

function cuando(iso: string): string {
  return new Intl.DateTimeFormat("es-AR", {
    timeZone: ZONA_ARGENTINA,
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(iso)) + " hs";
}

export default async function PedidoPage({
  params,
}: {
  params: Promise<{ sucursal: string; codigo: string }>;
}) {
  const { sucursal: slug, codigo } = await params;

  const pedido = await cargarPedidoPorCodigo(codigo);
  if (!pedido) notFound();

  const esEnvio = pedido.modalidad === "envio";
  const porTransferencia = pedido.medioPago === "transferencia";
  // Los pasos son los estados reales del pedido en el sistema; solo cambia cómo
  // se llaman según sea envío o retiro.
  const pasos = PASOS_PEDIDO[pedido.modalidad];
  const indiceActual = pasos.findIndex(([estado]) => estado === pedido.estado);
  // Cada situación de una transferencia se muestra distinto (2026-12-05).
  const esperandoContacto = porTransferencia && pedido.estado === "nuevo" && pedido.pagoEstado === "pendiente";
  const debeTransferir = porTransferencia && pedido.estado === "nuevo" && pedido.pagoEstado === "solicitado";
  const montoATransferir = pedido.montoTransferencia ?? pedido.subtotal;
  const sucursalSlug = slugSucursal(pedido.sucursalNombre) || slug;
  const whatsappComprobante = contactoSucursal(sucursalSlug, mensajeComprobante(pedido.numero));
  const whatsappConsulta = contactoSucursal(sucursalSlug, `Hola Bebidas Moe, consulto por el pedido ${numeroPedido(pedido.numero)}.`);
  const terminado = pedido.estado === "entregado" || pedido.estado === "cancelado";

  return (
    <div className="mx-auto max-w-[640px] px-4 pb-10 pt-4 md:py-10">
      {!terminado && <SeguimientoRefresco />}
      <GuardarPedidoLocal
        codigo={pedido.codigo}
        numero={pedido.numero}
        sucursal={sucursalSlug}
        creadoEn={pedido.creadoEn}
      />

      <h1 className="font-display text-[34px] font-extrabold leading-none tracking-[-0.03em] md:text-[44px]">
        Pedido {numeroPedido(pedido.numero)}
      </h1>
      <p className="mt-2 text-[15px] text-text-2">
        {pedido.sucursalNombre} · {nombreModalidad(pedido.modalidad)}
        {pedido.programadoPara && pedido.estado === "nuevo" && (
          <>
            <br />
            Programado para {cuando(pedido.programadoPara)}
          </>
        )}
      </p>
      <div className="-mb-1 mt-1 flex flex-wrap items-center gap-x-4">
        <CompartirSeguimiento numero={numeroPedido(pedido.numero)} />
        <Link
          href={`/tienda/${slug}/mis-pedidos`}
          className="press inline-flex h-11 items-center gap-2 rounded-lg px-1 text-[14.5px] font-medium text-text-2 hover:text-text"
        >
          <IconoPaquete className="h-5 w-5" />
          Mis pedidos
        </Link>
      </div>

      {pedido.estado === "cancelado" ? (
        <p className="mt-4 text-[16px] text-text-2">
          Este pedido fue cancelado.{" "}
          {whatsappConsulta ? (
            <>
              Si tenés dudas,{" "}
              <a href={whatsappConsulta.link} target="_blank" rel="noreferrer" className="font-medium text-text underline underline-offset-4">
                escribinos por WhatsApp
              </a>
              .
            </>
          ) : (
            "Si tenés dudas, comunicate con la sucursal."
          )}
        </p>
      ) : (
        <>
          {esperandoContacto ? (
            <div className="mt-4 rounded-2xl border-2 border-moe bg-moe-soft p-4">
              <p className="font-display text-[22px] font-bold leading-tight tracking-tight">Todavía no transfieras</p>
              <p className="mt-1.5 text-[15.5px] leading-snug">
                {pedido.programadoPara
                  ? `Apenas abramos, te escribimos por WhatsApp para confirmar el pedido y pasarte los datos.`
                  : "En unos minutos te escribimos por WhatsApp para confirmar el pedido y pasarte los datos."}
              </p>
            </div>
          ) : debeTransferir ? (
            <div className="mt-4 rounded-2xl border-2 border-moe bg-moe-soft p-4">
              <p className="font-display text-[22px] font-bold leading-tight tracking-tight">Ya podés transferir</p>

              <dl className="mt-3 space-y-3 rounded-xl bg-bg p-4">
                <div>
                  <dt className="text-[13px] text-text-2">Monto a transferir</dt>
                  <dd className="text-[28px] font-semibold tabular-nums leading-tight">
                    {formatoMoneda.format(montoATransferir)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[13px] text-text-2">Alias</dt>
                  <dd className="mt-1 flex flex-wrap items-center gap-3">
                    <span className="text-[22px] font-semibold tracking-tight">{DATOS_TRANSFERENCIA.alias}</span>
                    <CopiarAlias alias={DATOS_TRANSFERENCIA.alias} />
                  </dd>
                </div>
                <div>
                  <dt className="text-[13px] text-text-2">A nombre de</dt>
                  <dd className="text-[16px] font-medium">{DATOS_TRANSFERENCIA.titular}</dd>
                </div>
              </dl>

              {esEnvio && <p className="mt-3 text-[14px] leading-snug text-text-2">{ENVIO_AL_REPARTIDOR}</p>}

              {whatsappComprobante ? (
                <a
                  href={whatsappComprobante.link}
                  target="_blank"
                  rel="noreferrer"
                  className="press sobre-rojo mt-3 flex min-h-14 w-full items-center justify-center rounded-2xl bg-moe px-5 text-[16px] font-semibold text-white"
                >
                  Enviar comprobante por WhatsApp
                </a>
              ) : null}
              <p className="mt-2.5 text-[13.5px] leading-snug text-text-2">
                Adjuntá la captura en la conversación. Apenas veamos el pago, preparamos tu pedido.
              </p>
            </div>
          ) : null}

          <ol className="mt-6 space-y-0" aria-label="Estado del pedido">
            {pasos.map(([estado, etiqueta], i) => {
              const hecho = i < indiceActual || pedido.estado === "entregado";
              const actual = i === indiceActual && pedido.estado !== "entregado";
              const ultimo = i === pasos.length - 1;
              return (
                <li key={estado} className="flex gap-4" aria-current={actual ? "step" : undefined}>
                  <div className="flex flex-col items-center">
                    <span
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-[14px] font-semibold ${
                        hecho
                          ? "bg-text text-white"
                          : actual
                            ? "bg-moe text-white"
                            : "border-2 border-borde-campo text-text-2"
                      }`}
                    >
                      {hecho ? <IconoTilde className="h-[18px] w-[18px]" /> : i + 1}
                    </span>
                    {!ultimo && <span className={`my-1 w-0.5 flex-1 ${hecho ? "bg-text" : "bg-border"}`} />}
                  </div>
                  <div className={`${ultimo ? "" : "pb-5"} pt-1`}>
                    <p className={`text-[16px] ${actual ? "font-semibold" : hecho ? "font-medium" : "text-text-2"}`}>
                      {etiqueta}
                    </p>
                    {actual && <p className="mt-0.5 text-[13.5px] text-text-2">Se actualiza sola.</p>}
                  </div>
                </li>
              );
            })}
          </ol>
        </>
      )}

      <section aria-labelledby="detalle" className="mt-7 rounded-2xl border border-border p-4">
        <h2 id="detalle" className="font-display text-[20px] font-bold tracking-tight">
          Detalle
        </h2>
        <ul className="mt-1 divide-y divide-border text-[14.5px]">
          {pedido.items.map((it, i) => (
            <li key={i} className="flex justify-between gap-4 py-2.5">
              <span className="min-w-0">
                <span className="tabular-nums text-text-2">{it.cantidad} × </span>
                {normalizarNombre(it.nombre)}
                {it.presentacion && <span className="block text-[13px] text-text-2">{it.presentacion}</span>}
                {it.promocionNombre && (
                  <span className="mt-0.5 inline-block rounded-md bg-moe-soft px-1.5 py-0.5 text-[12px] font-semibold text-moe">
                    {normalizarNombre(it.promocionNombre)}
                  </span>
                )}
              </span>
              <span className="shrink-0 font-medium tabular-nums">
                {formatoMoneda.format(it.cantidad * it.precioUnitario)}
              </span>
            </li>
          ))}
        </ul>
        <dl className="space-y-1.5 border-t border-border pt-3 text-[14.5px]">
          <div className="flex items-baseline justify-between">
            <dt className={esEnvio ? "text-text-2" : "text-[16px] font-semibold"}>{esEnvio ? "Subtotal" : "Total"}</dt>
            <dd className="text-[22px] font-semibold tabular-nums leading-none">{formatoMoneda.format(pedido.subtotal)}</dd>
          </div>
          {esEnvio && (
            <div className="flex justify-between">
              <dt className="text-text-2">Envío</dt>
              <dd className="text-text-2">{ENVIO_APARTE}</dd>
            </div>
          )}
          <div className="flex justify-between gap-4 pt-1">
            <dt className="shrink-0 text-text-2">Medio de pago</dt>
            <dd className="text-right">
              {porTransferencia
                ? `Transferencia · ${ESTADO_TRANSFERENCIA[pedido.pagoEstado].toLowerCase() || "pendiente"}`
                : `Efectivo · ${esEnvio ? "al repartidor" : "al retirar"}`}
            </dd>
          </div>
          {esEnvio && pedido.direccion && (
            <div className="flex justify-between gap-4">
              <dt className="shrink-0 text-text-2">Entrega en</dt>
              <dd className="text-right">{pedido.direccion}</dd>
            </div>
          )}
        </dl>
      </section>

      <Link
        href={`/tienda/${slug}`}
        className="press mt-6 inline-flex h-12 items-center rounded-xl border border-borde-campo px-6 text-[15px] font-medium hover:bg-bg-2"
      >
        Volver a la tienda
      </Link>
    </div>
  );
}
