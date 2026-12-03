"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { formatoMoneda } from "@/app/(app)/vender/_lib/formato";
import { textoProductos } from "@/lib/tienda/texto";
import { IconoBolsa, IconoBuscar, IconoCerrar } from "./iconos";
import { useTienda } from "./tienda-provider";

// Encabezado fijo: logo, buscador y carrito, en una sola fila de 56px (64 en
// pantallas grandes). El buscador vive acá y no en la página porque es lo
// primero que hace quien ya sabe lo que quiere: tiene que estar siempre a
// mano, sin scrollear.
export function HeaderTienda() {
  const { sucursal, cotizacion, hidratado, setCarritoAbierto, busqueda, setBusqueda } = useTienda();
  const entrada = useRef<HTMLInputElement>(null);
  const unidades = hidratado ? cotizacion.unidades : 0;

  function buscar(e: React.FormEvent) {
    e.preventDefault();
    // Cierra el teclado del celular y lleva a los resultados.
    entrada.current?.blur();
    document.getElementById("catalogo")?.scrollIntoView({ block: "start" });
  }

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-bg">
      <div className="mx-auto flex h-14 max-w-[1240px] items-center gap-2 px-3 sm:px-4 md:h-16 md:gap-4">
        <Link
          href={`/tienda/${sucursal.slug}`}
          onClick={() => setBusqueda("")}
          className="flex shrink-0 items-center gap-2 rounded-lg"
          aria-label="Bebidas Moe, ir al inicio"
        >
          <Image src="/logo-moe.png" alt="" width={36} height={36} className="h-9 w-9" priority />
          <span className="hidden font-display text-[21px] font-bold tracking-tight sm:inline">Bebidas Moe</span>
        </Link>

        <form role="search" onSubmit={buscar} className="relative min-w-0 flex-1 md:max-w-[560px] md:flex-none md:grow">
          <IconoBuscar className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-text-2" />
          <input
            ref={entrada}
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            enterKeyHint="search"
            autoComplete="off"
            spellCheck={false}
            placeholder="Buscá tu bebida"
            aria-label="Buscar productos"
            className="h-11 w-full rounded-full bg-bg-2 pl-11 pr-11 text-[15px] text-text placeholder:text-ink-2"
          />
          {busqueda && (
            <button
              type="button"
              onClick={() => {
                setBusqueda("");
                entrada.current?.focus();
              }}
              aria-label="Borrar búsqueda"
              className="press absolute right-1 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-text-2 hover:bg-border"
            >
              <IconoCerrar className="h-[18px] w-[18px]" />
            </button>
          )}
        </form>

        <Link
          href="/tienda"
          className="hidden h-11 shrink-0 items-center rounded-full border border-border px-4 text-[14px] font-medium text-text hover:bg-bg-2 md:inline-flex"
          title="Cambiar de sucursal"
        >
          {sucursal.nombre}
        </Link>

        <button
          type="button"
          onClick={() => setCarritoAbierto(true)}
          className="press relative grid h-11 w-11 shrink-0 place-items-center rounded-full border border-border text-text hover:bg-bg-2 md:inline-flex md:w-auto md:gap-2 md:px-4"
          aria-label={unidades > 0 ? `Abrir pedido, ${textoProductos(unidades)}` : "Abrir pedido, vacío"}
        >
          <IconoBolsa className="h-[22px] w-[22px]" />
          {unidades > 0 && (
            <span className="hidden text-[14px] font-semibold tabular-nums md:inline">
              {formatoMoneda.format(cotizacion.totalEfectivo)}
            </span>
          )}
          {unidades > 0 && (
            <span
              key={unidades}
              className="cuenta-pop absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-moe px-1 text-[11px] font-bold leading-none text-white"
              aria-hidden
            >
              {unidades > 99 ? "99+" : unidades}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
