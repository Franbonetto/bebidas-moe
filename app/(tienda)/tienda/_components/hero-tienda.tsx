"use client";

import { BeneficiosTienda } from "./beneficios-tienda";
import { EstadoSucursal } from "./estado-sucursal";
import { TEXTO_PORTADA } from "./garantias";
import { HeroOlavarria } from "./hero-olavarria";
import { useTienda } from "./tienda-provider";

// Olavarría tiene portada con la foto de su fachada; el resto de las
// sucursales conserva el hero rojo. Se decide por el slug (sale del nombre,
// ver lib/tienda/slug.ts), igual que la URL de la tienda. Los dos llevan el
// mismo texto y, debajo, la misma fila de beneficios.
export function HeroTienda() {
  const { sucursal } = useTienda();
  return (
    <>
      {sucursal.slug === "olavarria" ? <HeroOlavarria /> : <HeroRojo />}
      <BeneficiosTienda />
    </>
  );
}

// Título, botón y estado: lo mismo que la portada con foto, sobre el rojo de la marca.
function HeroRojo() {
  const { sucursal } = useTienda();

  return (
    <section aria-labelledby="titulo-portada" className="mx-auto max-w-[1240px] px-3 pt-3 sm:px-4 md:pt-4">
      <div className="sobre-rojo overflow-hidden rounded-2xl bg-moe text-white">
        <div className="portada-entra grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-3 px-4 py-5 sm:px-7 md:flex md:min-h-[240px] md:flex-wrap md:content-center md:gap-x-3 md:gap-y-6 md:px-12 md:py-9">
          <h1
            id="titulo-portada"
            className="font-display text-[23px] font-medium leading-[1.1] tracking-[-0.02em] text-balance sm:text-[30px] md:basis-full md:text-[44px]"
          >
            {TEXTO_PORTADA.titulo}
          </h1>
          <a
            href="#catalogo"
            className="press inline-flex h-11 items-center rounded-xl bg-white px-4 text-[15px] font-semibold text-moe hover:bg-bg-2 sm:px-5"
          >
            {TEXTO_PORTADA.boton}
          </a>
          <EstadoSucursal
            horarios={sucursal.horarios}
            variante="sobre-rojo"
            className="col-span-2 justify-self-start md:col-auto"
          />
        </div>
      </div>
    </section>
  );
}
