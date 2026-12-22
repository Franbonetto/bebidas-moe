"use client";

import { useMemo } from "react";
import { buscarRaiz, ID_GRUPO_VINOS } from "@/lib/tienda/navegacion";
import type { ComboDef } from "@/lib/promociones";
import type { CategoriaTienda, SkuTienda } from "@/lib/tienda/tipos";
import { useTienda } from "./tienda-provider";

// Accesos rápidos a las categorías que más se piden, con la foto real de un
// producto de esa categoría (el más vendido que tenga foto y stock; si todavía
// no hay ranking, el primero por orden alfabético). Cada acceso abre la
// categoría que ya existe en el catálogo: no hay filtros ni datos aparte.
// "Vinos" abre el grupo de los cuatro tipos; "Promociones" baja a los combos.
const ACCESOS = [
  { etiqueta: "Cervezas", categoria: "Cerveza" },
  { etiqueta: "Vinos", categoria: "Vinos" },
  { etiqueta: "Fernet", categoria: "Fernet" },
  { etiqueta: "Gin", categoria: "Gin" },
  { etiqueta: "Gaseosas", categoria: "Gaseosas" },
] as const;

export function AccesosCategorias({
  categorias,
  activa,
  onElegir,
}: {
  // Las categorías tal como se navegan (con el grupo "Vinos" ya armado).
  categorias: CategoriaTienda[];
  activa: string | null;
  onElegir: (id: string) => void;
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
          s.imagenUrl && s.disponible && s.formato === "unidad" && raizPorCategoria.get(s.categoriaId) === raizId,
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
  const hayPromos = fotosPromo.length > 0;

  if (tiles.length === 0 && !hayPromos) return null;

  const base =
    "press group flex w-[104px] shrink-0 flex-col items-stretch gap-2 text-center sm:w-auto sm:shrink";
  const cuadro =
    "grid aspect-[5/4] place-items-center overflow-hidden rounded-xl border bg-bg-2 transition-colors group-hover:border-border-strong";

  return (
    <nav aria-label="Categorías principales" className="pt-5 md:pt-7">
      <ul className="riel riel-visible -mx-3 flex gap-3 overflow-x-auto px-3 pb-1 sm:mx-0 sm:grid sm:grid-cols-6 sm:overflow-visible sm:p-0">
        {tiles.map((t) => (
          <li key={t.id} className="contents">
            <button type="button" onClick={() => onElegir(t.id)} aria-pressed={activa === t.id} className={base}>
              <span className={`${cuadro} ${activa === t.id ? "border-text" : "border-border"}`}>
                {t.foto && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={t.foto}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-[92%] w-auto object-contain mix-blend-multiply"
                  />
                )}
              </span>
              <span className="text-[14px] font-semibold leading-tight text-text">{t.etiqueta}</span>
            </button>
          </li>
        ))}
        {hayPromos && (
          <li className="contents">
            <a href="#promos" className={base}>
              <span className={`${cuadro} border-border`}>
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
                        fotosPromo.length > 1 ? "w-[58%]" : "h-[92%] w-auto"
                      } ${i > 0 ? "-ml-[16%]" : ""}`}
                    />
                  ))}
                </span>
              </span>
              <span className="text-[14px] font-semibold leading-tight text-moe">Promociones</span>
            </a>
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
