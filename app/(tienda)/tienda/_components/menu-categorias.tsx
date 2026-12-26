"use client";

import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { normalizarNombre } from "@/lib/tienda/texto";
import type { CategoriaTienda } from "@/lib/tienda/tipos";
import { useCombosTienda } from "./combos-datos";
import { IconoCategorias, IconoCerrar, IconoTilde } from "./iconos";
import { useTienda } from "./tienda-provider";

// "Todas las categorías": el listado completo de lo que hay en la sucursal, a dos
// toques desde cualquier lugar (abrir y elegir). En el celular y la tablet es una
// hoja que sube desde abajo (se alcanza con el pulgar); en la computadora, un
// panel desplegable justo debajo del botón. Los dos muestran lo mismo: las
// categorías reales de la base, con "Vinos" abierto en sus cuatro tipos para
// llegar a "Vinos tintos" sin un paso más.
//
// Es solo navegación: no filtra ni cambia nada por su cuenta, avisa qué se eligió
// y el catálogo (que es el dueño de la selección) actualiza todos los accesos.

const ESCRITORIO = "(min-width: 1024px)";

function suscribirPantalla(avisar: () => void) {
  const m = window.matchMedia(ESCRITORIO);
  m.addEventListener("change", avisar);
  return () => m.removeEventListener("change", avisar);
}
const esEscritorio = () => window.matchMedia(ESCRITORIO).matches;
const enServidor = () => false;

export type VarianteMenu = "tile" | "barra";

export function MenuCategorias({
  variante,
  categorias,
  categoria,
  subcategoria,
  onElegir,
  className = "",
}: {
  variante: VarianteMenu;
  // Las categorías tal como se navegan (con el grupo "Vinos" ya armado).
  categorias: CategoriaTienda[];
  categoria: string | null;
  subcategoria: string | null;
  onElegir: (categoria: string | null, subcategoria: string | null) => void;
  className?: string;
}) {
  const { catalogo } = useTienda();
  const { grupos: gruposDeCombos } = useCombosTienda();
  const escritorio = useSyncExternalStore(suscribirPantalla, esEscritorio, enServidor);
  const [abierto, setAbierto] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const hoja = useRef<HTMLDialogElement>(null);
  const idPanel = useId();

  // Cuántos productos hay en cada categoría (las raíces suman a sus hijas).
  const grupos = useMemo(() => {
    const propios = new Map<string, number>();
    for (const s of catalogo.skus) propios.set(s.categoriaId, (propios.get(s.categoriaId) ?? 0) + 1);
    // "Promociones y combos" no tiene productos propios: cuenta combos.
    for (const g of gruposDeCombos) propios.set(g.id, g.combos.length);
    return categorias
      .filter((c) => c.padreId == null)
      .map((r) => {
        const hijas = categorias.filter((c) => c.padreId === r.id).map((h) => ({ ...h, cantidad: propios.get(h.id) ?? 0 }));
        const cantidad = (propios.get(r.id) ?? 0) + hijas.reduce((acc, h) => acc + h.cantidad, 0);
        return { ...r, cantidad, hijas };
      })
      .filter((g) => g.cantidad > 0);
  }, [categorias, catalogo.skus, gruposDeCombos]);

  // La hoja es un <dialog> modal: el navegador atrapa el foco, cierra con Escape y
  // deja la página de atrás inerte.
  useEffect(() => {
    const d = hoja.current;
    if (!d) return;
    if (abierto && !escritorio && !d.open) d.showModal();
    if ((!abierto || escritorio) && d.open) d.close();
  }, [abierto, escritorio]);

  // El panel de la computadora se cierra con un clic afuera o con Escape.
  useEffect(() => {
    if (!abierto || !escritorio) return;
    const afuera = (e: PointerEvent) => {
      if (raiz.current && !raiz.current.contains(e.target as Node)) setAbierto(false);
    };
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAbierto(false);
        boton.current?.focus();
      }
    };
    document.addEventListener("pointerdown", afuera);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("pointerdown", afuera);
      document.removeEventListener("keydown", tecla);
    };
  }, [abierto, escritorio]);

  function elegir(cat: string | null, sub: string | null) {
    setAbierto(false);
    onElegir(cat, sub);
  }

  const lista = (denso: boolean) => (
    <ul className={denso ? "columns-3 gap-x-8" : ""}>
      <li className={denso ? "mb-1 break-inside-avoid" : ""}>
        <Fila denso={denso} activo={categoria == null} onClick={() => elegir(null, null)}>
          Todo el catálogo
        </Fila>
      </li>
      {grupos.map((g) => (
        <li key={g.id} className={denso ? "mb-1 break-inside-avoid" : ""}>
          <Fila
            denso={denso}
            fuerte={denso}
            activo={categoria === g.id && subcategoria == null}
            enRuta={categoria === g.id}
            cantidad={g.cantidad}
            onClick={() => elegir(g.id, null)}
          >
            {normalizarNombre(g.nombre)}
          </Fila>
          {g.hijas.length > 0 && (
            <ul className={denso ? "mb-1 ml-2 border-l border-border pl-2" : "ml-4 border-l border-border pl-1"}>
              {g.hijas.map((h) => (
                <li key={h.id}>
                  <Fila
                    denso={denso}
                    activo={subcategoria === h.id}
                    cantidad={h.cantidad}
                    onClick={() => elegir(g.id, h.id)}
                  >
                    {normalizarNombre(h.nombre)}
                  </Fila>
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );

  const abrirCerrar = () => setAbierto((a) => !a);

  return (
    <div ref={raiz} className={`relative ${className}`}>
      {variante === "tile" ? (
        <button
          ref={boton}
          type="button"
          onClick={abrirCerrar}
          aria-expanded={abierto}
          aria-controls={idPanel}
          aria-haspopup="dialog"
          className="press group flex w-full flex-col items-center gap-1.5 text-center xl:flex-row xl:gap-3 xl:rounded-xl xl:bg-text xl:p-2 xl:pr-4 xl:text-left xl:hover:bg-ink-2"
        >
          <span className="grid h-[68px] w-[68px] shrink-0 place-items-center rounded-xl bg-text text-white sm:h-[72px] sm:w-[72px] xl:h-12 xl:w-12 xl:bg-transparent">
            <IconoCategorias className="h-7 w-7" />
          </span>
          <span className="line-clamp-2 text-[12.5px] font-semibold leading-tight text-text sm:text-[13px] xl:text-[14px] xl:text-white">
            Todas las categorías
          </span>
        </button>
      ) : (
        <button
          ref={boton}
          type="button"
          onClick={abrirCerrar}
          aria-expanded={abierto}
          aria-controls={idPanel}
          aria-haspopup="dialog"
          aria-label="Todas las categorías"
          className="press inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-border-strong bg-bg px-4 text-[14.5px] font-semibold text-text hover:bg-bg-2"
        >
          <IconoCategorias className="h-[18px] w-[18px]" />
          <span className="sm:hidden">Categorías</span>
          <span className="hidden sm:inline">Todas las categorías</span>
        </button>
      )}

      {escritorio && abierto && (
        <div
          id={idPanel}
          role="dialog"
          aria-label="Todas las categorías"
          className="absolute left-0 top-full z-40 mt-2 w-[min(820px,calc(100vw-2rem))] rounded-2xl border border-border-strong bg-bg p-5"
        >
          {lista(true)}
        </div>
      )}

      {!escritorio && (
        <dialog
          ref={hoja}
          id={idPanel}
          onClose={() => setAbierto(false)}
          onClick={(e) => {
            // Un toque en el fondo oscuro (que cuenta como el propio <dialog>) la cierra.
            if (e.target === hoja.current) setAbierto(false);
          }}
          aria-labelledby={`${idPanel}-titulo`}
          className="hoja fixed inset-x-0 bottom-0 top-auto m-0 max-h-[88dvh] w-full max-w-none flex-col rounded-t-2xl open:flex md:mx-auto md:max-w-[560px]"
        >
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4">
            <h2 id={`${idPanel}-titulo`} className="font-display text-[20px] font-bold tracking-tight">
              Categorías
            </h2>
            <button
              type="button"
              onClick={() => setAbierto(false)}
              aria-label="Cerrar categorías"
              className="press grid h-11 w-11 place-items-center rounded-full text-text hover:bg-bg-2"
            >
              <IconoCerrar className="h-6 w-6" />
            </button>
          </div>
          <div className="min-h-48 flex-auto overflow-y-auto overscroll-contain px-2 pb-[max(1rem,env(safe-area-inset-bottom))] pt-1">
            {lista(false)}
          </div>
        </dialog>
      )}
    </div>
  );
}

// Una categoría de la lista. En la hoja es una fila cómoda para el pulgar (48px);
// en el panel de la computadora, una fila más densa.
function Fila({
  children,
  cantidad,
  activo,
  enRuta = false,
  denso,
  fuerte = false,
  onClick,
}: {
  children: React.ReactNode;
  cantidad?: number;
  activo: boolean;
  // La categoría está elegida aunque haya una subcategoría puntual (se marca más suave).
  enRuta?: boolean;
  denso: boolean;
  fuerte?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={activo ? "true" : undefined}
      className={`press flex w-full items-center justify-between gap-3 rounded-lg text-left hover:bg-bg-2 ${
        denso ? "min-h-9 px-2 text-[14px]" : "min-h-12 px-3 text-[15px]"
      } ${activo ? "bg-bg-2 font-semibold text-moe" : enRuta || fuerte ? "font-semibold text-text" : "font-medium text-text"}`}
    >
      <span className="min-w-0">{children}</span>
      <span className="flex shrink-0 items-center gap-2">
        {cantidad != null && <span className="text-[12.5px] font-normal tabular-nums text-text-2">{cantidad}</span>}
        {activo && <IconoTilde className="h-4 w-4" />}
      </span>
    </button>
  );
}
