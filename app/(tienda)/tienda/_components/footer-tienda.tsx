import Link from "next/link";
import { resumenHorarios } from "@/lib/tienda/horarios";
import { contactoSucursal, instagramSucursal } from "@/lib/tienda/contacto";
import type { SucursalTienda } from "@/lib/tienda/tipos";
import { HorariosEspeciales } from "./horarios-especiales";
import { IconoInstagram, IconoPin, IconoWhatsapp } from "./iconos";
import { ENVIO_AL_REPARTIDOR } from "./textos-pedido";

// Pie de la tienda: los datos reales de la sucursal que se está mirando
// (dirección, horarios, WhatsApp, Instagram si está cargado, cómo se paga y
// cómo funciona el envío) y los links legales.
export function FooterTienda({ sucursal }: { sucursal: SucursalTienda }) {
  const contacto = contactoSucursal(sucursal.slug);
  const instagram = instagramSucursal(sucursal.slug);
  // Búsqueda de Google Maps con la dirección y la ciudad (sin coordenadas inventadas).
  const mapa = sucursal.direccion
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${sucursal.direccion}, ${sucursal.nombre}, Buenos Aires, Argentina`)}`
    : null;
  const horarios = resumenHorarios(sucursal.horarios);

  return (
    <footer className="mt-16 border-t border-border bg-bg-2">
      <div className="mx-auto grid max-w-[1240px] gap-8 px-4 py-10 text-[14px] sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-display text-[19px] font-bold leading-tight tracking-tight">
            Bebidas Moe {sucursal.nombre}
          </p>
          <p className="mt-0.5 text-[13px] font-medium text-text-2">Te conviene</p>
          {sucursal.direccion && <p className="mt-3 text-text-2">{sucursal.direccion}</p>}
          {mapa && (
            <a
              href={mapa}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex min-h-11 items-center gap-1.5 font-semibold underline underline-offset-2"
            >
              <IconoPin className="h-[18px] w-[18px]" />
              Cómo llegar
            </a>
          )}
        </div>

        <div>
          <h2 className="font-semibold">Horarios</h2>
          <dl className="mt-2 space-y-1">
            {horarios.map((h) => (
              <div key={h.dias} className="flex flex-wrap gap-x-2">
                <dt className="text-text-2">{h.dias}</dt>
                <dd className="tabular-nums">{h.horas}</dd>
              </div>
            ))}
          </dl>
          <HorariosEspeciales especiales={sucursal.horariosEspeciales} variante="pie" className="mt-3" />
        </div>

        <div>
          <h2 className="font-semibold">Envíos y pagos</h2>
          <p className="mt-2 leading-relaxed text-text-2">
            Te lo llevamos en el momento, dentro del horario de la sucursal. Efectivo al repartidor o al retirar, o
            transferencia (te escribimos antes para confirmar el pedido).
          </p>
          <p className="mt-2 leading-relaxed text-text-2">{ENVIO_AL_REPARTIDOR}</p>
        </div>

        <div>
          <h2 className="font-semibold">Contacto</h2>
          <ul className="mt-2 space-y-1">
            {contacto && (
              <li>
                <a
                  href={contacto.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 font-semibold underline underline-offset-2"
                >
                  <IconoWhatsapp className="h-[18px] w-[18px]" />
                  WhatsApp {contacto.telefono}
                </a>
              </li>
            )}
            {instagram && (
              <li>
                <a
                  href={instagram.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 font-semibold underline underline-offset-2"
                >
                  <IconoInstagram className="h-[18px] w-[18px]" />@{instagram.usuario}
                </a>
              </li>
            )}
          </ul>
          <p className="mt-2 text-text-2">¿Dudas con tu pedido? Escribinos.</p>
        </div>
      </div>
      <nav
        aria-label="Información legal"
        className="flex flex-wrap justify-center gap-x-6 gap-y-1 border-t border-border px-4 pt-5 text-[13.5px]"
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
      <p className="px-4 pb-5 pt-3 text-center text-[13px] text-text-2">
        Prohibida la venta de bebidas alcohólicas a menores de 18 años. Beber con moderación.
      </p>
    </footer>
  );
}
