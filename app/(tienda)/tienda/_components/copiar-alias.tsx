"use client";

import { useState } from "react";

// Copia el alias al portapapeles para pegarlo en la app del banco. Si el
// navegador no deja copiar (http, permisos), el alias queda a la vista igual
// para escribirlo a mano.
export function CopiarAlias({ alias }: { alias: string }) {
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(alias);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      setCopiado(false);
    }
  }

  return (
    <button
      type="button"
      onClick={copiar}
      className="press inline-flex h-12 shrink-0 items-center rounded-xl border border-borde-campo bg-bg px-4 text-[15px] font-semibold hover:bg-bg-2"
    >
      {copiado ? "¡Copiado!" : "Copiar alias"}
    </button>
  );
}
