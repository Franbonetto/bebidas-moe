"use client";

import { IconoMas, IconoMenos } from "./iconos";

// Selector de cantidad. 44px de alto y de ancho por botón: se toca con el
// pulgar, de noche, sin mirar. El número se anuncia solo (aria-live) para que
// quien usa lector de pantalla sepa cuánto lleva.
export function Stepper({
  cantidad,
  nombre,
  onMenos,
  onMas,
}: {
  cantidad: number;
  nombre: string;
  onMenos: () => void;
  onMas: () => void;
}) {
  return (
    <div
      role="group"
      aria-label={`Cantidad de ${nombre}`}
      className="inline-flex h-11 items-center rounded-full border border-borde-campo bg-bg"
    >
      <button
        type="button"
        onClick={onMenos}
        aria-label={`Quitar uno de ${nombre}`}
        className="press grid h-11 w-11 place-items-center rounded-full text-text hover:bg-bg-2"
      >
        <IconoMenos className="h-5 w-5" />
      </button>
      <output aria-live="polite" className="min-w-6 text-center text-[15px] font-semibold tabular-nums text-text">
        {cantidad}
      </output>
      <button
        type="button"
        onClick={onMas}
        aria-label={`Agregar uno de ${nombre}`}
        className="press grid h-11 w-11 place-items-center rounded-full text-text hover:bg-bg-2"
      >
        <IconoMas className="h-5 w-5" />
      </button>
    </div>
  );
}
