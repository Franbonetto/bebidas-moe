"use client";

import { EstadoSucursal } from "./estado-sucursal";
import { TEXTO_PORTADA } from "./garantias";
import { useTienda } from "./tienda-provider";

// Portada de la tienda de Olavarría: la foto de la fachada de noche, con el
// cartel iluminado como protagonista, y nada más que lo necesario para
// empezar a comprar: título, botón y si estamos abiertos. Las imágenes salen
// de scripts/hero-olavarria/generar.mjs (con 28px de aire negro arriba y la
// saturación un 18% más baja, ya horneados).
//
// Dos composiciones, pensadas por separado y no una sola achicada:
//  - Celular y tablet (< 1024px): la foto arriba, panorámica y baja (en el
//    celular recortada a los costados para que el cartel ocupe casi todo el
//    ancho), y abajo, sobre el mismo negro, el título y una fila con el botón
//    y el estado. Unos 210px en celular.
//  - Escritorio (≥ 1024px): el contenido a la izquierda sobre el negro de la
//    noche y la foto a la derecha, que se funde con un degradado corto. Nada
//    de texto cae sobre el cartel ni sobre la entrada del local. 320–340px.
// Los beneficios de compra van en su propia fila (beneficios-tienda.tsx).

const FOTO = "/tienda/olavarria/fachada";

export function HeroOlavarria() {
  const { sucursal } = useTienda();

  return (
    <section aria-labelledby="titulo-portada" className="mx-auto max-w-[1240px] px-3 pt-3 sm:px-4 md:pt-4">
      <div className="overflow-hidden rounded-2xl border border-border bg-bg">
        {/* Escritorio: alto fijo (320px, 340px desde xl) y la foto ocupa el 62% del
            ancho (64% desde xl). Como la foto es más alta que la portada, se recorta
            abajo: se ve el cartel, el alero y la entrada hasta casi el piso. */}
        <div className="sobre-oscuro relative isolate bg-[#010103] text-white lg:h-[320px] xl:h-[340px]">
          <div className="relative aspect-[4/1] overflow-hidden sm:aspect-[3.2/1] lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[62%] xl:w-[64%]">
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
              className="absolute inset-x-0 bottom-0 h-[38%] bg-gradient-to-t from-[#010103] via-[rgba(1,1,3,0.55)] to-transparent lg:hidden"
            />
            {/* Escritorio: el borde izquierdo de la foto (cielo y pared, casi negros)
                se funde con el panel del texto en una transición larga y suave
                (curva en varios tramos, sin escalón), y no apaga el cartel. */}
            <div
              aria-hidden
              className="absolute inset-0 hidden bg-[linear-gradient(90deg,#010103_0%,rgba(1,1,3,0.94)_3%,rgba(1,1,3,0.72)_7%,rgba(1,1,3,0.4)_12%,rgba(1,1,3,0.14)_18%,rgba(1,1,3,0)_24%)] lg:block"
            />
          </div>

          {/* Celular y tablet: el título a la izquierda y el botón a la derecha, con el
              estado debajo ocupando todo el ancho (el aviso de "cerrado" es largo y no
              entra al lado del botón). Escritorio: título arriba y, debajo, botón y
              estado en una fila. */}
          <div className="portada-entra relative z-10 grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2.5 px-4 pb-4 pt-1 sm:px-6 sm:pb-5 lg:flex lg:h-full lg:w-[calc(38%+3rem)] lg:flex-wrap lg:content-center lg:items-center lg:gap-x-3 lg:gap-y-5 lg:pb-7 lg:pl-10 lg:pr-0 lg:pt-7 xl:w-[calc(36%+3rem)]">
            <h1
              id="titulo-portada"
              className="font-display text-[23px] font-medium leading-[1.1] tracking-[-0.02em] text-balance sm:text-[30px] lg:basis-full lg:text-[36px] xl:text-[40px]"
            >
              {TEXTO_PORTADA.titulo}
            </h1>
            <a
              href="#catalogo"
              className="press inline-flex h-11 items-center rounded-xl bg-moe px-4 text-[15px] font-semibold text-white hover:bg-moe-deep sm:px-5"
            >
              {TEXTO_PORTADA.boton}
            </a>
            <EstadoSucursal
              horarios={sucursal.horarios}
              variante="sobre-foto"
              className="col-span-2 justify-self-start lg:col-auto"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
