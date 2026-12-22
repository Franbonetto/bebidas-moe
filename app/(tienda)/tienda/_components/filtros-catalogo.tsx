"use client";

import { useEffect, useMemo, useRef } from "react";
import { formatoMoneda } from "@/app/(app)/vender/_lib/formato";
import { precioVisible } from "@/lib/tienda/navegacion";
import { formatoVolumen, normalizarNombre } from "@/lib/tienda/texto";
import type { SkuTienda } from "@/lib/tienda/tipos";
import { IconoCerrar } from "./iconos";

// Filtros del catálogo: marca, precio, volumen y formato (unidad o pack). Solo
// usan datos reales de los productos que se están mirando: si ningún producto
// tiene un volumen, esa opción no aparece. No hay filtro de "variedad" porque
// el catálogo no tiene ese dato cargado.
export type Filtros = {
  marca: string | null;
  precioMin: number | null;
  precioMax: number | null;
  volumenMl: number | null;
  formato: "unidad" | "pack" | null;
};

export const SIN_FILTROS: Filtros = { marca: null, precioMin: null, precioMax: null, volumenMl: null, formato: null };

export function contarFiltros(f: Filtros): number {
  return (
    Number(f.marca != null) +
    Number(f.precioMin != null || f.precioMax != null) +
    Number(f.volumenMl != null) +
    Number(f.formato != null)
  );
}

export function aplicarFiltros(skus: SkuTienda[], f: Filtros): SkuTienda[] {
  if (contarFiltros(f) === 0) return skus;
  return skus.filter((s) => {
    const precio = precioVisible(s);
    return (
      (f.marca == null || s.marca === f.marca) &&
      (f.precioMin == null || precio >= f.precioMin) &&
      (f.precioMax == null || precio <= f.precioMax) &&
      (f.volumenMl == null || s.volumenMl === f.volumenMl) &&
      (f.formato == null || s.formato === f.formato)
    );
  });
}

export function FiltrosHoja({
  abierto,
  onCerrar,
  opciones,
  filtros,
  onCambiar,
  cantidadResultados,
}: {
  abierto: boolean;
  onCerrar: () => void;
  // Los productos de la categoría o búsqueda actual, SIN filtrar: de ahí salen las opciones.
  opciones: SkuTienda[];
  filtros: Filtros;
  onCambiar: (f: Filtros) => void;
  cantidadResultados: number;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (abierto && !d.open) d.showModal();
    if (!abierto && d.open) d.close();
  }, [abierto]);

  const marcas = useMemo(
    () => [...new Set(opciones.map((s) => s.marca).filter((m): m is string => !!m))].sort((a, b) => a.localeCompare(b, "es")),
    [opciones],
  );
  const volumenes = useMemo(
    () => [...new Set(opciones.map((s) => s.volumenMl).filter((v): v is number => v != null))].sort((a, b) => a - b),
    [opciones],
  );
  const hayUnidad = opciones.some((s) => s.formato === "unidad");
  const hayPack = opciones.some((s) => s.formato === "pack");
  const precios = useMemo(() => opciones.map(precioVisible), [opciones]);
  const minimo = precios.length ? Math.min(...precios) : 0;
  const maximo = precios.length ? Math.max(...precios) : 0;

  const poner = (parcial: Partial<Filtros>) => onCambiar({ ...filtros, ...parcial });
  const numero = (v: string) => {
    const n = Number(v.replace(/\D/g, ""));
    return v.trim() === "" || !Number.isFinite(n) ? null : n;
  };

  return (
    <dialog
      ref={ref}
      onClose={onCerrar}
      onClick={(e) => {
        if (e.target === ref.current) onCerrar();
      }}
      aria-labelledby="filtros-titulo"
      className="hoja hoja-lateral fixed inset-x-0 bottom-0 top-auto m-0 max-h-[88dvh] w-full max-w-none flex-col rounded-t-2xl open:flex md:inset-y-0 md:left-auto md:right-0 md:h-dvh md:max-h-none md:w-[400px] md:rounded-none"
    >
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-4">
        <h2 id="filtros-titulo" className="font-display text-[22px] font-bold tracking-tight">
          Filtros
        </h2>
        <button
          type="button"
          onClick={onCerrar}
          aria-label="Cerrar filtros"
          className="press grid h-11 w-11 place-items-center rounded-full text-text hover:bg-bg-2"
        >
          <IconoCerrar className="h-6 w-6" />
        </button>
      </div>

      <div className="min-h-48 flex-auto space-y-6 overflow-y-auto px-4 py-5">
        {marcas.length > 1 && (
          <div>
            <label htmlFor="filtro-marca" className="text-[14px] font-semibold">
              Marca
            </label>
            <select
              id="filtro-marca"
              value={filtros.marca ?? ""}
              onChange={(e) => poner({ marca: e.target.value || null })}
              className="mt-2 h-12 w-full rounded-xl border border-borde-campo bg-bg px-3 text-[16px] text-text"
            >
              <option value="">Todas las marcas</option>
              {marcas.map((m) => (
                <option key={m} value={m}>
                  {normalizarNombre(m)}
                </option>
              ))}
            </select>
          </div>
        )}

        {maximo > minimo && (
          <fieldset>
            <legend className="text-[14px] font-semibold">Precio</legend>
            <div className="mt-2 grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="filtro-desde" className="text-[13px] text-text-2">
                  Desde
                </label>
                <input
                  id="filtro-desde"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder={formatoMoneda.format(minimo)}
                  value={filtros.precioMin ?? ""}
                  onChange={(e) => poner({ precioMin: numero(e.target.value) })}
                  className="mt-1 h-12 w-full rounded-xl border border-borde-campo bg-bg px-3 text-[16px] tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="filtro-hasta" className="text-[13px] text-text-2">
                  Hasta
                </label>
                <input
                  id="filtro-hasta"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder={formatoMoneda.format(maximo)}
                  value={filtros.precioMax ?? ""}
                  onChange={(e) => poner({ precioMax: numero(e.target.value) })}
                  className="mt-1 h-12 w-full rounded-xl border border-borde-campo bg-bg px-3 text-[16px] tabular-nums"
                />
              </div>
            </div>
          </fieldset>
        )}

        {volumenes.length > 1 && (
          <fieldset>
            <legend className="text-[14px] font-semibold">Volumen</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {volumenes.map((v) => (
                <Opcion key={v} activa={filtros.volumenMl === v} onClick={() => poner({ volumenMl: filtros.volumenMl === v ? null : v })}>
                  {formatoVolumen(v)}
                </Opcion>
              ))}
            </div>
          </fieldset>
        )}

        {hayUnidad && hayPack && (
          <fieldset>
            <legend className="text-[14px] font-semibold">Formato</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              <Opcion activa={filtros.formato === "unidad"} onClick={() => poner({ formato: filtros.formato === "unidad" ? null : "unidad" })}>
                Unidad
              </Opcion>
              <Opcion activa={filtros.formato === "pack"} onClick={() => poner({ formato: filtros.formato === "pack" ? null : "pack" })}>
                Pack, cajón o estuche
              </Opcion>
            </div>
          </fieldset>
        )}
      </div>

      <div className="flex shrink-0 gap-3 border-t border-border bg-bg p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          onClick={() => onCambiar(SIN_FILTROS)}
          disabled={contarFiltros(filtros) === 0}
          className="press h-12 rounded-xl border border-border-strong px-5 text-[15px] font-medium text-text hover:bg-bg-2 disabled:opacity-40"
        >
          Limpiar
        </button>
        <button
          type="button"
          onClick={onCerrar}
          className="press h-12 flex-1 rounded-xl bg-moe px-5 text-[15px] font-semibold text-white hover:bg-moe-deep"
        >
          {cantidadResultados === 0
            ? "Sin productos con estos filtros"
            : `Ver ${cantidadResultados} ${cantidadResultados === 1 ? "producto" : "productos"}`}
        </button>
      </div>
    </dialog>
  );
}

function Opcion({ activa, onClick, children }: { activa: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activa}
      className={`press inline-flex h-11 items-center rounded-full px-4 text-[14.5px] font-medium ${
        activa ? "bg-text text-white" : "bg-bg-2 text-text hover:bg-border"
      }`}
    >
      {children}
    </button>
  );
}
