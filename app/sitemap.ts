import type { MetadataRoute } from "next";
import { urlSitio } from "@/lib/sitio";
import { cargarSucursalesTienda } from "@/lib/tienda/catalogo";

// Las sucursales casi no cambian: se recalcula una vez por hora.
export const revalidate = 3600;

// Solo lo público y estable de la tienda: la elección de sucursal, cada
// sucursal y las páginas legales. Los pedidos y el checkout no van.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = urlSitio();
  const url = (ruta: string) => new URL(ruta, base).toString();

  // Si la base no responde, el sitemap sale igual con lo fijo.
  const sucursales = await cargarSucursalesTienda().catch(() => []);

  return [
    { url: url("/tienda"), changeFrequency: "monthly", priority: 0.8 },
    ...sucursales.map((s) => ({
      url: url(`/tienda/${s.slug}`),
      changeFrequency: "daily" as const,
      priority: 1,
    })),
    { url: url("/tienda/terminos"), changeFrequency: "yearly", priority: 0.2 },
    { url: url("/tienda/privacidad"), changeFrequency: "yearly", priority: 0.2 },
    { url: url("/tienda/arrepentimiento"), changeFrequency: "yearly", priority: 0.2 },
  ];
}
