"use client";

import { useMemo, useSyncExternalStore } from "react";
import { estadoHorario, type EstadoHorario } from "@/lib/tienda/horarios";
import type { HorarioEspecial, HorarioTramo } from "@/lib/tienda/tipos";

const SIN_ESPECIALES: HorarioEspecial[] = [];

// Reloj del navegador, en minutos. El servidor no sabe qué hora es para el
// cliente, así que en el servidor el snapshot es null y la pantalla muestra
// un marcador hasta que carga en el navegador. Avisa a los componentes una
// vez por minuto.
function suscribirReloj(avisar: () => void) {
  const id = setInterval(avisar, 60_000);
  return () => clearInterval(id);
}
const minutoActual = () => Math.floor(Date.now() / 60_000);
const minutoEnServidor = () => null;

// Devuelve si la sucursal está abierta ahora (null mientras no se sabe).
export function useEstadoHorario(
  horarios: HorarioTramo[],
  especiales: HorarioEspecial[] = SIN_ESPECIALES,
): EstadoHorario | null {
  const minuto = useSyncExternalStore<number | null>(suscribirReloj, minutoActual, minutoEnServidor);
  return useMemo(
    () => (minuto == null ? null : estadoHorario(horarios, new Date(minuto * 60_000), especiales)),
    [minuto, horarios, especiales],
  );
}

// Estado de la sucursal en una píldora. El punto no es decoración: es el
// estado (verde abierto, ámbar cerrado) y el texto lo dice con palabras, así
// que no depende del color.
export function EstadoSucursal({
  horarios,
  especiales = SIN_ESPECIALES,
  variante = "claro",
  className = "",
}: {
  horarios: HorarioTramo[];
  // Horarios de días puntuales (fin de año): reemplazan al de la semana ese día.
  especiales?: HorarioEspecial[];
  variante?: "claro" | "sobre-rojo" | "sobre-foto";
  className?: string;
}) {
  const estado = useEstadoHorario(horarios, especiales);
  const base = "inline-flex min-h-8 items-center gap-2 rounded-full px-3 text-[13px] font-medium";

  if (!estado) {
    return (
      <span
        aria-hidden
        className={`inline-block h-8 w-44 rounded-full ${variante === "claro" ? "bg-bg-2" : "bg-[rgba(255,255,255,0.18)]"} ${className}`}
      />
    );
  }

  const texto = estado.abierto
    ? `Abierto hasta las ${estado.cierraA}`
    : estado.proxima
      ? `Cerrado · abrimos ${estado.proxima.etiqueta}`
      : "Cerrado";

  // Sobre la foto oscura: vidrio translúcido en vez de blanco pleno (una píldora
  // blanca competiría con el cartel iluminado) y puntos más claros, que sobre
  // negro se leen mejor que el verde y el ámbar de los fondos claros.
  if (variante === "sobre-foto") {
    return (
      <span
        className={`${base} bg-[rgba(255,255,255,0.14)] text-white ring-1 ring-inset ring-[rgba(255,255,255,0.22)] ${className}`}
      >
        <span className={`h-2 w-2 rounded-full ${estado.abierto ? "bg-[#4ade80]" : "bg-[#fbbf24]"}`} aria-hidden />
        {texto}
      </span>
    );
  }

  if (variante === "sobre-rojo") {
    return (
      <span className={`${base} bg-white text-text ${className}`}>
        <span className={`h-2 w-2 rounded-full ${estado.abierto ? "bg-ok" : "bg-warn"}`} aria-hidden />
        {texto}
      </span>
    );
  }

  return (
    <span
      className={`${base} ${estado.abierto ? "bg-ok-bg text-ok" : "bg-warn-bg text-warn"} ${className}`}
    >
      <span className={`h-2 w-2 rounded-full ${estado.abierto ? "bg-ok" : "bg-warn"}`} aria-hidden />
      {texto}
    </span>
  );
}
