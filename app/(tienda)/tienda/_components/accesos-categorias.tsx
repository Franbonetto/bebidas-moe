"use client";

import { useMemo } from "react";
import { buscarRaiz, ID_GRUPO_PROMOS, ID_GRUPO_VINOS, NOMBRE_GRUPO_PROMOS } from "@/lib/tienda/navegacion";
import type { ComboDef } from "@/lib/promociones";
import type { CategoriaTienda, SkuTienda } from "@/lib/tienda/tipos";
import { IconoBotella } from "./iconos";
import { MenuCategorias } from "./menu-categorias";
import { useTienda } from "./tienda-provider";

// Accesos rápidos, chicos, a lo que más se pide, con la foto real de un producto
// de esa categoría: el más vendido que se pueda pedir y cuya foto muestre un
// solo envase entero (sin carteles al costado). El primero es "Todas las
// categorías", que abre el listado completo. Cada acceso abre la categoría que
// ya existe en el catálogo: no hay filtros ni datos aparte. "Vinos" abre el
// grupo de los cuatro tipos; "Promociones y combos" abre la categoría de los combos.
const ACCESOS = [
  { etiqueta: "Cervezas", categoria: "Cerveza" },
  { etiqueta: "Vinos", categoria: "Vinos" },
  { etiqueta: "Fernet", categoria: "Fernet" },
  { etiqueta: "Gin", categoria: "Gin" },
  { etiqueta: "Gaseosas", categoria: "Gaseosas" },
] as const;

export function AccesosCategorias({
  categorias,
  categoria,
  subcategoria,
  onElegir,
}: {
  // Las categorías tal como se navegan (con el grupo "Vinos" ya armado).
  categorias: CategoriaTienda[];
  categoria: string | null;
  subcategoria: string | null;
  onElegir: (categoria: string | null, subcategoria: string | null) => void;
}) {
  const { catalogo, skuPorId } = useTienda();

  const tiles = useMemo(() => {
    const posicion = new Map(catalogo.rankingVentas.map((id, i) => [id, i]));
    const porId = new Map(categorias.map((x) => [x.id, x]));
    const raizPorCategoria = new Map(
      categorias.map((c) => {
        let actual = c;
        while (actual.padreId && porId.has(actual.padreId)) actual = porId.get(actual.padreId)!;
        return [c.id, actual.id] as const;
      }),
    );

    const foto = (raizId: string): string | null => {
      const candidatos = catalogo.skus.filter(
        (s: SkuTienda) =>
          s.fotoLimpia && s.disponible && s.formato === "unidad" && raizPorCategoria.get(s.categoriaId) === raizId,
      );
      candidatos.sort(
        (a, b) =>
          (posicion.get(a.id) ?? Infinity) - (posicion.get(b.id) ?? Infinity) ||
          `${a.marca ?? ""} ${a.nombre}`.localeCompare(`${b.marca ?? ""} ${b.nombre}`, "es"),
      );
      return candidatos[0]?.imagenUrl ?? null;
    };

    const lista: { id: string; etiqueta: string; foto: string | null }[] = [];
    for (const a of ACCESOS) {
      const raiz = a.categoria === "Vinos" ? categorias.find((c) => c.id === ID_GRUPO_VINOS) : buscarRaiz(categorias, a.categoria);
      if (!raiz) continue;
      lista.push({ id: raiz.id, etiqueta: a.etiqueta, foto: foto(raiz.id) });
    }
    return lista;
  }, [catalogo.skus, catalogo.rankingVentas, categorias]);

  // Fotos del primer combo que se puede pedir: para el acceso a Promociones.
  const fotosPromo = fotosDelPrimerCombo(catalogo.combos, skuPorId);
  // Es la misma categoría "Promociones y combos" del listado completo (existe si hay combos para pedir).
  const hayPromos = fotosPromo.length > 0 && categorias.some((c) => c.id === ID_GRUPO_PROMOS);
  const promosActivo = categoria === ID_GRUPO_PROMOS;

  if (tiles.length === 0 && !hayPromos) return null;

  // Hasta xl: el cuadrito con la foto y el nombre abajo. Desde xl (hay lugar para
  // los siete en una fila): una tarjeta baja con la foto a la izquierda y el
  // nombre al lado.
  const base =
    "press group flex w-full flex-col items-center gap-1.5 text-center xl:flex-row xl:gap-3 xl:rounded-xl xl:border xl:bg-bg xl:p-2 xl:pr-4 xl:text-left xl:hover:border-border-strong";
  const caja =
    "grid h-[68px] w-[68px] shrink-0 place-items-center overflow-hidden rounded-xl border bg-bg-2 p-1.5 sm:h-[72px] sm:w-[72px] xl:h-12 xl:w-12 xl:border-0 xl:p-1";
  const etiqueta = "line-clamp-2 text-[12.5px] font-medium leading-tight sm:text-[13px] xl:text-[14px] xl:font-semibold";
  const item = "w-[78px] shrink-0 sm:w-[84px] xl:w-auto xl:min-w-fit xl:flex-1";

  return (
    <nav aria-label="Categorías principales" className="pt-3 md:pt-4">
      <ul className="riel riel-visible -mx-3 flex gap-2.5 overflow-x-auto px-3 pb-1 sm:mx-0 sm:gap-4 sm:px-0 xl:gap-3 xl:overflow-visible xl:pb-0">
        <li className={item}>
          <MenuCategorias
            variante="tile"
            categorias={categorias}
            categoria={categoria}
            subcategoria={subcategoria}
            onElegir={onElegir}
          />
        </li>
        {tiles.map((t) => {
          const activo = categoria === t.id;
          return (
            <li key={t.id} className={item}>
              <button
                type="button"
                onClick={() => onElegir(activo && subcategoria == null ? null : t.id, null)}
                aria-pressed={activo}
                className={`${base} ${activo ? "xl:border-text" : "xl:border-border"}`}
              >
                <span className={`${caja} ${activo ? "border-text" : "border-border"}`}>
                  {t.foto ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={t.foto}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-contain mix-blend-multiply"
                    />
                  ) : (
                    <IconoBotella className="h-6 w-6 text-ink-2" />
                  )}
                </span>
                <span className={`${etiqueta} ${activo ? "text-text" : "text-text"}`}>{t.etiqueta}</span>
              </button>
            </li>
          );
        })}
        {hayPromos && (
          <li className={item}>
            <button
              type="button"
              onClick={() => onElegir(promosActivo && subcategoria == null ? null : ID_GRUPO_PROMOS, null)}
              aria-pressed={promosActivo}
              className={`${base} ${promosActivo ? "xl:border-text" : "xl:border-border"}`}
            >
              <span className={`${caja} ${promosActivo ? "border-text" : "border-border"}`}>
                <span className="flex w-full items-center justify-center">
                  {fotosPromo.map((f, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={f}
                      src={f}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className={`aspect-square object-contain mix-blend-multiply ${
                        fotosPromo.length > 1 ? "w-[64%]" : "h-full w-full"
                      } ${i > 0 ? "-ml-[26%]" : ""}`}
                    />
                  ))}
                </span>
              </span>
              <span className={`${etiqueta} text-moe`}>{NOMBRE_GRUPO_PROMOS}</span>
            </button>
          </li>
        )}
      </ul>
    </nav>
  );
}

function fotosDelPrimerCombo(combos: ComboDef[], skuPorId: Map<string, SkuTienda>): string[] {
  const combo = combos.find(
    (c) =>
      c.items.length > 0 &&
      c.items.every((i) => skuPorId.get(i.skuId)?.disponible) &&
      c.items.some((i) => skuPorId.get(i.skuId)?.imagenUrl),
  );
  if (!combo) return [];
  const fotos = combo.items.map((i) => skuPorId.get(i.skuId)?.imagenUrl).filter((f): f is string => !!f);
  return [...new Set(fotos)].slice(0, 2);
}
