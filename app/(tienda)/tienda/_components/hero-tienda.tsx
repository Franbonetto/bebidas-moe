"use client";

import { BeneficiosTienda } from "./beneficios-tienda";
import { EstadoSucursal, useEstadoHorario } from "./estado-sucursal";
import { TEXTO_PORTADA } from "./garantias";
import { HeroOlavarria } from "./hero-olavarria";
import { useTienda } from "./tienda-provider";

// Olavarría tiene portada con la foto de su fachada; el resto de las
// sucursales conserva el hero rojo. Se decide por el slug (sale del nombre,
// ver lib/tienda/slug.ts), igual que la URL de la tienda. Los dos llevan el
// mismo texto y, debajo, la misma franja de beneficios.
export function HeroTienda() {
  const { sucursal } = useTienda();
  return (
    <>
      {sucursal.slug === "olavarria" ? <HeroOlavarria /> : <HeroRojo />}
      <BeneficiosTienda />
    </>
  );
}

function HeroRojo() {
  const { sucursal } = useTienda();
  const estado = useEstadoHorario(sucursal.horarios);
  const cerrado = estado !== null && !estado.abierto;

  return (
    <section aria-labelledby="titulo-portada" className="mx-auto max-w-[1240px] px-3 pt-3 sm:px-4 md:pt-5">
      <div className="sobre-rojo overflow-hidden rounded-2xl bg-moe text-white">
        <div className="portada-entra flex flex-col items-start p-5 sm:p-7 md:min-h-[260px] md:justify-center md:px-12 md:py-10">
          <h1
            id="titulo-portada"
            className="font-display text-[30px] font-semibold leading-[1.05] tracking-[-0.02em] text-balance sm:text-[38px] md:text-[48px]"
          >
            {TEXTO_PORTADA.titulo}
          </h1>
          <p className="mt-2.5 max-w-[44ch] text-[15.5px] leading-snug text-[rgba(255,255,255,0.92)] md:mt-3 md:text-[17px]">
            {TEXTO_PORTADA.subtitulo}
          </p>
          <a
            href="#catalogo"
            className="press mt-5 inline-flex h-12 items-center rounded-xl bg-white px-6 text-[15px] font-semibold text-moe hover:bg-bg-2"
          >
            {TEXTO_PORTADA.boton}
          </a>
          <EstadoSucursal horarios={sucursal.horarios} variante="sobre-rojo" className="mt-4" />
          {/* Cerrado: lo único que hace falta saber es que igual se puede pedir. */}
          {cerrado && (
            <p className="mt-2 max-w-[40ch] text-[13.5px] leading-snug text-[rgba(255,255,255,0.9)]">
              Podés armar tu pedido ahora y te lo llevamos apenas abramos.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
