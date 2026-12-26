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
//  - Celular (< 768px): la foto arriba, a todo el ancho y sin recortar los
//    costados (se ve el cartel y el frente del local: vidriera y puerta; solo se
//    corta la vereda de abajo), y debajo, sobre el mismo negro, el título y, en
//    otro renglón, el botón con el estado. El título y el botón nunca comparten
//    renglón. Unos 330px.
//  - Tablet y escritorio (≥ 768px): el contenido a la izquierda sobre el negro de
//    la noche y la foto a la derecha, que se funde con un degradado corto. Nada
//    de texto cae sobre el cartel ni sobre la entrada del local. 280–340px.
// La foto nunca se estira: siempre `object-cover` con el alto o el ancho que
// manda, anclada arriba (el cartel no se corta jamás; lo que sobra se pierde
// abajo, en la vereda).
// Los beneficios de compra van en su propia fila (beneficios-tienda.tsx).

const FOTO = "/tienda/olavarria/fachada";

export function HeroOlavarria() {
  const { sucursal } = useTienda();

  return (
    <section aria-labelledby="titulo-portada" className="mx-auto max-w-[1240px] px-3 pt-3 sm:px-4 md:pt-4">
      <div className="overflow-hidden rounded-2xl border border-border bg-bg">
        {/* Desde md: alto fijo (280px, 320px desde lg, 340px desde xl) y la foto ocupa el
            62% del ancho (64% desde xl). Si la foto es más alta que la portada se recorta
            abajo: se ve el cartel, el alero y la entrada hasta casi el piso. */}
        <div className="sobre-oscuro relative isolate bg-[#010103] text-white md:h-[280px] lg:h-[320px] xl:h-[340px]">
          {/* Celular: 1.9:1 (2.4:1 desde sm), la foto de lado a lado: el ancho manda y el
              alto se corta abajo, en la vereda. */}
          <div className="relative aspect-[1.9/1] overflow-hidden sm:aspect-[2.4/1] md:absolute md:inset-y-0 md:right-0 md:aspect-auto md:w-[62%] xl:w-[64%]">
            {/* Es lo que más pesa en la pantalla (LCP): prioridad alta, tamaño
                declarado (el contenedor reserva el lugar, no hay saltos) y tres
                anchos para que cada pantalla baje solo lo que necesita. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${FOTO}-1100.webp`}
              srcSet={`${FOTO}-640.webp 640w, ${FOTO}-1100.webp 1100w, ${FOTO}-1672.webp 1672w`}
              sizes="(min-width: 1280px) 800px, (min-width: 768px) 62vw, 100vw"
              width={1672}
              height={969}
              alt="Fachada de Bebidas Moe en Olavarría de noche, con el cartel iluminado"
              fetchPriority="high"
              decoding="async"
              className="absolute inset-0 h-full w-full max-w-none object-cover object-top"
            />
            {/* Celular: el borde de abajo se funde con el negro del contenido. */}
            <div
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-[24%] bg-gradient-to-t from-[#010103] via-[rgba(1,1,3,0.5)] to-transparent md:hidden"
            />
            {/* Escritorio: el borde izquierdo de la foto (cielo y pared, casi negros)
                se funde con el panel del texto en una transición larga y suave
                (curva en varios tramos, sin escalón), y no apaga el cartel. */}
            <div
              aria-hidden
              className="absolute inset-0 hidden bg-[linear-gradient(90deg,#010103_0%,rgba(1,1,3,0.94)_3%,rgba(1,1,3,0.72)_7%,rgba(1,1,3,0.4)_12%,rgba(1,1,3,0.14)_18%,rgba(1,1,3,0)_24%)] md:block"
            />
          </div>

          {/* Título arriba y, debajo, el botón con el estado (si el aviso de "cerrado" no entra
              al lado del botón, baja a su propio renglón). */}
          <div className="portada-entra relative z-10 flex flex-col items-start gap-3 px-4 pb-4 pt-1 sm:px-6 sm:pb-5 md:h-full md:w-[calc(38%+3rem)] md:justify-center md:gap-5 md:pb-7 md:pl-10 md:pr-0 md:pt-7 xl:w-[calc(36%+3rem)]">
            <h1
              id="titulo-portada"
              className="font-display text-[22px] font-medium leading-[1.1] tracking-[-0.02em] text-balance sm:text-[28px] md:text-[30px] lg:text-[36px] xl:text-[40px]"
            >
              {TEXTO_PORTADA.titulo}
            </h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5">
              <a
                href="#catalogo"
                className="press inline-flex h-11 items-center rounded-xl bg-moe px-4 text-[15px] font-semibold text-white hover:bg-moe-deep sm:px-5"
              >
                {TEXTO_PORTADA.boton}
              </a>
              <EstadoSucursal horarios={sucursal.horarios} especiales={sucursal.horariosEspeciales} variante="sobre-foto" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
