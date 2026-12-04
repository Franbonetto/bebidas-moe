"use client";

import { EstadoSucursal, useEstadoHorario } from "./estado-sucursal";
import { IconoBilletes, IconoMoto, IconoSinRegistro } from "./iconos";
import { useTienda } from "./tienda-provider";

// Las tres razones por las que se pide acá y no en la tienda de la competencia.
// Cada una responde una duda que frena un pedido: cuándo llega, cómo se paga
// y si hay que registrarse. Van como lista, sin tarjetas.
const GARANTIAS = [
  {
    icono: IconoMoto,
    corto: "Envío en el momento",
    largo: "Dentro del horario de la sucursal",
  },
  {
    icono: IconoBilletes,
    corto: "Efectivo o transferencia",
    largo: "En efectivo al recibir, o transferís",
  },
  {
    icono: IconoSinRegistro,
    corto: "Sin registrarte",
    largo: "Sin cuenta y sin DNI",
  },
] as const;

export function HeroTienda() {
  const { sucursal } = useTienda();
  const estado = useEstadoHorario(sucursal.horarios);
  const cerrado = estado !== null && !estado.abierto;

  return (
    <section aria-labelledby="titulo-portada" className="mx-auto max-w-[1240px] px-3 pt-3 sm:px-4 md:pt-5">
      <div className="sobre-rojo overflow-hidden rounded-2xl bg-moe text-white">
        <div className="grid gap-5 p-5 sm:p-7 md:grid-cols-[1.25fr_1fr] md:items-center md:gap-12 md:p-12">
          <div className="portada-entra flex flex-col items-start">
            <h1
              id="titulo-portada"
              className="font-display text-[44px] font-extrabold leading-[0.94] tracking-[-0.03em] text-balance sm:text-[56px] md:text-[72px]"
            >
              Fría en tu puerta.
            </h1>
            {/* Abierto: el estado y las garantías ya lo dicen todo, sin párrafo. Cerrado: lo único que
                hace falta saber es que igual se puede pedir. */}
            <EstadoSucursal horarios={sucursal.horarios} variante="sobre-rojo" className="mt-4" />
            {cerrado && (
              <p className="mt-3 max-w-[38ch] text-[16px] leading-relaxed">
                Armá tu pedido ahora y te lo llevamos apenas abramos.
              </p>
            )}
            <a
              href="#catalogo"
              className="press mt-5 inline-flex h-12 items-center rounded-xl bg-white px-6 text-[15px] font-semibold text-moe hover:bg-bg-2"
            >
              Ver productos
            </a>
          </div>

          <ul className="grid grid-cols-3 gap-3 border-t border-[rgba(255,255,255,0.32)] pt-5 md:grid-cols-1 md:gap-0 md:divide-y md:divide-[rgba(255,255,255,0.32)] md:border-t-0 md:pt-0">
            {GARANTIAS.map(({ icono: Icono, corto, largo }) => (
              <li
                key={corto}
                className="flex flex-col gap-2 md:flex-row md:items-center md:gap-4 md:py-5 md:first:pt-0 md:last:pb-0"
              >
                <Icono className="h-6 w-6 shrink-0" />
                <span className="text-[13px] font-semibold leading-tight md:text-[17px]">
                  {corto}
                  <span className="mt-0.5 hidden text-[14.5px] font-normal md:block">{largo}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
