"use client";

import { EstadoSucursal, useEstadoHorario } from "./estado-sucursal";
import { TEXTO_PORTADA } from "./garantias";
import { useTienda } from "./tienda-provider";

// Portada de la tienda de Olavarría: la foto de la fachada de noche, con el
// cartel iluminado como protagonista. Las imágenes salen de
// scripts/hero-olavarria/generar.mjs (con 28px de aire negro arriba y la
// saturación un 18% más baja, ya horneados).
//
// Tres composiciones, pensadas por separado y no una sola achicada:
//  - Celular (< 640px): la foto arriba, recortada a los costados (la franja
//    negra que sobra a cada lado) para que el cartel ocupe casi todo el ancho;
//    abajo, sobre el mismo negro, el título, el botón y el estado.
//  - Tablet (640–1023px): foto más panorámica y el contenido en una fila abajo
//    (título y subtítulo a la izquierda, botón a la derecha).
//  - Escritorio (≥ 1024px): el contenido a la izquierda sobre el negro de la
//    noche y la foto a la derecha, que se funde con un degradado corto. Nada
//    de texto cae sobre el cartel ni sobre la entrada del local.
// Los beneficios de compra van en su propia franja (beneficios-tienda.tsx).

const FOTO = "/tienda/olavarria/fachada";

export function HeroOlavarria() {
  const { sucursal } = useTienda();
  const estado = useEstadoHorario(sucursal.horarios);
  const cerrado = estado !== null && !estado.abierto;

  return (
    <section aria-labelledby="titulo-portada" className="mx-auto max-w-[1240px] px-3 pt-3 sm:px-4 md:pt-5">
      <div className="overflow-hidden rounded-2xl border border-border bg-bg">
        {/* Escritorio: alto fijo (340px, 360px desde xl) y la foto ocupa el 62% del
            ancho (64% desde xl). Como la foto es más alta que la portada, se recorta
            abajo: se ve el cartel, el alero y la entrada hasta casi el piso. */}
        <div className="sobre-oscuro relative isolate bg-[#010103] text-white lg:h-[340px] xl:h-[360px]">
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
              className="absolute inset-x-0 bottom-0 h-[26%] bg-gradient-to-t from-[#010103] via-[rgba(1,1,3,0.55)] to-transparent lg:hidden"
            />
            {/* Escritorio: el borde izquierdo de la foto (cielo y pared, casi negros)
                se funde con el panel del texto en una transición larga y suave
                (curva en varios tramos, sin escalón), y no apaga el cartel. */}
            <div
              aria-hidden
              className="absolute inset-0 hidden bg-[linear-gradient(90deg,#010103_0%,rgba(1,1,3,0.94)_3%,rgba(1,1,3,0.72)_7%,rgba(1,1,3,0.4)_12%,rgba(1,1,3,0.14)_18%,rgba(1,1,3,0)_24%)] lg:block"
            />
          </div>

          <div className="portada-entra relative z-10 flex flex-col items-start px-4 pb-4 pt-1 sm:grid sm:grid-cols-[1fr_auto] sm:items-end sm:gap-x-6 sm:px-6 sm:pb-6 sm:pt-0 lg:flex lg:h-full lg:w-[calc(38%+3rem)] lg:flex-col lg:items-start lg:justify-center lg:pb-7 lg:pl-10 lg:pr-0 lg:pt-7 xl:w-[calc(36%+3rem)]">
            <h1
              id="titulo-portada"
              className="font-display text-[28px] font-semibold leading-[1.05] tracking-[-0.02em] text-balance sm:col-start-1 sm:row-start-1 sm:text-[32px] lg:text-[38px] xl:text-[42px]"
            >
              {TEXTO_PORTADA.titulo}
            </h1>
            <p className="mt-2 max-w-[34ch] text-[15px] leading-snug text-[rgba(255,255,255,0.82)] sm:col-start-1 sm:row-start-2 sm:max-w-[46ch] lg:mt-3 lg:text-[16px]">
              {TEXTO_PORTADA.subtitulo}
            </p>
            <a
              href="#catalogo"
              className="press mt-4 inline-flex h-12 items-center rounded-xl bg-moe px-6 text-[15px] font-semibold text-white hover:bg-moe-deep sm:col-start-2 sm:row-span-2 sm:row-start-1 sm:mt-0 lg:mt-5"
            >
              {TEXTO_PORTADA.boton}
            </a>
            <EstadoSucursal
              horarios={sucursal.horarios}
              variante="sobre-foto"
              className="mt-3 sm:col-span-2 sm:row-start-3 sm:justify-self-start lg:mt-4"
            />
            {/* Cerrado: lo único que hace falta saber es que igual se puede pedir. */}
            {cerrado && (
              <p className="mt-2 max-w-[40ch] text-[13.5px] leading-snug text-[rgba(255,255,255,0.72)] sm:col-span-2 sm:row-start-4">
                Podés armar tu pedido ahora y te lo llevamos apenas abramos.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
