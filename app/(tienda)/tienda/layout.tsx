import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist } from "next/font/google";
import Script from "next/script";
import type { ReactNode } from "react";
import { urlSitio } from "@/lib/sitio";
import "./tienda.css";

// Google Analytics (GA4) solo mide la tienda pública, nunca el sistema
// interno: el script vive acá, en el layout de /tienda, y en ningún otro.
// Sin NEXT_PUBLIC_GA_MEASUREMENT_ID no se carga nada (ej. en desarrollo local
// si no está seteada).
const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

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
// Las páginas con datos personales del cliente (checkout, seguimiento del
// pedido) llevan su propio `robots: noindex`.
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
};

// El color de la barra del navegador en el celular acompaña a la marca.
export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
  // Para que el celular con muesca respete los bordes seguros (env(safe-area-inset-*)).
  viewportFit: "cover",
};

export default function TiendaLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`tienda ${display.variable} ${ui.variable} min-h-dvh font-ui`}>
      {GA_ID && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script id="ga4-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA_ID}');
            `}
          </Script>
        </>
      )}
      {children}
    </div>
  );
}
