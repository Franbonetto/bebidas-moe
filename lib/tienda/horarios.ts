// Horarios de atención de la tienda. Funciones puras: las usan el servidor
// (para decidir si un pedido sale ahora o queda programado) y el navegador
// (para mostrar "Abierto ahora" / "Abrimos hoy a las 18:00").
//
// El día del negocio es el de Argentina, nunca el del servidor (CLAUDE.md).
// Argentina es UTC-3 todo el año, mismo supuesto que lib/fecha.ts.

import type { HorarioEspecial, HorarioTramo } from "./tipos";

// Horarios de días puntuales por sucursal (la clave es el slug). Están en el código y
// no en la base porque son cosa de un día: pasada la fecha, dejan de mostrarse y de
// valer solos. Pedido del usuario (2026-12-26): fin de año.
export const HORARIOS_ESPECIALES: Record<string, HorarioEspecial[]> = {
  olavarria: [
    { fecha: "2026-12-31", tramos: [{ desde: "10:00", hasta: "19:00" }] },
    { fecha: "2027-01-01", tramos: [{ desde: "18:00", hasta: "21:00" }] },
  ],
  laprida: [
    {
      fecha: "2026-12-31",
      tramos: [
        { desde: "10:00", hasta: "13:00" },
        { desde: "17:00", hasta: "21:00" },
      ],
    },
    { fecha: "2027-01-01", tramos: [{ desde: "18:00", hasta: "21:00" }] },
  ],
};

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

// "AAAA-MM-DD" del día pedido; Date.UTC acepta días de más y pasa solo al mes siguiente.
function fechaISO(anio: number, mes: number, diaMes: number): string {
  return new Date(Date.UTC(anio, mes, diaMes)).toISOString().slice(0, 10);
}

// `especiales` son los horarios de días puntuales: si hoy (o el día que se mira) tiene
// uno, reemplaza al de la semana.
export function estadoHorario(
  horarios: HorarioTramo[],
  fecha: Date = new Date(),
  especiales: HorarioEspecial[] = [],
): EstadoHorario {
  const p = partesArgentina(fecha);

  // Los tramos de atención del día que está `offset` días adelante de hoy.
  const tramosDelDia = (offset: number): { desde: string; hasta: string }[] => {
    const especial = especiales.find((e) => e.fecha === fechaISO(p.anio, p.mes, p.diaMes + offset));
    return especial ? especial.tramos : horarios.filter((h) => h.dia === (p.dia + offset) % 7);
  };

  const tramoActual = tramosDelDia(0).find(
    (t) => aMinutos(t.desde) <= p.minutos && p.minutos < aMinutos(t.hasta),
  );
  if (tramoActual) {
    return { abierto: true, cierraA: tramoActual.hasta, proxima: null };
  }

  for (let offset = 0; offset <= 7; offset++) {
    const dia = (p.dia + offset) % 7;
    const candidatos = tramosDelDia(offset)
      .filter((t) => offset > 0 || aMinutos(t.desde) > p.minutos)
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

// Los horarios especiales que todavía no pasaron (hoy incluido), para mostrar en pantalla.
// `hoy` es la fecha de Argentina "AAAA-MM-DD" (fechaOperativa()).
export function horariosEspecialesProximos(
  especiales: HorarioEspecial[],
  hoy: string,
): { fecha: string; dia: string; horas: string }[] {
  return especiales
    .filter((e) => e.fecha >= hoy)
    .sort((a, b) => a.fecha.localeCompare(b.fecha))
    .map((e) => {
      const [anio, mes, diaMes] = e.fecha.split("-").map(Number);
      const diaSemana = new Date(Date.UTC(anio, mes - 1, diaMes)).getUTCDay();
      return {
        fecha: e.fecha,
        dia: `${DIAS_CAPITAL[diaSemana]} ${diaMes} de ${MESES[mes - 1]}`,
        horas:
          e.tramos.length === 0
            ? "Cerrado"
            : `${e.tramos.map((t) => `${horaCorta(t.desde)} a ${horaCorta(t.hasta)}`).join(" y ")} hs`,
      };
    });
}

const MESES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];
