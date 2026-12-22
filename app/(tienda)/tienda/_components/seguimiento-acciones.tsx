"use client";

import { useEffect, useState } from "react";
import { guardarPedidoLocal } from "@/lib/tienda/pedidos-locales";
import { IconoCompartir, IconoTilde } from "./iconos";

// Guarda en este dispositivo la referencia al pedido que se está mirando, así
// "Mis pedidos" lo muestra aunque se cierre el navegador. Vale también si el
// link se abrió desde otro lado (un mensaje, otro celular): queda guardado donde
// se abrió. No dibuja nada.
export function GuardarPedidoLocal({
  codigo,
  numero,
  sucursal,
  creadoEn,
}: {
  codigo: string;
  numero: number;
  sucursal: string;
  creadoEn: string;
}) {
  useEffect(() => {
    guardarPedidoLocal({ codigo, numero, sucursal, creadoEn });
  }, [codigo, numero, sucursal, creadoEn]);
  return null;
}

// "Compartir seguimiento": el menú de compartir del celular (WhatsApp, notas,
// mensajes…) y, donde no existe, copia el link. El link es el seguimiento del
// pedido: con él se vuelve a ver el estado desde cualquier dispositivo.
export function CompartirSeguimiento({ numero }: { numero: string }) {
  const [copiado, setCopiado] = useState(false);
  // Último recurso si el navegador no deja compartir ni copiar: el link a la vista para copiarlo a mano.
  const [linkManual, setLinkManual] = useState<string | null>(null);

  async function compartir() {
    const url = window.location.href;
    const titulo = `Seguimiento del pedido ${numero} · Bebidas Moe`;
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title: titulo, text: titulo, url });
        return;
      }
    } catch (error) {
      // Si cerró el menú de compartir no se hace nada más.
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      setLinkManual(url);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={compartir}
        className="press -ml-2 inline-flex h-11 items-center gap-2 rounded-lg px-2 text-[14.5px] font-medium text-text-2 hover:text-text"
      >
        {copiado ? <IconoTilde className="h-5 w-5" /> : <IconoCompartir className="h-5 w-5" />}
        <span aria-live="polite">{copiado ? "Link copiado" : "Compartir seguimiento"}</span>
      </button>
      {linkManual && (
        <input
          readOnly
          value={linkManual}
          aria-label="Link de seguimiento, copialo y guardalo"
          onFocus={(e) => e.currentTarget.select()}
          className="mb-1 h-11 w-full rounded-lg border border-borde-campo bg-bg px-3 text-[16px] text-text"
        />
      )}
    </>
  );
}
