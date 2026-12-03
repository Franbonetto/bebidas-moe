import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

// Refresca la sesión de Supabase en cada request y protege las rutas
// autenticadas. La validación de que el usuario exista y esté activo en
// `usuarios` (más allá de tener sesión de Auth) se hace en
// app/(app)/layout.tsx, que sí puede consultar la tabla con RLS.
export async function proxy(request: NextRequest) {
  // La tienda online (app/(tienda)) es pública: la ve cualquiera, sin
  // sesión. No pasa por el control de login ni por el refresco de la
  // sesión de Supabase, que solo tienen sentido para el sistema interno.
  const { pathname } = request.nextUrl;
  // robots.txt y sitemap.xml también: los buscadores los piden sin sesión.
  if (
    pathname === "/tienda" ||
    pathname.startsWith("/tienda/") ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml"
  ) {
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isLoginPage = request.nextUrl.pathname.startsWith("/login");

  if (!user && !isLoginPage) {
    const url = request.nextUrl.clone();
    // La raíz del dominio es la puerta de entrada del público: sin sesión va a
    // la tienda. El personal entra al sistema por /login (o ya con sesión
    // abierta, que sigue viendo su panel en "/").
    url.pathname = pathname === "/" ? "/tienda" : "/login";
    return NextResponse.redirect(url);
  }

  if (user && isLoginPage) {
    const url = request.nextUrl.clone();
    url.pathname = "/productos";
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
