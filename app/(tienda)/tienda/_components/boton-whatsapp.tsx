"use client";

import { usePathname } from "next/navigation";
import { contactoSucursal } from "@/lib/tienda/contacto";
import { IconoWhatsapp } from "./iconos";
import { useTienda } from "./tienda-provider";

const MENSAJE = "Hola Bebidas Moe";

// Botón flotante de WhatsApp: abre el chat de la sucursal que se está mirando con
// "Hola Bebidas Moe" ya escrito. Va abajo a la izquierda a propósito: a la derecha
// pasan por debajo los "+" de las tarjetas y taparía justo lo que más se toca. Solo
// en pantallas anchas (≥1400px, donde sobra margen al lado del catálogo) pasa a la
// derecha, que es donde se lo espera. En celular queda por encima de la barra del
// pedido cuando esa aparece; en el
// checkout y el seguimiento no se muestra (tienen su propia barra y su propio
// contacto). Una sucursal sin número cargado no lo muestra.
export function BotonWhatsapp() {
  const { sucursal, cotizacion, hidratado, carritoAbierto } = useTienda();
  const ruta = usePathname();
  const contacto = contactoSucursal(sucursal.slug, MENSAJE);

  if (!contacto || ruta.includes("/checkout") || ruta.includes("/pedido/")) return null;

  // Misma condición que la barra del pedido (barra-carrito.tsx): ahí abajo hay otra cosa.
  const hayBarra = hidratado && cotizacion.unidades > 0 && !carritoAbierto;

  return (
    <a
      href={contacto.link}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Escribinos por WhatsApp a Bebidas Moe ${sucursal.nombre} (se abre en otra pestaña)`}
      className={`press fixed left-[max(0.75rem,env(safe-area-inset-left))] z-30 inline-flex h-14 w-14 items-center justify-center rounded-full bg-ok text-white hover:bg-[#166534] motion-safe:transition-[bottom] motion-safe:duration-200 md:bottom-6 md:max-[1399px]:left-6 min-[1400px]:left-auto min-[1400px]:right-6 ${
        hayBarra
          ? "bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))+5rem)]"
          : "bottom-[max(1rem,env(safe-area-inset-bottom))]"
      }`}
    >
      <IconoWhatsapp className="h-7 w-7" />
    </a>
  );
}
