"use client";

import { EstadoSucursal, useEstadoHorario } from "./estado-sucursal";
import { GARANTIAS } from "./garantias";
import { useTienda } from "./tienda-provider";

// Portada de la tienda de Olavarría: la foto de la fachada de noche, con el
// cartel iluminado como protagonista. Las imágenes salen de
// scripts/hero-olavarria/generar.mjs (con 28px de aire negro arriba y la
// saturación un 18% más baja, ya horneados).
//
// Tres composiciones, pensadas por separado y no una sola achicada:
//  - Celular (< 640px): la foto arriba, recortada a los costados (la franja
//    negra que sobra a cada lado) para que el cartel ocupe casi todo el ancho;
//    abajo, sobre el mismo negro, el título, el estado y el botón.
//  - Tablet (640–1023px): foto más panorámica y el contenido en una fila abajo
//    (título y estado a la izquierda, botón a la derecha).
//  - Escritorio (≥ 1024px): el contenido a la izquierda sobre el negro de la
//    noche y la foto a la derecha, que se funde con un degradado corto. Nada
//    de texto cae sobre el cartel ni sobre la entrada del local.
// Las garantías van en una franja blanca pegada abajo, no sobre la foto.

const FOTO = "/tienda/olavarria/fachada";

export function HeroOlavarria() {
  const { sucursal } = useTienda();
  const estado = useEstadoHorario(sucursal.horarios);
  const cerrado = estado !== null && !estado.abierto;

  return (
    <section aria-labelledby="titulo-portada" className="mx-auto max-w-[1240px] px-3 pt-3 sm:px-4 md:pt-5">
      <div className="overflow-hidden rounded-2xl border border-border bg-bg">
        {/* Escritorio: alto fijo (320px, 340px desde xl) y la foto ocupa el 62% del
            ancho (64% desde xl). Como la foto es más alta que la portada, se recorta
            abajo: se ve el cartel, el alero y la entrada hasta casi el piso. */}
        <div className="sobre-oscuro relative isolate bg-[#010103] text-white lg:h-[320px] xl:h-[340px]">
          <div className="relative aspect-[11/5] overflow-hidden sm:aspect-[12/5] lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[62%] xl:w-[64%]">
            {/* Es lo que más pesa en la pantalla (LCP): prioridad alta, tamaño
                declarado (el contenedor reserva el lugar, no hay saltos) y tres
                anchos para que cada pantalla baje solo lo que necesita. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${FOTO}-1100.webp`}
              srcSet={`${FOTO}-640.webp 640w, ${FOTO}-1100.webp 1100w, ${FOTO}-1672.webp 1672w`}
              sizes="(min-width: 1280px) 800px, (min-width: 1024px) 62vw, (min-width: 640px) 100vw, 112vw"
              width={1672}
              height={969}
              alt="Fachada de Bebidas Moe en Olavarría de noche, con el cartel iluminado"
              fetchPriority="high"
              decoding="async"
              className="absolute left-[-9.7%] top-0 h-auto w-[112%] max-w-none sm:left-0 sm:w-full"
            />
            {/* Celular y tablet: el borde de abajo se funde con el negro del contenido. */}
            <div
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-[18%] bg-gradient-to-t from-[#010103] to-transparent lg:hidden"
            />
            {/* Escritorio: el borde izquierdo de la foto (cielo y pared, casi negros)
                se funde con el panel del texto. Corto, para no apagar el cartel. */}
            <div
              aria-hidden
              className="absolute inset-0 hidden bg-[linear-gradient(90deg,#010103_0%,rgba(1,1,3,0.86)_4%,rgba(1,1,3,0.4)_9%,rgba(1,1,3,0)_14%)] lg:block"
            />
          </div>

          <div className="portada-entra relative z-10 flex flex-col items-start px-4 pb-4 pt-2.5 sm:grid sm:grid-cols-[1fr_auto] sm:items-end sm:gap-x-6 sm:px-6 sm:pb-6 sm:pt-1 lg:flex lg:h-full lg:w-[calc(38%+3rem)] lg:flex-col xl:w-[calc(36%+3rem)] lg:items-start lg:justify-start lg:pb-7 lg:pl-10 lg:pr-0 lg:pt-20 xl:pt-[5.4rem]">
            <h1
              id="titulo-portada"
              className="font-display text-[34px] font-extrabold leading-[0.94] tracking-[-0.03em] text-balance sm:col-start-1 sm:row-start-1 sm:text-[40px] lg:text-[48px] xl:text-[56px]"
            >
              Fría en tu puerta.
            </h1>
            <EstadoSucursal
              horarios={sucursal.horarios}
              variante="sobre-foto"
              className="mt-3 sm:col-start-1 sm:row-start-2 sm:justify-self-start lg:mt-4"
            />
            <a
              href="#catalogo"
              className="press mt-4 inline-flex h-12 items-center rounded-xl bg-moe px-6 text-[15px] font-semibold text-white hover:bg-moe-deep sm:col-start-2 sm:row-span-2 sm:row-start-1 sm:mt-0 lg:mt-5"
            >
              Ver productos
            </a>
            {/* Cerrado: lo único que hace falta saber es que igual se puede pedir.
                En escritorio el texto arranca desde arriba (el padding lo deja
                centrado cuando está abierto) y la portada tiene alto fijo: el
                mensaje aparece abajo cuando el navegador averigua la hora y no
                mueve nada de lo que ya estaba. */}
            {cerrado && (
              <p className="mt-3 max-w-[38ch] text-[15px] leading-relaxed text-[rgba(255,255,255,0.86)] sm:col-span-2 sm:row-start-3 lg:max-w-[36ch]">
                Armá tu pedido ahora y te lo llevamos apenas abramos.
              </p>
            )}
          </div>
        </div>

        {/* Garantías: franja blanca pegada a la foto. Celular y tablet: ícono arriba y
            el título corto; escritorio: ícono al costado con la aclaración debajo. */}
        <ul className="grid grid-cols-3 divide-x divide-border border-t border-border bg-bg">
          {GARANTIAS.map(({ icono: Icono, corto, largo }) => (
            <li
              key={corto}
              className="flex flex-col items-center justify-center gap-1.5 px-2 py-2.5 text-center md:flex-row md:gap-3 md:px-4 md:py-3.5 md:text-left"
            >
              <Icono className="h-[22px] w-[22px] shrink-0 text-ink-2" />
              <span className="text-[12.5px] font-medium leading-tight text-text md:text-[14.5px]">
                {corto}
                <span className="mt-0.5 hidden text-[13px] font-normal text-text-2 lg:block">{largo}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
