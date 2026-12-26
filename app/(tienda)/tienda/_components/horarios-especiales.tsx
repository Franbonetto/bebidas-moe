import { fechaOperativa } from "@/lib/fecha";
import { horariosEspecialesProximos } from "@/lib/tienda/horarios";
import type { HorarioEspecial } from "@/lib/tienda/tipos";

// Horarios de días puntuales (fin de año, feriados): un bloque aparte, debajo de los
// de la semana. Solo muestra los que todavía no pasaron; si no queda ninguno, no dibuja
// nada. Los horarios y las sucursales se recalculan cada minuto (revalidate), así que el
// bloque desaparece solo pasada la fecha.
export function HorariosEspeciales({
  especiales,
  variante = "caja",
  className = "",
}: {
  especiales: HorarioEspecial[];
  // "caja": con fondo propio (tarjetas blancas). "pie": sin caja, igual que las filas
  // de horarios de la semana (el pie ya tiene fondo gris).
  variante?: "caja" | "pie";
  className?: string;
}) {
  const proximos = horariosEspecialesProximos(especiales, fechaOperativa());
  if (proximos.length === 0) return null;

  if (variante === "pie") {
    return (
      <div className={className}>
        <h3 className="font-semibold">Horarios especiales</h3>
        <dl className="mt-1 space-y-1">
          {proximos.map((h) => (
            <div key={h.fecha} className="flex flex-wrap gap-x-2">
              <dt className="text-text-2">{h.dia}</dt>
              <dd className="tabular-nums">{h.horas}</dd>
            </div>
          ))}
        </dl>
      </div>
    );
  }

  return (
    <div className={`rounded-lg bg-bg-2 px-3 py-2.5 ${className}`}>
      <h3 className="text-[13px] font-semibold">Horarios especiales</h3>
      <dl className="mt-1.5 space-y-1 text-[14px]">
        {proximos.map((h) => (
          <div key={h.fecha} className="flex flex-wrap justify-between gap-x-4">
            <dt className="text-text-2">{h.dia}</dt>
            <dd className="tabular-nums">{h.horas}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
