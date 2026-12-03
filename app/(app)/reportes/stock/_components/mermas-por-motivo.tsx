"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { formatoMoneda } from "@/app/(app)/compras/_lib/formato";
import { MOTIVO_MERMA_LABEL, type MotivoMerma } from "@/app/(app)/mermas/_lib/motivos";
import { fechaOperativa } from "@/lib/fecha";
import { BarRow, Card, EmptyState } from "../../../_components/dashboard/ui";

// Todas las mermas, una fila por registro, con el valor a costo ya calculado
// en el servidor. El mes y la sucursal se filtran acá, sin volver a pedir
// nada (pedido del usuario 2026-12-02: antes era una ventana fija de 30 días
// con las dos sucursales juntas).
export type MermaReporteRow = {
  sucursalId: string;
  motivo: MotivoMerma;
  unidades: number;
  valor: number;
  fecha: string;
};

// "AAAA-MM" en hora de Argentina, no la del servidor ni la del navegador.
const mesDe = (fechaIso: string) => fechaOperativa(new Date(fechaIso)).slice(0, 7);

function nombreDeMes(mes: string) {
  const texto = new Intl.DateTimeFormat("es-AR", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${mes}-15T12:00:00Z`));
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function MermasPorMotivo({
  rows,
  sucursales,
}: {
  rows: MermaReporteRow[];
  sucursales: { id: string; nombre: string }[];
}) {
  // "" = todos los meses / todas las sucursales.
  const [mes, setMes] = useState("");
  const [sucursalId, setSucursalId] = useState("");

  const meses = useMemo(() => [...new Set(rows.map((r) => mesDe(r.fecha)))].sort().reverse(), [rows]);

  const { bars, max, unidades, valor, registros } = useMemo(() => {
    const porMotivo = new Map<string, { unidades: number; valor: number }>();
    let registros = 0;
    for (const r of rows) {
      if (mes && mesDe(r.fecha) !== mes) continue;
      if (sucursalId && r.sucursalId !== sucursalId) continue;
      registros += 1;
      const acum = porMotivo.get(r.motivo) ?? { unidades: 0, valor: 0 };
      acum.unidades += r.unidades;
      acum.valor += r.valor;
      porMotivo.set(r.motivo, acum);
    }
    const bars = [...porMotivo.entries()].sort((a, b) => b[1].unidades - a[1].unidades);
    return {
      bars,
      max: bars[0]?.[1].unidades ?? 0,
      unidades: bars.reduce((acc, [, d]) => acc + d.unidades, 0),
      valor: bars.reduce((acc, [, d]) => acc + d.valor, 0),
      registros,
    };
  }, [rows, mes, sucursalId]);

  const claseSelect =
    "min-w-0 rounded-[6px] border border-border bg-bg-2 px-[8px] py-[4px] text-[12.5px] text-text outline-none focus:border-moe";

  const filtros = (
    <div className="flex flex-wrap items-center gap-[6px]">
      <select value={mes} onChange={(e) => setMes(e.target.value)} aria-label="Mes" className={claseSelect}>
        <option value="">Todos los meses</option>
        {meses.map((m) => (
          <option key={m} value={m}>
            {nombreDeMes(m)}
          </option>
        ))}
      </select>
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
    </div>
  );

  return (
    <Card title="Mermas por motivo" action={filtros}>
      {bars.length === 0 ? (
        <EmptyState
          title={rows.length === 0 ? "Sin mermas registradas" : "Sin mermas con ese filtro"}
          sub={
            rows.length === 0
              ? "Acá aparece lo que se rompió, se venció o se consumió adentro del local."
              : "Probá con otro mes u otra sucursal."
          }
        />
      ) : (
        <div className="flex flex-col gap-[9px] p-[14px]">
          {bars.map(([motivo, datos]) => (
            <BarRow
              key={motivo}
              tone="loss"
              label={MOTIVO_MERMA_LABEL[motivo as MotivoMerma] ?? motivo}
              value={datos.unidades}
              max={max}
              display={`${datos.unidades} u. · ${formatoMoneda.format(datos.valor)}`}
            />
          ))}
          <p className="mt-[3px] border-t border-border pt-[8px] text-[12.5px] text-text-2">
            Total:{" "}
            <b className="font-medium tabular-nums text-text">
              {unidades} unidades en {registros} registro{registros === 1 ? "" : "s"}
            </b>{" "}
            · {formatoMoneda.format(valor)} a costo.{" "}
            <Link href="/mermas" className="font-medium text-moe hover:underline">
              Ver el detalle
            </Link>
          </p>
        </div>
      )}
    </Card>
  );
}
