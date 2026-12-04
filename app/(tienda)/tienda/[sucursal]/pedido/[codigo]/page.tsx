import Link from "next/link";
import { notFound } from "next/navigation";
import { formatoMoneda } from "@/app/(app)/vender/_lib/formato";
import { ZONA_ARGENTINA } from "@/lib/fecha";
import { cargarPedidoPorCodigo } from "@/lib/tienda/pedidos";
import { normalizarNombre } from "@/lib/tienda/texto";
import { IconoTilde } from "../../../_components/iconos";
import { SeguimientoRefresco } from "../../../_components/seguimiento-refresco";

// El estado cambia desde el POS: esta página nunca se cachea.
export const dynamic = "force-dynamic";

export const metadata = { title: "Seguimiento de tu pedido", robots: { index: false, follow: false } };

const PASOS = {
  envio: [
    ["nuevo", "Recibimos tu pedido"],
    ["aceptado", "Lo estamos preparando"],
    ["en_camino", "Va en camino"],
    ["entregado", "Entregado"],
  ],
  retiro: [
    ["nuevo", "Recibimos tu pedido"],
    ["aceptado", "Lo estamos preparando"],
    ["listo_para_retirar", "Listo para retirar"],
    ["entregado", "Entregado"],
  ],
} as const;

function cuando(iso: string): string {
  return new Intl.DateTimeFormat("es-AR", {
    timeZone: ZONA_ARGENTINA,
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export default async function PedidoPage({
  params,
}: {
  params: Promise<{ sucursal: string; codigo: string }>;
}) {
  const { sucursal: slug, codigo } = await params;

  const pedido = await cargarPedidoPorCodigo(codigo);
  if (!pedido) notFound();

  const pasos = PASOS[pedido.modalidad];
  const indiceActual = pasos.findIndex(([estado]) => estado === pedido.estado);
  const terminado = pedido.estado === "entregado" || pedido.estado === "cancelado";
  const total = pedido.subtotal + (pedido.costoEnvio ?? 0);
  const primerNombre = pedido.nombre.split(" ")[0];

  return (
    <div className="mx-auto max-w-[640px] px-4 py-8 md:py-12">
      {!terminado && <SeguimientoRefresco />}

      <h1 className="font-display text-[36px] font-extrabold leading-none tracking-[-0.03em] md:text-[48px]">
        Pedido #{pedido.numero}
      </h1>

      {pedido.estado === "cancelado" ? (
        <p className="mt-3 text-[16px] text-text-2">
          Este pedido fue cancelado. Si tenés dudas, comunicate con la sucursal.
        </p>
      ) : (
        <>
          <p className="mt-3 text-[16px] leading-relaxed text-text-2">
            Gracias, {primerNombre}.{" "}
            {pedido.programadoPara
              ? `Tu pedido quedó programado para ${cuando(pedido.programadoPara)}.`
              : pedido.modalidad === "envio"
                ? "Estamos tomando tu pedido para llevártelo en el momento."
                : "Estamos preparando tu pedido para que lo retires."}
          </p>

          <ol className="mt-8 space-y-0" aria-label="Estado del pedido">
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
                  <div className={`${ultimo ? "" : "pb-6"} pt-1`}>
                    <p className={`text-[16px] ${actual ? "font-semibold" : hecho ? "font-medium" : "text-text-2"}`}>
                      {etiqueta}
                    </p>
                    {actual && <p className="mt-0.5 text-[13.5px] text-text-2">Esta pantalla se actualiza sola.</p>}
                  </div>
                </li>
              );
            })}
          </ol>
        </>
      )}

      <section aria-labelledby="detalle" className="mt-10 rounded-2xl border border-border p-5">
        <h2 id="detalle" className="font-display text-[22px] font-bold tracking-tight">
          Detalle
        </h2>
        <ul className="mt-2 divide-y divide-border text-[14.5px]">
          {pedido.items.map((it, i) => (
            <li key={i} className="flex justify-between gap-4 py-3">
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
        <dl className="mt-1 space-y-1.5 border-t border-border pt-4 text-[15px]">
          <div className="flex justify-between">
            <dt className="text-text-2">Productos</dt>
            <dd className="tabular-nums">{formatoMoneda.format(pedido.subtotal)}</dd>
          </div>
          {pedido.modalidad === "envio" && (
            <div className="flex justify-between">
              <dt className="text-text-2">Envío</dt>
              <dd className="tabular-nums">
                {pedido.costoEnvio == null ? "A confirmar" : formatoMoneda.format(pedido.costoEnvio)}
              </dd>
            </div>
          )}
          <div className="flex items-baseline justify-between border-t border-border pt-3">
            <dt className="text-[16px] font-semibold">Total</dt>
            <dd className="text-[24px] font-semibold tabular-nums leading-none">{formatoMoneda.format(total)}</dd>
          </div>
        </dl>
        <p className="mt-4 text-[14px] leading-snug text-text-2">
          Pagás en efectivo {pedido.modalidad === "envio" ? "al recibir el pedido" : "en el local"}.
          {pedido.modalidad === "envio" &&
            pedido.costoEnvio == null &&
            " El costo del envío te lo confirmamos antes de despachar."}
        </p>
        {pedido.modalidad === "envio" && pedido.direccion && (
          <p className="mt-1 text-[14px] text-text-2">Entrega en: {pedido.direccion}</p>
        )}
      </section>

      <Link
        href={`/tienda/${slug}`}
        className="press mt-8 inline-flex h-12 items-center rounded-xl border border-borde-campo px-6 text-[15px] font-medium hover:bg-bg-2"
      >
        Volver a la tienda
      </Link>
    </div>
  );
}
