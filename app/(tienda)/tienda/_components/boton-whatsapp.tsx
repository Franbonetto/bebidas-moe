"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { contactoSucursal } from "@/lib/tienda/contacto";
import { IconoWhatsapp } from "./iconos";
import { useTienda } from "./tienda-provider";

const MENSAJE = "Hola Bebidas Moe";

// Botón flotante de WhatsApp. Para no tapar precios ni botones de compra:
//  - se esconde mientras se baja por el catálogo y vuelve en cuanto se sube (o
//    se está arriba de todo), así que nunca queda encima de lo que se está mirando;
//  - desde 1400px de ancho queda fuera del contenido y se muestra siempre;
//  - sube sobre la barra del pedido cuando esta aparece;
//  - no se muestra en el checkout ni en el seguimiento del pedido.
// Escondido, sale del orden de tabulación y de los lectores de pantalla; el
// mismo número está en el pie de página.
export function BotonWhatsapp() {
  const { sucursal, cotizacion, hidratado, carritoAbierto } = useTienda();
  const ruta = usePathname();
  const [oculto, setOculto] = useState(false);

  useEffect(() => {
    let ultimo = window.scrollY;
    let esperando = false;
    function alDesplazar() {
      if (esperando) return;
      esperando = true;
      requestAnimationFrame(() => {
        esperando = false;
        const y = window.scrollY;
        const delta = y - ultimo;
        if (y < 80) setOculto(false);
        else if (delta > 8) setOculto(true);
        else if (delta < -8) setOculto(false);
        if (Math.abs(delta) > 8) ultimo = y;
      });
    }
    window.addEventListener("scroll", alDesplazar, { passive: true });
    return () => window.removeEventListener("scroll", alDesplazar);
  }, []);

  const contacto = contactoSucursal(sucursal.slug, MENSAJE);
  if (!contacto || ruta.includes("/checkout") || ruta.includes("/pedido/")) return null;

  const hayBarra = hidratado && cotizacion.unidades > 0 && !carritoAbierto;

  return (
    <a
      href={contacto.link}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Escribinos por WhatsApp a Bebidas Moe ${sucursal.nombre} (se abre en otra pestaña)`}
      className={`press fixed left-[max(0.75rem,env(safe-area-inset-left))] z-30 inline-flex h-12 w-12 items-center justify-center rounded-full bg-ok text-white hover:bg-[#166534] motion-safe:transition-[bottom,transform,opacity,visibility] motion-safe:duration-200 md:bottom-6 md:h-14 md:w-14 md:max-[1399px]:left-6 min-[1400px]:visible min-[1400px]:left-auto min-[1400px]:right-6 min-[1400px]:translate-y-0 min-[1400px]:opacity-100 ${
        oculto ? "invisible translate-y-4 opacity-0" : "visible translate-y-0 opacity-100"
      } ${hayBarra ? "bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))+5rem)]" : "bottom-[max(1rem,env(safe-area-inset-bottom))]"}`}
    >
      <IconoWhatsapp className="h-6 w-6 md:h-7 md:w-7" />
    </a>
  );
}
