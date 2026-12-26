"use client";

import { useMemo } from "react";
import type { ComboDef } from "@/lib/promociones";
import { claveGrupoCombo, GRUPOS_PROMOS, idSubgrupoPromo, type ClaveGrupoPromo } from "@/lib/tienda/navegacion";
import { useTienda } from "./tienda-provider";

export type FotoCombo = { src: string; ml: number | null };

export const MAX_FOTOS = 4;

export type ComboTienda = ComboDef & {
  total: number;
  fotos: FotoCombo[];
  // Lo que se ahorra contra los mismos productos sueltos en efectivo (0 si es poco o nada).
  ahorro: number;
  grupo: ClaveGrupoPromo;
};

export type GrupoCombos = {
  clave: ClaveGrupoPromo;
  id: string;
  nombre: string;
  combos: ComboTienda[];
};

// Los combos que se pueden pedir hoy en esta sucursal, ya con su total, sus fotos y su
// ahorro, en el orden de la categoría "Promociones y combos": primero los de Felices
// Fiestas, después fernet, después vodka y al final el resto; dentro de cada grupo, los
// que más ahorran primero (Felices Fiestas, en su numeración). Lo usan el riel de la portada, el listado de "Todas las
// categorías" y la categoría misma, así que se ven siempre en el mismo orden.
export function useCombosTienda(): { combos: ComboTienda[]; grupos: GrupoCombos[] } {
  const { catalogo, skuPorId } = useTienda();

  return useMemo(() => {
    const nombreCategoria = new Map(catalogo.categorias.map((c) => [c.id, c.nombre]));
    const ordenGrupo = new Map(GRUPOS_PROMOS.map((g, i) => [g.clave, i]));

    const combos = catalogo.combos
      // Solo los combos con todos sus productos disponibles en esta sucursal.
      .filter((c) => c.items.length > 0 && c.items.every((i) => skuPorId.get(i.skuId)?.disponible))
      .map((c, indice) => {
        const total = c.items.reduce((acc, i) => acc + i.precioPromocional, 0);
        // El combo vale pagando en efectivo, así que el ahorro real se mide contra lo que
        // saldrían los mismos productos sueltos EN EFECTIVO (no contra el precio de lista).
        const lista = c.items.reduce(
          (acc, i) => acc + (skuPorId.get(i.skuId)?.precioEfectivo ?? 0) * i.cantidadRequerida,
          0,
        );
        const ahorro = Math.max(0, lista - total);
        // Una foto por unidad que trae el combo (2 × Tonel = dos Tonel), hasta 4.
        const fotos = c.items
          .flatMap((i) => {
            const s = skuPorId.get(i.skuId);
            if (!s?.imagenUrl) return [];
            return Array.from({ length: i.cantidadRequerida }, () => ({ src: s.imagenUrl!, ml: s.volumenMl }));
          })
          .slice(0, MAX_FOTOS);
        const categoriasDeItems = c.items
          .map((i) => nombreCategoria.get(skuPorId.get(i.skuId)?.categoriaId ?? ""))
          .filter((n): n is string => !!n);
        const combo: ComboTienda = {
          ...c,
          total,
          fotos,
          // Un ahorro de unos pesos no es un argumento: solo se muestra si pesa (2% o más).
          ahorro: lista > 0 && ahorro / lista >= 0.02 ? ahorro : 0,
          grupo: claveGrupoCombo(c.nombre, categoriasDeItems),
        };
        return { combo, indice };
      })
      .sort(
        (a, b) =>
          (ordenGrupo.get(a.combo.grupo) ?? 0) - (ordenGrupo.get(b.combo.grupo) ?? 0) ||
          // Felices Fiestas va en su numeración (1, 2, 3, 4); los demás, los que más ahorran primero.
          (a.combo.grupo === "felices-fiestas"
            ? a.combo.nombre.localeCompare(b.combo.nombre, "es", { numeric: true })
            : b.combo.ahorro - a.combo.ahorro) ||
          a.indice - b.indice,
      )
      .map(({ combo }) => combo);

    const grupos = GRUPOS_PROMOS.map((g) => ({
      clave: g.clave,
      id: idSubgrupoPromo(g.clave),
      nombre: g.nombre,
      combos: combos.filter((c) => c.grupo === g.clave),
    })).filter((g) => g.combos.length > 0);

    return { combos, grupos };
  }, [catalogo.combos, catalogo.categorias, skuPorId]);
}
