import type { MetadataRoute } from "next";
import { urlSitio } from "@/lib/sitio";

// Solo la tienda pública se ofrece a los buscadores: el sistema interno
// (productos, vender, caja, etc.) está detrás del login y no tiene nada que
// hacer en un índice. El checkout y el seguimiento del pedido, además de estar
// en Disallow, llevan `robots: noindex` en su metadata: Disallow solo corta el
// rastreo, no impide que una URL conocida aparezca en el índice.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/tienda", disallow: ["/", "/tienda/*/pedido/", "/tienda/*/checkout"] }],
    sitemap: new URL("/sitemap.xml", urlSitio()).toString(),
  };
}
