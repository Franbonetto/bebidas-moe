import Link from "next/link";
import { resumenHorarios } from "@/lib/tienda/horarios";
import { contactoSucursal } from "@/lib/tienda/contacto";
import type { SucursalTienda } from "@/lib/tienda/tipos";

export function FooterTienda({ sucursal }: { sucursal: SucursalTienda }) {
  const contacto = contactoSucursal(sucursal.slug);
  return (
    <footer className="mt-16 border-t border-border bg-bg-2">
      <div className="mx-auto grid max-w-[1240px] gap-8 px-4 py-10 text-[14px] md:grid-cols-3">
        <div>
          <p className="font-display text-[19px] font-bold tracking-tight">Bebidas Moe {sucursal.nombre}</p>
          {sucursal.direccion && <p className="mt-1 text-text-2">{sucursal.direccion}</p>}
        </div>

        <div>
          <h2 className="font-semibold">Horarios</h2>
          <dl className="mt-2 space-y-1">
            {resumenHorarios(sucursal.horarios).map((h) => (
              <div key={h.dias} className="flex flex-wrap gap-x-2">
                <dt className="text-text-2">{h.dias}</dt>
                <dd className="tabular-nums">{h.horas}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div>
          <h2 className="font-semibold">Cómo pedís</h2>
          <p className="mt-2 leading-relaxed text-text-2">
            Armás el pedido, lo confirmás y te lo llevamos en el momento, dentro del horario comercial. Pagás en
            efectivo al recibir o en el local, o por transferencia (te escribimos antes para confirmar el pedido). El
            envío lo pagás siempre en efectivo al recibir el pedido.
          </p>
          {contacto && (
            <p className="mt-3">
              <span className="text-text-2">¿Dudas con tu pedido? </span>
              <a
                href={contacto.link}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline underline-offset-2"
              >
                WhatsApp {contacto.telefono}
              </a>
            </p>
          )}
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
