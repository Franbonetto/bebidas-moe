"use client";

import { useState } from "react";
import { formatoMoneda } from "@/app/(app)/vender/_lib/formato";
import { normalizarNombre, restoDelNombre } from "@/lib/tienda/texto";
import type { SkuTienda } from "@/lib/tienda/tipos";
import { IconoMas } from "./iconos";
import { Stepper } from "./stepper";
import { VisorFoto } from "./visor-foto";

// Tinte suave por categoría para los mosaicos sin foto. Clases escritas
// completas para que Tailwind las encuentre.
const TINTES = ["bg-tint-1", "bg-tint-2", "bg-tint-3", "bg-tint-4", "bg-tint-5", "bg-tint-6"] as const;
export const tinteDe = (n: number) => TINTES[n % TINTES.length];

// Tarjeta de producto. Con foto, un toque en la foto la abre en grande (VisorFoto).
// Sin foto va un mosaico con la marca en grande sobre el tinte de la categoría (y
// debajo, lo que distingue a este producto de otro de la misma marca), que se ve
// intencional y se reemplaza solo cuando el producto tenga imagen_url.
//
// No se avisa "quedan pocas": el mínimo que tiene cargado cada producto es
// su nivel de reposición interno, no escasez real, y mostrarlo etiquetaba la
// mitad del catálogo.
export function TarjetaProducto({
  sku,
  tinte,
  cantidad,
  promo,
  reservarInsignia = false,
  onCambiar,
  className = "",
}: {
  sku: SkuTienda;
  tinte: string;
  cantidad: number;
  promo?: { cantidadRequerida: number; precioPromocional: number };
  // En una lista donde solo algunas tarjetas llevan la etiqueta de descuento, las demás guardan su lugar para que los precios queden alineados.
  reservarInsignia?: boolean;
  onCambiar: (delta: number) => void;
  className?: string;
}) {
  const nombre = normalizarNombre(sku.nombre);
  const marca = sku.marca ? normalizarNombre(sku.marca) : null;
  const variante = restoDelNombre(nombre, marca);
  // "Pack x6", "Cajón x12": lo que distingue a un pack de la unidad suelta se ve en el mosaico, no solo en el texto gris.
  const pack = /^(pack|cajón|estuche)\s+x\s*(\d+)/i.exec(sku.presentacion);
  const [ampliada, setAmpliada] = useState(false);

  return (
    <li className={`flex flex-col ${className}`}>
      <div
        className={`relative aspect-square overflow-hidden rounded-xl ${sku.imagenUrl ? "bg-bg-2" : tinte}`}
      >
        {sku.imagenUrl ? (
          // La imagen puede ser una foto propia (/productos/<sku>.webp, ya
          // achicada) o una URL cargada a mano de cualquier dominio: next/image
          // pide declararlos, así que va un <img> común.
          // Un botón que cubre toda la foto: las etiquetas de arriba dejan pasar el toque
          // (pointer-events-none) y el + / stepper, que va después, queda por encima.
          <button
            type="button"
            onClick={() => setAmpliada(true)}
            aria-label={`Ver foto ampliada de ${nombre}, ${sku.presentacion}`}
            aria-haspopup="dialog"
            className="absolute inset-0 cursor-zoom-in rounded-xl"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={sku.imagenUrl}
              alt={`${nombre}, ${sku.presentacion}`}
              loading="lazy"
              decoding="async"
              // Las fotos vienen con fondo blanco: el multiply lo funde con el gris de la tarjeta.
              className={`h-full w-full object-contain p-3 mix-blend-multiply ${sku.disponible ? "" : "opacity-50"}`}
            />
          </button>
        ) : (
          <div aria-hidden className={`p-3.5 ${sku.disponible ? "" : "opacity-50"}`}>
            <span className="line-clamp-2 break-words font-display text-[clamp(1.15rem,5vw,1.65rem)] font-extrabold leading-[0.96] tracking-[-0.025em] text-text hyphens-auto">
              {marca ?? nombre}
            </span>
            {variante && (
              <span className="mt-1.5 line-clamp-1 text-[13.5px] font-medium leading-tight text-ink-2 lg:line-clamp-2">
                {variante}
              </span>
            )}
          </div>
        )}

        {/* La promo por cantidad va sobre la foto: así el precio queda en la misma línea en todas las tarjetas. */}
        {promo && (
          <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-md bg-bg px-2 py-0.5 text-[12.5px] font-semibold text-moe ring-1 ring-inset ring-border">
            {promo.cantidadRequerida}x {formatoMoneda.format(promo.precioPromocional)}
          </span>
        )}

        {!sku.disponible && (
          <span className="pointer-events-none absolute bottom-2.5 left-2.5 rounded-full bg-bg px-2.5 py-1 text-[12px] font-semibold text-err">
            Sin stock
          </span>
        )}

        {pack && sku.disponible && cantidad === 0 && (
          <span className="pointer-events-none absolute bottom-2.5 left-2.5 rounded-full bg-text px-2.5 py-1 text-[12px] font-semibold text-white">
            {pack[1].charAt(0).toUpperCase() + pack[1].slice(1).toLowerCase()} x{pack[2]}
          </span>
        )}

        {sku.disponible && (
          <div className="absolute bottom-2 right-2">
            {cantidad === 0 ? (
              <button
                type="button"
                onClick={() => onCambiar(1)}
                aria-label={`Agregar ${nombre}, ${sku.presentacion}`}
                className="press grid h-11 w-11 place-items-center rounded-full bg-moe text-white hover:bg-moe-deep"
              >
                <IconoMas className="h-6 w-6" />
              </button>
            ) : (
              <Stepper
                cantidad={cantidad}
                nombre={nombre}
                onMenos={() => onCambiar(-1)}
                onMas={() => onCambiar(1)}
              />
            )}
          </div>
        )}
      </div>

      {ampliada && sku.imagenUrl && (
        <VisorFoto
          src={sku.imagenUrl}
          alt={`${nombre}, ${sku.presentacion}`}
          titulo={nombre}
          detalle={sku.presentacion}
          precio={formatoMoneda.format(sku.precioLista)}
          sinStock={!sku.disponible}
          onCerrar={() => setAmpliada(false)}
        />
      )}

      <div className="flex flex-1 flex-col px-0.5 pt-2.5">
        {/* Alto de dos líneas siempre: las tarjetas de una fila quedan alineadas aunque un nombre sea corto. */}
        <h3 className="line-clamp-2 min-h-[2.75em] text-[14.5px] font-medium leading-snug text-text">{nombre}</h3>
        <p className="mt-0.5 line-clamp-1 text-[13px] text-text-2">{sku.presentacion}</p>

        <div className="mt-auto pt-2">
          <p className="flex items-baseline gap-1.5">
            <span className="text-[18px] font-semibold tabular-nums leading-none text-text">
              {formatoMoneda.format(sku.precioLista)}
            </span>
          </p>
          {/* El precio de la tarjeta es siempre el de lista. Si pagando con billete tiene
              descuento, se avisa acá, debajo del precio y nunca sobre la foto; el carrito
              lo cobra al elegir efectivo. */}
          {sku.descuentoEfectivoPct ? (
            <p className="mt-1.5 inline-flex h-5 items-center whitespace-nowrap rounded-md bg-moe-soft px-1.5 text-[12px] font-semibold leading-none text-moe-deep">
              {sku.descuentoEfectivoPct}% OFF en efectivo
            </p>
          ) : (
            reservarInsignia && <span aria-hidden className="mt-1.5 block h-5" />
          )}
        </div>
      </div>
    </li>
  );
}
