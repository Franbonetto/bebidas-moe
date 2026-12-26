"use client";

import { useId } from "react";
import { IconoCerrar } from "./iconos";

// La foto de un producto en grande. Es un <dialog> modal, igual que el carrito: el
// navegador deja la página de atrás inerte, atrapa el foco, cierra con Escape y
// devuelve el foco a la foto que se tocó. Un toque en el fondo oscuro también lo cierra.
//
// Se monta recién al abrirlo (la tarjeta lo renderiza solo mientras está abierto): un
// catálogo tiene cientos de productos y no vale la pena un <dialog> por cada uno.
export function VisorFoto({
  src,
  alt,
  titulo,
  detalle,
  precio,
  sinStock,
  onCerrar,
}: {
  src: string;
  alt: string;
  titulo: string;
  detalle: string;
  precio: string;
  sinStock: boolean;
  onCerrar: () => void;
}) {
  const tituloId = useId();

  return (
    <dialog
      ref={(el) => {
        if (el && !el.open) el.showModal();
      }}
      onClose={onCerrar}
      onClick={(e) => {
        // El fondo oscuro cuenta como el propio <dialog>: tocarlo cierra.
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      aria-labelledby={tituloId}
      className="hoja dialogo-foto"
    >
      <div className="relative">
        <button
          type="button"
          onClick={(e) => e.currentTarget.closest("dialog")?.close()}
          aria-label="Cerrar foto"
          className="press absolute right-2.5 top-2.5 z-10 grid h-11 w-11 place-items-center rounded-full border border-border bg-bg text-text hover:bg-bg-2"
        >
          <IconoCerrar className="h-5 w-5" />
        </button>
        {/* Cuadrada y nunca más alta que la pantalla: con el celular acostado la foto se achica en vez de empujar el nombre fuera. */}
        <div className="aspect-square max-h-[62dvh] w-full">
          {/* Misma foto que la tarjeta (ya está en caché). Puede ser de cualquier dominio: <img> común. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={alt} decoding="async" className="h-full w-full object-contain p-5" />
        </div>
      </div>

      <div className="border-t border-border px-4 py-3.5">
        <h2 id={tituloId} className="text-[16px] font-medium leading-snug text-text">
          {titulo}
        </h2>
        <p className="mt-0.5 text-[14px] text-text-2">{detalle}</p>
        <p className="mt-2 flex items-baseline gap-3">
          <span className="text-[20px] font-semibold tabular-nums leading-none text-text">{precio}</span>
          {sinStock && <span className="text-[13px] font-semibold text-err">Sin stock</span>}
        </p>
      </div>
    </dialog>
  );
}
