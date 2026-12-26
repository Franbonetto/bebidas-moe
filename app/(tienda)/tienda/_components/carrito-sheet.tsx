"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { formatoMoneda } from "@/app/(app)/vender/_lib/formato";
import { normalizarNombre } from "@/lib/tienda/texto";
import { useEstadoHorario } from "./estado-sucursal";
import { IconoCerrar, IconoPaquete } from "./iconos";
import { Stepper } from "./stepper";
import { ENVIO_APARTE } from "./textos-pedido";
import { useTienda } from "./tienda-provider";

// El pedido en curso. En el celular sube desde abajo como una hoja (se llega
// con el pulgar); en pantallas grandes entra por la derecha. Es un <dialog>
// modal: el navegador atrapa el foco, cierra con Escape, deja la página de
// atrás inerte y devuelve el foco al botón que lo abrió.
export function CarritoSheet() {
  const { sucursal, lineas, skuPorId, cotizacion, cambiar, fijar, vaciar, carritoAbierto, setCarritoAbierto } = useTienda();
  const ref = useRef<HTMLDialogElement>(null);
  // "Vaciar pedido" pide una confirmación en el mismo lugar, para no borrar todo de un toque sin querer.
  const [confirmandoVaciar, setConfirmandoVaciar] = useState(false);
  const cerrar = () => {
    setConfirmandoVaciar(false);
    setCarritoAbierto(false);
  };
  const estado = useEstadoHorario(sucursal.horarios, sucursal.horariosEspeciales);
  // Fuera de horario se puede armar el pedido igual: queda programado para cuando abrimos.
  const cerrado = estado !== null && !estado.abierto;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (carritoAbierto && !d.open) d.showModal();
    if (!carritoAbierto && d.open) d.close();
  }, [carritoAbierto]);

  const filas = lineas
    .map((l) => ({ ...l, sku: skuPorId.get(l.skuId) }))
    .filter((l): l is typeof l & { sku: NonNullable<typeof l.sku> } => !!l.sku);

  // Subtotal en efectivo de cada producto, ya con la promo que le tocó.
  function subtotalEfectivo(skuId: string) {
    return cotizacion.items
      .filter((i) => i.skuId === skuId)
      .reduce((acc, i) => acc + i.cantidad * i.precioUnitario, 0);
  }

  const hayDiferencia = cotizacion.totalLista > cotizacion.totalEfectivo;

  return (
    <dialog
      ref={ref}
      onClose={cerrar}
      onClick={(e) => {
        // Un toque en el fondo oscuro (que cuenta como el propio <dialog>) lo cierra.
        if (e.target === ref.current) cerrar();
      }}
      aria-labelledby="carrito-titulo"
      className="hoja hoja-lateral fixed inset-x-0 bottom-0 top-auto m-0 max-h-[88dvh] w-full max-w-none flex-col rounded-t-2xl open:flex md:inset-y-0 md:left-auto md:right-0 md:h-dvh md:max-h-none md:w-[440px] md:rounded-none"
    >
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4 md:h-16">
        <h2 id="carrito-titulo" className="font-display text-[22px] font-bold tracking-tight">
          Tu pedido
        </h2>
        <div className="flex items-center gap-1">
          {filas.length > 0 &&
            (confirmandoVaciar ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    vaciar();
                    setConfirmandoVaciar(false);
                  }}
                  className="press h-11 rounded-lg px-3 text-[14px] font-semibold text-err hover:bg-err-bg"
                >
                  Sí, vaciar
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmandoVaciar(false)}
                  className="press h-11 rounded-lg px-2 text-[14px] font-medium text-text-2 hover:bg-bg-2"
                >
                  No
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmandoVaciar(true)}
                className="press h-11 rounded-lg px-3 text-[14px] font-medium text-text-2 underline underline-offset-4 hover:text-moe"
              >
                Vaciar pedido
              </button>
            ))}
          <Link
            href={`/tienda/${sucursal.slug}/mis-pedidos`}
            onClick={cerrar}
            aria-label="Mis pedidos"
            title="Mis pedidos"
            className="press grid h-11 w-11 place-items-center rounded-full text-text hover:bg-bg-2"
          >
            <IconoPaquete className="h-6 w-6" />
          </Link>
          <button
            type="button"
            onClick={cerrar}
            aria-label="Cerrar pedido"
            className="press grid h-11 w-11 place-items-center rounded-full text-text hover:bg-bg-2"
          >
            <IconoCerrar className="h-6 w-6" />
          </button>
        </div>
      </div>

      {filas.length === 0 ? (
        <div className="flex flex-auto flex-col items-center justify-center px-8 py-14 text-center">
          <p className="font-display text-[22px] font-bold tracking-tight">Todavía no agregaste nada</p>
          <p className="mt-2 text-[15px] text-text-2">Buscá tu bebida o mirá los combos y sumalos con un toque.</p>
          <button
            type="button"
            onClick={cerrar}
            className="press mt-6 h-12 rounded-xl bg-moe px-6 text-[15px] font-semibold text-white hover:bg-moe-deep"
          >
            Ver productos
          </button>
          <Link
            href={`/tienda/${sucursal.slug}/mis-pedidos`}
            onClick={cerrar}
            className="press mt-2 inline-flex h-11 items-center gap-2 rounded-lg px-3 text-[14.5px] font-medium text-text-2 hover:text-text"
          >
            <IconoPaquete className="h-5 w-5" />
            Mis pedidos
          </Link>
        </div>
      ) : (
        <>
          <ul className="min-h-32 flex-auto divide-y divide-border overflow-y-auto overscroll-contain px-4">
            {filas.map(({ skuId, cantidad, sku }) => {
              const nombre = normalizarNombre(sku.nombre);
              return (
                <li key={skuId} className="py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[15px] font-medium leading-snug text-text">{nombre}</p>
                      <p className="mt-0.5 text-[13px] text-text-2">{sku.presentacion}</p>
                    </div>
                    <p className="shrink-0 text-[15px] font-semibold tabular-nums text-text">
                      {formatoMoneda.format(subtotalEfectivo(skuId))}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <Stepper
                      cantidad={cantidad}
                      nombre={nombre}
                      onMenos={() => cambiar(skuId, -1)}
                      onMas={() => cambiar(skuId, 1)}
                    />
                    <button
                      type="button"
                      onClick={() => fijar(skuId, 0)}
                      className="press inline-flex h-11 items-center rounded-lg px-3 text-[14px] font-medium text-text-2 underline underline-offset-4 hover:text-moe"
                      aria-label={`Quitar ${nombre} del pedido`}
                    >
                      Quitar
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="shrink-0 border-t border-border bg-bg px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
            {cerrado && (
              <p className="mb-2 rounded-lg bg-warn-bg px-3 py-1.5 text-[13px] leading-snug text-warn">
                Ahora estamos cerrados: tu pedido queda programado para {estado.proxima?.etiqueta ?? "cuando abramos"}.
              </p>
            )}
            {cotizacion.promociones.length > 0 && (
              <p className="mb-2 truncate rounded-lg bg-ok-bg px-3 py-1.5 text-[13px] leading-snug text-ok">
                Promo aplicada: {cotizacion.promociones.map(normalizarNombre).join(", ")}
              </p>
            )}
            <div className="flex items-baseline justify-between">
              <span className="text-[15px] text-text-2">Subtotal</span>
              <span className="text-[26px] font-semibold leading-none tabular-nums">
                {formatoMoneda.format(cotizacion.totalEfectivo)}
              </span>
            </div>
            <div className="mt-1 flex justify-between text-[13.5px] text-text-2">
              <span>Envío</span>
              <span>{ENVIO_APARTE}</span>
            </div>
            {hayDiferencia && (
              <p className="mt-1 text-[12.5px] leading-snug text-text-2">
                Precio en efectivo. Con transferencia: {formatoMoneda.format(cotizacion.totalLista)}, sin promos.
              </p>
            )}
            <Link
              href={`/tienda/${sucursal.slug}/checkout`}
              onClick={() => setCarritoAbierto(false)}
              className="press mt-3 flex h-14 items-center justify-center rounded-xl bg-moe text-[16px] font-semibold text-white hover:bg-moe-deep"
            >
              Continuar con el pedido
            </Link>
          </div>
        </>
      )}
    </dialog>
  );
}
