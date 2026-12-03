// Horarios de atención de la tienda. Funciones puras: las usan el servidor
// (para decidir si un pedido sale ahora o queda programado) y el navegador
// (para mostrar "Abierto ahora" / "Abrimos hoy a las 18:00").
//
// El día del negocio es el de Argentina, nunca el del servidor (CLAUDE.md).
// Argentina es UTC-3 todo el año, mismo supuesto que lib/fecha.ts.

import type { HorarioTramo } from "./tipos";

const OFFSET_MS = 3 * 60 * 60 * 1000;

const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const DIAS_CAPITAL = DIAS.map((d) => d[0].toUpperCase() + d.slice(1));

function aMinutos(hhmm: string): number {
  const [h, m] = hhmm.split(":");
  return Number(h) * 60 + Number(m);
}

function partesArgentina(fecha: Date) {
  // Corrido 3hs hacia atrás, los getUTC* devuelven la hora de Argentina.
  const d = new Date(fecha.getTime() - OFFSET_MS);
  return {
    dia: d.getUTCDay(),
    minutos: d.getUTCHours() * 60 + d.getUTCMinutes(),
    anio: d.getUTCFullYear(),
    mes: d.getUTCMonth(),
    diaMes: d.getUTCDate(),
  };
}

export type ProximaApertura = {
  // Instante exacto, en ISO (se serializa bien hacia el navegador).
  iso: string;
  // "hoy a las 18:00", "mañana a las 10:00", "el lunes a las 16:00"
  etiqueta: string;
};

export type EstadoHorario = {
  abierto: boolean;
  // "21:00" cuando está abierto.
  cierraA: string | null;
  // Cuando está cerrado.
  proxima: ProximaApertura | null;
};

export function estadoHorario(horarios: HorarioTramo[], fecha: Date = new Date()): EstadoHorario {
  const p = partesArgentina(fecha);

  const tramoActual = horarios.find(
    (h) => h.dia === p.dia && aMinutos(h.desde) <= p.minutos && p.minutos < aMinutos(h.hasta),
  );
  if (tramoActual) {
    return { abierto: true, cierraA: tramoActual.hasta, proxima: null };
  }

  for (let offset = 0; offset <= 7; offset++) {
    const dia = (p.dia + offset) % 7;
    const candidatos = horarios
      .filter((h) => h.dia === dia && (offset > 0 || aMinutos(h.desde) > p.minutos))
      .sort((a, b) => aMinutos(a.desde) - aMinutos(b.desde));
    if (candidatos.length === 0) continue;

    const desde = candidatos[0].desde;
    // Date.UTC acepta días de más (35 de enero = 4 de febrero): pasa solo
    // al mes siguiente.
    const instante = new Date(
      Date.UTC(p.anio, p.mes, p.diaMes + offset, 0, 0) + aMinutos(desde) * 60_000 + OFFSET_MS,
    );
    const cuando = offset === 0 ? "hoy" : offset === 1 ? "mañana" : `el ${DIAS[dia]}`;
    return {
      abierto: false,
      cierraA: null,
      proxima: { iso: instante.toISOString(), etiqueta: `${cuando} a las ${desde}` },
    };
  }

  return { abierto: false, cierraA: null, proxima: null };
}

function horaCorta(hhmm: string): string {
  const [h, m] = hhmm.split(":");
  return m === "00" ? String(Number(h)) : `${Number(h)}:${m}`;
}

// Para mostrar en pantalla, agrupando los días que tienen el mismo horario:
//   [{ dias: "Lunes a sábado", horas: "10 a 13 y 16 a 21 hs" },
//    { dias: "Domingo",        horas: "10 a 13 y 17 a 21 hs" }]
export function resumenHorarios(horarios: HorarioTramo[]): { dias: string; horas: string }[] {
  // Lunes a domingo, que es como se lee.
  const orden = [1, 2, 3, 4, 5, 6, 0];

  const porDia = orden.map((dia) => ({
    dia,
    horas: horarios
      .filter((h) => h.dia === dia)
      .sort((a, b) => aMinutos(a.desde) - aMinutos(b.desde))
      .map((h) => `${horaCorta(h.desde)} a ${horaCorta(h.hasta)}`)
      .join(" y "),
  }));

  const grupos: { desde: number; hasta: number; horas: string }[] = [];
  porDia.forEach((d, i) => {
    if (!d.horas) return;
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.hasta === i - 1 && ultimo.horas === d.horas) {
      ultimo.hasta = i;
    } else {
      grupos.push({ desde: i, hasta: i, horas: d.horas });
    }
  });

  return grupos.map((g) => {
    const primero = DIAS_CAPITAL[orden[g.desde]];
    const ultimo = DIAS[orden[g.hasta]];
    return {
      dias: g.desde === g.hasta ? primero : `${primero} a ${ultimo}`,
      horas: `${g.horas} hs`,
    };
  });
}
