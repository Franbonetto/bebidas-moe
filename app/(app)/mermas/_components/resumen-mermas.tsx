"use client";

import { useMemo } from "react";
import { formatoMoneda } from "@/app/(app)/compras/_lib/formato";
import { BarRow, Card } from "@/app/(app)/_components/dashboard/ui";
import { Tabla, Td, Th, Tr } from "@/app/(app)/reportes/_components/tabla";
import { fechaOperativa } from "@/lib/fecha";
import { MOTIVO_MERMA_LABEL, type MotivoMerma } from "../_lib/motivos";

// Resumen a costo de las mermas: SOLO PARA EL DUEÑO. Los costos no los ve
// Laprida (CLAUDE.md, roles), así que quien arma las filas (mermas/page.tsx)
// solo las genera si el usuario es dueño, y MermasRecientes solo monta este
// componente cuando las recibe: a las encargadas no les llega ningún costo
// al navegador.
//
// Recibe las mermas ya filtradas por mes y sucursal (los selectores viven en
// MermasRecientes, así lista y resumen siempre muestran lo mismo).
export type MermaValorizada = {
  sucursalId: string;
  motivo: MotivoMerma;
  unidades: number;
  // Unidades por el costo actual del producto (el costo pudo cambiar desde
  // que se rompió: aproximación suficiente para dimensionar la pérdida).
  valor: number;
  fecha: string;
};

// Orden de las columnas de la tabla de valor: el que pidió el dueño.
const COLUMNAS_MOTIVO: MotivoMerma[] = ["vencido", "rotura", "consumo_interno", "otro"];

const sumar = (celdas: Record<string, number>, motivos: MotivoMerma[]) =>
  motivos.reduce((acc, m) => acc + (celdas[m] ?? 0), 0);

// "AAAA-MM" en hora de Argentina, no la del servidor ni la del navegador.
export const mesDe = (fechaIso: string) => fechaOperativa(new Date(fechaIso)).slice(0, 7);

export function nombreDeMes(mes: string) {
  const texto = new Intl.DateTimeFormat("es-AR", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${mes}-15T12:00:00Z`));
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

type FilaMes = {
  mes: string;
  sucursales: { id: string; nombre: string; celdas: Record<string, number> }[];
  totalMes: Record<string, number>;
};

export function ResumenMermas({
  rows,
  sucursales,
}: {
  rows: MermaValorizada[];
  sucursales: { id: string; nombre: string }[];
}) {
  const { bars, max, valor, filasMes, motivosConValor, totalPorMotivo } = useMemo(() => {
    const porMotivo = new Map<string, { unidades: number; valor: number }>();
    // mes -> sucursal -> motivo -> valor a costo
    const matriz = new Map<string, Map<string, Record<string, number>>>();
    const totalPorMotivo: Record<string, number> = {};
    for (const r of rows) {
      const mesR = mesDe(r.fecha);
      const porSucursal = matriz.get(mesR) ?? new Map<string, Record<string, number>>();
      const celdas = porSucursal.get(r.sucursalId) ?? {};
      celdas[r.motivo] = (celdas[r.motivo] ?? 0) + r.valor;
      porSucursal.set(r.sucursalId, celdas);
      matriz.set(mesR, porSucursal);
      totalPorMotivo[r.motivo] = (totalPorMotivo[r.motivo] ?? 0) + r.valor;
      const acum = porMotivo.get(r.motivo) ?? { unidades: 0, valor: 0 };
      acum.unidades += r.unidades;
      acum.valor += r.valor;
      porMotivo.set(r.motivo, acum);
    }
    const bars = [...porMotivo.entries()].sort((a, b) => b[1].unidades - a[1].unidades);

    // Meses del más nuevo al más viejo; dentro de cada mes, las sucursales
    // en el orden en que vienen (Olavarría primero) y solo las que tuvieron
    // mermas ese mes.
    const filasMes: FilaMes[] = [...matriz.keys()]
      .sort()
      .reverse()
      .map((m) => {
        const porSucursal = matriz.get(m)!;
        const sucs = sucursales
          .filter((su) => porSucursal.has(su.id))
          .map((su) => ({
            id: su.id,
            nombre: su.nombre,
            celdas: porSucursal.get(su.id)!,
          }));
        const totalMes: Record<string, number> = {};
        for (const su of sucs) {
          for (const [motivo, v] of Object.entries(su.celdas)) {
            totalMes[motivo] = (totalMes[motivo] ?? 0) + v;
          }
        }
        return { mes: m, sucursales: sucs, totalMes };
      });
    // Solo las columnas de motivos que tienen algo en lo que se está viendo.
    const motivosConValor = COLUMNAS_MOTIVO.filter((m) => (totalPorMotivo[m] ?? 0) > 0);

    return {
      filasMes,
      motivosConValor,
      totalPorMotivo,
      bars,
      max: bars[0]?.[1].unidades ?? 0,
      valor: bars.reduce((acc, [, d]) => acc + d.valor, 0),
    };
  }, [rows, sucursales]);

  return (
    <div className="flex flex-col gap-[14px]">
      <Card title="Mermas por motivo · a costo">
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
            Total perdido a costo:{" "}
            <b className="font-medium tabular-nums text-text">{formatoMoneda.format(valor)}</b>
          </p>
        </div>
      </Card>

      <Card title="Valor de las mermas por mes y sucursal · a costo">
        <Tabla>
          <thead>
            <tr>
              <Th>Mes</Th>
              <Th>Sucursal</Th>
              {motivosConValor.map((m) => (
                <Th key={m} align="right">
                  {MOTIVO_MERMA_LABEL[m]}
                </Th>
              ))}
              <Th align="right">Total</Th>
            </tr>
          </thead>
          <tbody>
            {filasMes.map((fm) => (
              <FilasDelMes key={fm.mes} fm={fm} motivos={motivosConValor} />
            ))}
            <Tr total>
              <Td>Total</Td>
              <Td />
              {motivosConValor.map((m) => (
                <Td key={m} align="right" numero>
                  {formatoMoneda.format(totalPorMotivo[m] ?? 0)}
                </Td>
              ))}
              <Td align="right" numero>
                {formatoMoneda.format(valor)}
              </Td>
            </Tr>
          </tbody>
        </Tabla>
      </Card>
    </div>
  );
}

// Un mes: una fila por sucursal y, si hubo más de una, el total del mes.
function FilasDelMes({ fm, motivos }: { fm: FilaMes; motivos: MotivoMerma[] }) {
  return (
    <>
      {fm.sucursales.map((su, i) => (
        <Tr key={su.id}>
          <Td>
            {i === 0 ? <span className="font-medium text-text">{nombreDeMes(fm.mes)}</span> : null}
          </Td>
          <Td>{su.nombre}</Td>
          {motivos.map((m) => (
            <Td key={m} align="right" numero mute={(su.celdas[m] ?? 0) === 0}>
              {(su.celdas[m] ?? 0) === 0 ? "—" : formatoMoneda.format(su.celdas[m])}
            </Td>
          ))}
          <Td align="right" numero>
            <span className="font-medium text-text">
              {formatoMoneda.format(sumar(su.celdas, motivos))}
            </span>
          </Td>
        </Tr>
      ))}
      {fm.sucursales.length > 1 && (
        <Tr total>
          <Td />
          <Td>Total {nombreDeMes(fm.mes).toLowerCase()}</Td>
          {motivos.map((m) => (
            <Td key={m} align="right" numero>
              {formatoMoneda.format(fm.totalMes[m] ?? 0)}
            </Td>
          ))}
          <Td align="right" numero>
            {formatoMoneda.format(sumar(fm.totalMes, motivos))}
          </Td>
        </Tr>
      )}
    </>
  );
}
