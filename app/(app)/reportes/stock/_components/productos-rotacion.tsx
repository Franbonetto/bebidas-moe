"use client";

import { useMemo, useState } from "react";
import { presentacionLabel, type SkuPresentacion } from "@/app/(app)/productos/_lib/presentacion";
import { formatoMoneda } from "@/app/(app)/compras/_lib/formato";
import { Card, EmptyState } from "../../../_components/dashboard/ui";
import { Tabla, Td, Th, Tr } from "../../_components/tabla";

export type RotacionRow = {
  skuId: string;
  nombre: string;
  marcaNombre: string | null;
  // null cuando el SKU vendido ya no existe en el catálogo activo (se
  // vendió y después se desactivó/borró).
  presentacion: SkuPresentacion | null;
  categoriaNombre: string | null;
  unidades: number;
  importe: number;
  // Lo mismo, abierto por sucursal (clave = sucursal_id). Sirve para filtrar
  // por sucursal en el cliente sin volver al servidor.
  porSucursal: Record<string, { unidades: number; importe: number }>;
};

export type SucursalOpcion = { id: string; nombre: string };

// Pedido del usuario 2026-11-06: filtro de categoría (con "todas las
// categorías") y topes de 30 en vez de 15, tanto para más como para menos
// vendidos. `rows` llega del servidor ya ordenada (desc para "mas", asc
// para "menos") y completa -- el filtro por categoría y el tope de 30 se
// aplican acá para que cambiar de categoría no pida nada al servidor.
const LIMITE = 30;

export function ProductosRotacion({
  rows,
  orden,
  sucursales,
}: {
  rows: RotacionRow[];
  orden: "mas" | "menos";
  sucursales: SucursalOpcion[];
}) {
  const [categoria, setCategoria] = useState("");
  // "" = todas las sucursales juntas.
  const [sucursalId, setSucursalId] = useState("");

  const categorias = useMemo(() => {
    const nombres = new Set<string>();
    for (const r of rows) {
      if (r.categoriaNombre) nombres.add(r.categoriaNombre);
    }
    return [...nombres].sort((a, b) => a.localeCompare(b, "es"));
  }, [rows]);

  // Con una sucursal elegida, se toman las unidades/importe de esa sucursal
  // y se reordena. Para "mas" se descartan los que no vendieron nada ahí
  // (la lista es "lo que se vendió"); para "menos" se conservan con 0.
  const filtradas = useMemo(() => {
    const porCategoria = categoria ? rows.filter((r) => r.categoriaNombre === categoria) : rows;
    if (!sucursalId) return porCategoria;
    const recalculadas = porCategoria.map((r) => {
      const d = r.porSucursal[sucursalId] ?? { unidades: 0, importe: 0 };
      return { ...r, unidades: d.unidades, importe: d.importe };
    });
    const base = orden === "mas" ? recalculadas.filter((r) => r.unidades > 0) : recalculadas;
    return base.sort((a, b) =>
      orden === "mas"
        ? b.unidades - a.unidades || a.nombre.localeCompare(b.nombre, "es")
        : a.unidades - b.unidades || a.nombre.localeCompare(b.nombre, "es"),
    );
  }, [rows, categoria, sucursalId, orden]);

  const mostrar = filtradas.slice(0, LIMITE);

  const claseSelect =
    "min-w-0 rounded-[6px] border border-border bg-bg-2 px-[8px] py-[4px] text-[12.5px] text-text outline-none focus:border-moe";

  const selector = (
    <div className="flex flex-wrap items-center gap-[6px]">
      <select
        value={sucursalId}
        onChange={(e) => setSucursalId(e.target.value)}
        aria-label="Sucursal"
        className={claseSelect}
      >
        <option value="">Todas las sucursales</option>
        {sucursales.map((s) => (
          <option key={s.id} value={s.id}>
            {s.nombre}
          </option>
        ))}
      </select>
      <select
        value={categoria}
        onChange={(e) => setCategoria(e.target.value)}
        aria-label="Categoría"
        className={claseSelect}
      >
        <option value="">Todas las categorías</option>
        {categorias.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
    </div>
  );

  const sucursalNombre = sucursales.find((s) => s.id === sucursalId)?.nombre;

  return (
    <Card
      title={orden === "mas" ? `Top ${mostrar.length} por unidades` : `Top ${mostrar.length} menos vendidos`}
      action={selector}
    >
      {mostrar.length === 0 ? (
        <EmptyState
          title={orden === "mas" ? "Sin ventas en el período" : "No hay productos para mostrar"}
          sub={
            orden === "mas"
              ? sucursalNombre
                ? `Todavía no hay ventas confirmadas en ${sucursalNombre} en este rango.`
                : "Todavía no hay ventas confirmadas en este rango."
              : "No hay productos activos en esta categoría."
          }
        />
      ) : (
        <Tabla>
          <thead>
            <tr>
              <Th align="right">#</Th>
              <Th>Producto</Th>
              <Th>Presentación</Th>
              <Th align="right">Unidades</Th>
              <Th align="right">Importe</Th>
            </tr>
          </thead>
          <tbody>
            {mostrar.map((r, i) => (
              <Tr key={r.skuId}>
                <Td align="right" numero mute>
                  {i + 1}
                </Td>
                <Td>
                  <span className="font-medium text-text">{r.nombre}</span>
                  {r.marcaNombre && <span className="text-text-3"> · {r.marcaNombre}</span>}
                </Td>
                <Td mute>{r.presentacion ? presentacionLabel(r.presentacion) : "—"}</Td>
                <Td align="right" numero>
                  {r.unidades}
                </Td>
                <Td align="right" numero>
                  {formatoMoneda.format(r.importe)}
                </Td>
              </Tr>
            ))}
          </tbody>
        </Tabla>
      )}
    </Card>
  );
}
