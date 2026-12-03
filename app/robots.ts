import type { MetadataRoute } from "next";
import { urlSitio } from "@/lib/sitio";

// Solo la tienda pública se ofrece a los buscadores: el sistema interno
// (productos, vender, caja, etc.) está detrás del login y no tiene nada que
// hacer en un índice. Mientras la tienda tenga `robots: noindex` en su layout,
// el meta manda y tampoco se indexa; este archivo queda listo para el
// lanzamiento.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/tienda", disallow: ["/", "/tienda/*/pedido/", "/tienda/*/checkout"] }],
    sitemap: new URL("/sitemap.xml", urlSitio()).toString(),
  };
}
