// Contacto público de cada sucursal en la tienda online. Es información que
// ya está a la vista de cualquiera (el cartel del local), por eso puede vivir
// en el repo; a diferencia del teléfono del dueño (WHATSAPP_DUENO), que es
// personal y va en una variable de entorno.
//
// La clave es el slug de la sucursal (ver lib/tienda/slug.ts). Una sucursal
// sin número acá simplemente no muestra el botón de WhatsApp.

import { linkWhatsapp, telefonoWhatsapp } from "@/lib/whatsapp";

const WHATSAPP_POR_SUCURSAL: Record<string, string> = {
  olavarria: "2284276773",
  laprida: "2284718131",
};

// Instagram de cada sucursal: usuario sin la arroba. Todavía no está cargado en
// ningún lado del sistema (no se inventa): una sucursal sin usuario acá no
// muestra el link. Ejemplo: olavarria: "bebidasmoe".
const INSTAGRAM_POR_SUCURSAL: Record<string, string> = {};

export function instagramSucursal(slug: string): { usuario: string; link: string } | null {
  const usuario = INSTAGRAM_POR_SUCURSAL[slug];
  return usuario ? { usuario, link: `https://www.instagram.com/${usuario}/` } : null;
}

export type ContactoTienda = { telefono: string; link: string };

export function contactoSucursal(
  slug: string,
  mensaje = "Hola! Te escribo desde la tienda online de Bebidas Moe.",
): ContactoTienda | null {
  const crudo = WHATSAPP_POR_SUCURSAL[slug];
  const internacional = telefonoWhatsapp(crudo);
  if (!crudo || !internacional) return null;
  return {
    // Se muestra como se marca acá: "2284 27-6773".
    telefono: crudo.replace(/^(\d{4})(\d{2})(\d{4})$/, "$1 $2-$3"),
    link: linkWhatsapp(internacional, mensaje),
  };
}
