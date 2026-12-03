import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

// Marco común de las páginas legales de la tienda (términos, privacidad,
// arrepentimiento): texto largo, ancho de lectura cómodo y sin el catálogo ni
// el carrito de la sucursal, porque se llega desde el pie de cualquier página.
export function PaginaLegal({
  titulo,
  actualizado,
  children,
}: {
  titulo: string;
  actualizado?: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-dvh">
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-[760px] items-center justify-between px-4">
          <Link href="/tienda" className="press flex items-center gap-2.5" aria-label="Bebidas Moe, ir al inicio">
            <Image src="/logo-moe.png" alt="" width={36} height={36} className="h-9 w-9" />
            <span className="font-display text-[19px] font-bold tracking-tight">Bebidas Moe</span>
          </Link>
          <Link href="/tienda" className="text-[14.5px] font-medium underline underline-offset-2">
            Volver a la tienda
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[760px] px-4 pb-20 pt-8 md:pt-12">
        <h1 className="font-display text-[32px] font-extrabold leading-[1.05] tracking-[-0.025em] text-balance md:text-[42px]">
          {titulo}
        </h1>
        {actualizado && <p className="mt-2 text-[14px] text-text-2">Última actualización: {actualizado}</p>}
        <div className="mt-8 space-y-8 text-[15.5px] leading-relaxed">{children}</div>

        <nav aria-label="Otras páginas legales" className="mt-14 flex flex-wrap gap-x-6 gap-y-2 border-t border-border pt-6 text-[14.5px]">
          <Link href="/tienda/terminos" className="underline underline-offset-2">
            Términos y condiciones
          </Link>
          <Link href="/tienda/privacidad" className="underline underline-offset-2">
            Privacidad
          </Link>
          <Link href="/tienda/arrepentimiento" className="underline underline-offset-2">
            Botón de arrepentimiento
          </Link>
        </nav>
      </main>
    </div>
  );
}

export function Seccion({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="font-display text-[22px] font-bold tracking-tight">{titulo}</h2>
      <div className="mt-2 space-y-3 text-text-2 [&_strong]:font-semibold [&_strong]:text-text">{children}</div>
    </section>
  );
}
