"use client";

import { useMemo, useState } from "react";
// Desde el módulo neutro, no desde productos-table.tsx (ver el comentario de
// productos/_lib/presentacion.ts).
import { presentacionLabel, type SkuPresentacion } from "@/app/(app)/productos/_lib/presentacion";
import { formatoFechaHora } from "@/app/(app)/compras/_lib/formato";
import { fechaVencimientoDesdeIso } from "@/app/(app)/compras/_lib/vencimiento";
import { EmptyState } from "@/app/(app)/_components/dashboard/ui";
import { MOTIVO_MERMA_LABEL, type MotivoMerma } from "../_lib/motivos";
import { ResumenMermas, mesDe, nombreDeMes, type MermaValorizada } from "./resumen-mermas";

export type MermaFila = {
  id: string;
  sucursal_id: string;
  cantidad: number;
  motivo: MotivoMerma;
  detalle: string | null;
  // Solo en las mermas por vencimiento: cuándo vencía lo que se tiró.
  fecha_vencimiento: string | null;
  fecha: string;
  sucursal: { nombre: string } | null;
  // Quién la registró (el mostrador comparte sesión, así que el usuario
  // logueado no alcanza). Null en las mermas cargadas antes de que existiera
  // el campo.
  empleado: { nombre: string } | null;
  usuario: { nombre: string } | null;
  sku:
    | (SkuPresentacion & {
        nombre: string;
        codigo_interno: string;
        producto: { nombre: string; marca: { nombre: string } | null } | null;
      })
    | null;
};

// Colores universales suaves (docs/identidad-visual.md): la rotura y el
// vencimiento son pérdida (naranja / amarillo), el consumo interno es
// información, no un problema.
const MOTIVO_CLASS: Record<MotivoMerma, string> = {
  rotura: "bg-orange-bg text-orange",
  vencido: "bg-warn-bg text-warn",
  consumo_interno: "bg-info-bg text-info",
  otro: "bg-bg-2 text-text-2",
};

export function MermasRecientes({
  mermas,
  sucursales,
  valores,
}: {
  mermas: MermaFila[];
  sucursales: { id: string; nombre: string }[];
  // id de merma -> valor a costo. SOLO lo manda la página cuando el usuario
  // es dueño (los costos no los ve Laprida): si viene, se muestra el resumen
  // a costo arriba de la lista; si no, la pantalla queda como siempre.
  valores?: Record<string, number>;
}) {
  const variasSucursales = sucursales.length > 1;
  // "" = todos los meses / todas las sucursales.
  const [mes, setMes] = useState("");
  const [sucursalId, setSucursalId] = useState("");

  // Solo los meses en que hubo mermas, del más nuevo al más viejo.
  const meses = useMemo(
    () => [...new Set(mermas.map((m) => mesDe(m.fecha)))].sort().reverse(),
    [mermas],
  );

  const filtradas = useMemo(
    () =>
      mermas.filter(
        (m) => (!mes || mesDe(m.fecha) === mes) && (!sucursalId || m.sucursal_id === sucursalId),
      ),
    [mermas, mes, sucursalId],
  );

  // Las mismas filtradas, con su valor, para el resumen del dueño.
  const valorizadas = useMemo<MermaValorizada[]>(
    () =>
      valores
        ? filtradas.map((m) => ({
            sucursalId: m.sucursal_id,
            motivo: m.motivo,
            unidades: m.cantidad,
            valor: valores[m.id] ?? 0,
            fecha: m.fecha,
          }))
        : [],
    [filtradas, valores],
  );

  const claseSelect =
    "min-w-0 rounded-[6px] border border-border bg-bg-2 px-[8px] py-[4px] text-[12.5px] text-text outline-none focus:border-moe";
  const hayFiltro = mes !== "" || sucursalId !== "";

  const filtros = mermas.length > 0 && (
    <div className="flex flex-wrap items-center gap-[6px]">
      <select
        value={mes}
        onChange={(e) => setMes(e.target.value)}
        aria-label="Mes"
        className={claseSelect}
      >
        <option value="">Todos los meses</option>
        {meses.map((m) => (
          <option key={m} value={m}>
            {nombreDeMes(m)}
          </option>
        ))}
      </select>
      {variasSucursales && (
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
      )}
    </div>
  );

  return (
    <div className="flex flex-col gap-[14px]">
      {/* Un solo juego de filtros para la lista y, si es dueño, el resumen. */}
      {filtros}

      {valores && valorizadas.length > 0 && (
        <ResumenMermas rows={valorizadas} sucursales={sucursales} />
      )}

      <div className="overflow-hidden rounded-card border border-border bg-bg">
        <div className="flex flex-wrap items-center justify-between gap-[8px] border-b border-border px-[14px] py-[11px]">
          <div className="flex items-baseline gap-[8px]">
            <h2 className="text-[13px] font-semibold text-text">Mermas</h2>
            {filtradas.length > 0 && (
              <span className="text-[12px] text-text-3">
                {filtradas.length} registro{filtradas.length === 1 ? "" : "s"} ·{" "}
                {filtradas.reduce((acc, m) => acc + m.cantidad, 0)} unidades
              </span>
            )}
          </div>
        </div>

        {filtradas.length === 0 ? (
          mermas.length === 0 ? (
            <EmptyState
              title="Todavía no registraste ninguna merma"
              sub="Cuando se rompa o se venza algo, anotalo acá y el stock se descuenta solo."
            />
          ) : (
            <EmptyState
              title="No hay mermas con ese filtro"
              sub={hayFiltro ? "Probá con otro mes u otra sucursal." : ""}
            />
          )
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-[13px]">
              <thead>
                <tr>
                  <th className="whitespace-nowrap border-b border-border bg-bg-2 px-[14px] py-[7px] text-left text-[11.5px] font-medium text-text-2">
                    Producto
                  </th>
                  <th className="whitespace-nowrap border-b border-border bg-bg-2 px-[14px] py-[7px] text-right text-[11.5px] font-medium text-text-2">
                    Cantidad
                  </th>
                  <th className="whitespace-nowrap border-b border-border bg-bg-2 px-[14px] py-[7px] text-left text-[11.5px] font-medium text-text-2">
                    Motivo
                  </th>
                  {variasSucursales && (
                    <th className="whitespace-nowrap border-b border-border bg-bg-2 px-[14px] py-[7px] text-left text-[11.5px] font-medium text-text-2">
                      Sucursal
                    </th>
                  )}
                  <th className="whitespace-nowrap border-b border-border bg-bg-2 px-[14px] py-[7px] text-left text-[11.5px] font-medium text-text-2">
                    Quién
                  </th>
                  <th className="whitespace-nowrap border-b border-border bg-bg-2 px-[14px] py-[7px] text-left text-[11.5px] font-medium text-text-2">
                    Cuándo
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtradas.map((m) => (
                  <tr key={m.id} className="border-b border-[#F1F1F3] last:border-b-0">
                    <td className="px-[14px] py-[9px] align-middle">
                      <p className="font-medium text-text">
                        {m.sku?.producto?.nombre ?? m.sku?.nombre ?? "Producto eliminado"}
                      </p>
                      <p className="text-[11.5px] text-text-3">
                        {m.sku
                          ? [m.sku.producto?.marca?.nombre, presentacionLabel(m.sku)]
                              .filter(Boolean)
                              .join(" — ")
                          : ""}
                      </p>
                    </td>
                    <td className="px-[14px] py-[9px] text-right align-middle font-medium tabular-nums text-text">
                      {m.cantidad}
                    </td>
                    <td className="px-[14px] py-[9px] align-middle">
                      <span
                        className={`inline-block whitespace-nowrap rounded-[4px] px-[8px] py-[2px] text-[11.5px] font-medium ${MOTIVO_CLASS[m.motivo]}`}
                      >
                        {MOTIVO_MERMA_LABEL[m.motivo]}
                      </span>
                      {m.fecha_vencimiento && (
                        <p className="mt-[3px] text-[11.5px] text-text-3">
                          vencía el {fechaVencimientoDesdeIso(m.fecha_vencimiento)}
                        </p>
                      )}
                      {m.detalle && (
                        <p className="mt-[3px] text-[11.5px] text-text-3">{m.detalle}</p>
                      )}
                    </td>
                    {variasSucursales && (
                      <td className="px-[14px] py-[9px] align-middle text-text-2">
                        {m.sucursal?.nombre ?? "—"}
                      </td>
                    )}
                    <td className="px-[14px] py-[9px] align-middle text-text">
                      {m.empleado?.nombre ?? "—"}
                      <span className="block text-[11.5px] text-text-3">
                        sesión de {m.usuario?.nombre ?? "—"}
                      </span>
                    </td>
                    <td className="px-[14px] py-[9px] align-middle text-text-2">
                      {formatoFechaHora.format(new Date(m.fecha))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
