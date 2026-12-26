import Image from "next/image";
import Link from "next/link";
import { cargarSucursalesTienda } from "@/lib/tienda/catalogo";
import { resumenHorarios } from "@/lib/tienda/horarios";
import { EstadoSucursal } from "./_components/estado-sucursal";
import { HorariosEspeciales } from "./_components/horarios-especiales";
import { IconoFlechaDer, IconoMoto, IconoPin } from "./_components/iconos";

// Los horarios y las sucursales cambian poco: se recalculan cada minuto.
export const revalidate = 60;

export const metadata = { title: "Elegí tu sucursal" };

// Primera pantalla de la tienda: cada sucursal tiene sus precios, su stock y
// sus horarios, así que lo primero que se pregunta es desde cuál se pide.
export default async function ElegirSucursalPage() {
  const sucursales = await cargarSucursalesTienda();

  return (
    <main className="mx-auto flex min-h-dvh max-w-[900px] flex-col justify-center px-4 py-10 md:py-16">
      <div className="mb-8 flex flex-col items-center text-center md:mb-12">
        <Image src="/logo-moe.png" alt="Bebidas Moe" width={64} height={64} className="h-16 w-16" priority />
        <h1 className="mt-5 font-display text-[36px] font-extrabold leading-[1.02] tracking-[-0.03em] text-balance md:text-[52px]">
          ¿Desde dónde querés pedir?
        </h1>
      </div>

      {sucursales.length === 0 ? (
        <p className="rounded-2xl bg-bg-2 p-6 text-center text-[15px] text-text-2">
          La tienda online todavía no está habilitada. Volvé en un rato.
        </p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {sucursales.map((s) => (
            <li key={s.id}>
              <Link
                href={`/tienda/${s.slug}`}
                className="press group flex h-full flex-col rounded-2xl border border-border bg-bg p-5 hover:border-text md:p-6"
              >
                <EstadoSucursal horarios={s.horarios} especiales={s.horariosEspeciales} className="self-start" />
                <h2 className="mt-4 font-display text-[30px] font-bold leading-none tracking-tight">{s.nombre}</h2>
                {s.direccion && (
                  <p className="mt-2 flex items-center gap-1.5 text-[14.5px] text-text-2">
                    <IconoPin className="h-[18px] w-[18px] shrink-0" />
                    {s.direccion}
                  </p>
                )}
                <p className="mt-1.5 flex items-center gap-1.5 text-[14.5px] text-text-2">
                  <IconoMoto className="h-[18px] w-[18px] shrink-0" />
                  Delivery en horario comercial
                </p>

                <dl className="mt-5 space-y-1.5 text-[14px]">
                  {resumenHorarios(s.horarios).map((h) => (
                    <div key={h.dias} className="flex justify-between gap-4">
                      <dt className="text-text-2">{h.dias}</dt>
                      <dd className="text-right tabular-nums">{h.horas}</dd>
                    </div>
                  ))}
                </dl>

                <HorariosEspeciales especiales={s.horariosEspeciales} className="mt-3" />

                {/* mt-auto: el botón queda al pie aunque una sucursal tenga más filas de horarios */}
                <div className="mt-auto pt-6">
                  <span className="flex h-12 items-center justify-between rounded-xl bg-moe px-5 text-[15px] font-semibold text-white group-hover:bg-moe-deep">
                    Pedir desde {s.nombre}
                    <IconoFlechaDer className="h-5 w-5" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <nav
        aria-label="Información legal"
        className="mt-10 flex flex-wrap justify-center gap-x-6 gap-y-1 text-[13.5px] text-text-2"
      >
        <Link href="/tienda/terminos" className="underline underline-offset-2">
          Términos y condiciones
        </Link>
        <Link href="/tienda/privacidad" className="underline underline-offset-2">
          Privacidad
        </Link>
        <Link href="/tienda/arrepentimiento" className="underline underline-offset-2">
          Botón de arrepentimiento
        </Link>
      </nav>
    </main>
  );
}
