// URL pública del sitio, para lo que necesita links absolutos: sitemap,
// robots y la vista previa que se arma al compartir un link (Open Graph).
//
// Se toma de NEXT_PUBLIC_SITE_URL (ej. https://www.bebidasmoe.com.ar, sin barra
// al final). Si no está, Vercel da la URL de producción en
// VERCEL_PROJECT_PRODUCTION_URL; y en local, localhost.
export function urlSitio(): URL {
  const explicita = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicita) return new URL(explicita);
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return new URL(`https://${vercel}`);
  return new URL("http://localhost:3000");
}
