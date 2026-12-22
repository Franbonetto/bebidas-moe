"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { formatoMoneda } from "@/app/(app)/vender/_lib/formato";
import { textoProductos } from "@/lib/tienda/texto";
import { IconoAbajo, IconoBolsa, IconoBuscar, IconoCerrar, IconoPaquete, IconoPin } from "./iconos";
import { useTienda } from "./tienda-provider";

// Encabezado fijo, en una sola fila de 56px (64 en pantallas grandes).
//  - Celular: logo, sucursal, "Mis pedidos" (solo el paquete) y carrito, y el
//    buscador a un toque (la lupa cambia la fila por el campo, con "Cancelar").
//    De la sucursal dependen precios y stock, por eso va siempre a la vista.
//  - Desde md: logo con el nombre, buscador siempre visible, sucursal, "Mis
//    pedidos" (con el texto desde lg) y carrito.
// El buscador vive acá y no en la página porque es lo primero que hace quien ya
// sabe lo que quiere: tiene que estar siempre a mano, sin scrollear.
export function HeaderTienda() {
  const { sucursal, cotizacion, hidratado, setCarritoAbierto, busqueda, setBusqueda } = useTienda();
  const entrada = useRef<HTMLInputElement>(null);
  const unidades = hidratado ? cotizacion.unidades : 0;

  // Solo celular: la fila pasa a ser el campo de búsqueda mientras se busca.
  const [abierta, setAbierta] = useState(false);
  const buscando = abierta || busqueda !== "";

  useEffect(() => {
    if (abierta) entrada.current?.focus();
  }, [abierta]);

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
          onClick={() => {
            setBusqueda("");
            setAbierta(false);
          }}
          className={`shrink-0 items-center gap-2 rounded-lg md:flex ${buscando ? "hidden" : "flex"}`}
          aria-label="Bebidas Moe, ir al inicio"
        >
          <Image src="/logo-moe.png" alt="" width={36} height={36} className="h-9 w-9" priority />
          {/* Nombre y slogan: solo desde sm; en el celular queda el logo para que el encabezado respire. */}
          <span className="hidden flex-col sm:flex">
            <span className="font-display text-[20px] font-bold leading-none tracking-tight">Bebidas Moe</span>
            <span className="mt-1 text-[12px] font-medium leading-none text-text-2">Te conviene</span>
          </span>
        </Link>

        {/* Celular: la sucursal, siempre a la vista. */}
        <Link
          href="/tienda"
          aria-label={`Sucursal ${sucursal.nombre}. Cambiar de sucursal`}
          className={`press h-10 min-w-0 items-center gap-1.5 rounded-full border border-border pl-3 pr-2.5 text-[14px] font-medium text-text md:hidden ${
            buscando ? "hidden" : "inline-flex"
          }`}
        >
          <IconoPin className="h-[18px] w-[18px] shrink-0 text-ink-2" />
          <span className="truncate">{sucursal.nombre}</span>
          <IconoAbajo className="h-4 w-4 shrink-0 text-ink-2" />
        </Link>

        <form
          role="search"
          onSubmit={buscar}
          className={`relative min-w-0 flex-1 md:block md:max-w-[420px] md:flex-none md:grow ${buscando ? "block" : "hidden"}`}
        >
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
            className="campo-busqueda h-11 w-full rounded-full border border-border bg-bg-2 pl-11 pr-11 text-[15px] text-text placeholder:text-ink-2"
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

        {/* Celular: al terminar de buscar se vuelve al encabezado de siempre. */}
        {buscando && (
          <button
            type="button"
            onClick={() => {
              setBusqueda("");
              setAbierta(false);
            }}
            className="press h-11 shrink-0 rounded-lg px-1.5 text-[15px] font-medium text-text md:hidden"
          >
            Cancelar
          </button>
        )}

        {/* Celular: la lupa abre el campo. */}
        {!buscando && (
          <button
            type="button"
            onClick={() => setAbierta(true)}
            aria-label="Buscar productos"
            className="press ml-auto grid h-11 w-11 shrink-0 place-items-center rounded-full border border-border text-text hover:bg-bg-2 md:hidden"
          >
            <IconoBuscar className="h-[22px] w-[22px]" />
          </button>
        )}

        {/* Sin margen automático el buscador y la sucursal quedarían pegados: este empuja a la sucursal y al carrito al borde. */}
        <span className="hidden flex-1 md:block" aria-hidden />

        <Link
          href="/tienda"
          className="press hidden h-11 shrink-0 items-center gap-1.5 rounded-full border border-border pl-3.5 pr-3 text-[14px] font-medium text-text hover:bg-bg-2 md:inline-flex"
          title="Cambiar de sucursal"
          aria-label={`Sucursal ${sucursal.nombre}. Cambiar de sucursal`}
        >
          <IconoPin className="h-[18px] w-[18px] text-ink-2" />
          {sucursal.nombre}
          <IconoAbajo className="h-4 w-4 text-ink-2" />
        </Link>

        {/* Seguimiento sin cuenta: el paquete lleva a "Mis pedidos". */}
        <Link
          href={`/tienda/${sucursal.slug}/mis-pedidos`}
          title="Mis pedidos"
          aria-label="Mis pedidos"
          className={`press inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border text-text hover:bg-bg-2 lg:w-auto lg:gap-2 lg:px-4 ${
            buscando ? "max-md:hidden" : ""
          }`}
        >
          <IconoPaquete className="h-[22px] w-[22px]" />
          <span className="hidden text-[14px] font-medium lg:inline">Mis pedidos</span>
        </Link>

        <button
          type="button"
          onClick={() => setCarritoAbierto(true)}
          className={`press relative h-11 w-11 shrink-0 place-items-center rounded-full border border-border text-text hover:bg-bg-2 md:inline-flex md:w-auto md:gap-2 md:px-4 ${
            buscando ? "hidden" : "grid"
          }`}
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
