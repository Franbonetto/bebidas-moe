import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { cargarCatalogoTienda, cargarSucursalPorSlug } from "@/lib/tienda/catalogo";
import { AgeGate } from "../_components/age-gate";
import { BarraCarrito } from "../_components/barra-carrito";
import { BotonWhatsapp } from "../_components/boton-whatsapp";
import { CarritoSheet } from "../_components/carrito-sheet";
import { FooterTienda } from "../_components/footer-tienda";
import { HeaderTienda } from "../_components/header-tienda";
import { TiendaProvider } from "../_components/tienda-provider";

// El catálogo queda en caché: miles de visitas no son miles de consultas a la
// base. Cada cambio de precio, promo, stock o producto que se hace desde el
// sistema lo invalida en el acto (refrescarTienda(), lib/tienda/refrescar.ts),
// así que la próxima visita ya lo ve. Los 60 s son la red para lo que se cambia
// por fuera de la app (SQL Editor). Igual, el pedido se recotiza siempre con
// datos frescos antes de grabarse (lib/tienda/pedidos.ts), así que nunca se
// cobra de más ni de menos.
export const revalidate = 60;

// Sin esto, Next trata la ruta como dinámica pura y ignora el `revalidate`:
// cada visita iría a la base. Devolver una lista vacía le dice "no
// pre-generes nada en el build, pero guardá en caché cada sucursal la
// primera vez que alguien la pida".
export function generateStaticParams() {
  return [];
}

export default async function SucursalLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ sucursal: string }>;
}) {
  const { sucursal: slug } = await params;

  const sucursal = await cargarSucursalPorSlug(slug);
  if (!sucursal) notFound();

  const catalogo = await cargarCatalogoTienda(sucursal);

  return (
    <TiendaProvider sucursal={sucursal} catalogo={catalogo}>
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70] focus:rounded-lg focus:bg-text focus:px-4 focus:py-3 focus:text-[15px] focus:font-semibold focus:text-white"
      >
        Saltar al contenido
      </a>
      <AgeGate />
      <HeaderTienda />
      {/* El padding de abajo en el celular deja libre el lugar de la barra del pedido. */}
      <main id="contenido" tabIndex={-1} className="pb-24 outline-none md:pb-0">
        {children}
      </main>
      <FooterTienda sucursal={sucursal} />
      <BarraCarrito />
      <BotonWhatsapp />
      <CarritoSheet />
    </TiendaProvider>
  );
}
