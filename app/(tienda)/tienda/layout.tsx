import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist } from "next/font/google";
import type { ReactNode } from "react";
import { urlSitio } from "@/lib/sitio";
import "./tienda.css";

// Dos familias con carácter propio, distintas del sistema interno (que usa
// Inter): Bricolage Grotesque para títulos y marcas (display con eje óptico,
// se ve firme a tamaños grandes y no se pierde en los chicos) y Geist para
// toda la interfaz y los precios (números tabulares limpios).
const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
  axes: ["opsz"],
});
const ui = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

// Tienda online pública de Bebidas Moe. Vive en /tienda dentro del mismo
// proyecto que el sistema interno pero no comparte nada de su pantalla: ni
// sidebar, ni login (proxy.ts la deja pasar sin sesión).
//
// Mientras la tienda no esté lanzada, que ningún buscador la indexe. Al
// lanzarla se saca el `robots`.
export const metadata: Metadata = {
  metadataBase: urlSitio(),
  title: { default: "Bebidas Moe", template: "%s · Bebidas Moe" },
  description: "Bebidas en Olavarría y Laprida. Pedí online y te lo llevamos en el momento.",
  openGraph: {
    type: "website",
    locale: "es_AR",
    siteName: "Bebidas Moe",
    title: "Bebidas Moe",
    description: "Bebidas en Olavarría y Laprida. Pedí online y te lo llevamos en el momento.",
  },
  robots: { index: false, follow: false },
};

// El color de la barra del navegador en el celular acompaña a la marca.
export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function TiendaLayout({ children }: { children: ReactNode }) {
  return <div className={`tienda ${display.variable} ${ui.variable} min-h-dvh font-ui`}>{children}</div>;
}
