"use client";

import { usePathname } from "next/navigation";
import { formatoMoneda } from "@/app/(app)/vender/_lib/formato";
import { textoProductos } from "@/lib/tienda/texto";
import { useTienda } from "./tienda-provider";

// Barra inferior del celular: aparece al sumar el primer producto y deja el
// pedido siempre a un toque de pulgar, sin volver al encabezado. En pantallas
// grandes no existe: ahí el carrito está en el encabezado.
//
// No se muestra en el checkout ni en el seguimiento (tienen su propia acción
// principal) ni con el pedido abierto.
export function BarraCarrito() {
  const { cotizacion, hidratado, carritoAbierto, setCarritoAbierto } = useTienda();
  const ruta = usePathname();

  const oculta = ruta.includes("/checkout") || ruta.includes("/pedido/");
  if (!hidratado || cotizacion.unidades === 0 || carritoAbierto || oculta) return null;

  return (
    <div className="barra-entra fixed inset-x-0 bottom-0 z-30 px-[max(0.75rem,env(safe-area-inset-left))] pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
      <button
        type="button"
        onClick={() => setCarritoAbierto(true)}
        className="press sobre-rojo flex h-14 w-full items-center justify-between rounded-2xl bg-moe px-4 text-white shadow-[0_8px_24px_rgba(24,24,27,0.22)]"
        aria-label={`Ver pedido: ${textoProductos(cotizacion.unidades)}, ${formatoMoneda.format(cotizacion.totalEfectivo)}`}
      >
        <span className="flex items-center gap-3">
          <span className="grid h-7 min-w-7 place-items-center rounded-full bg-white px-1.5 text-[14px] font-bold tabular-nums text-moe">
            {cotizacion.unidades}
          </span>
          <span className="text-[16px] font-semibold">Ver pedido</span>
        </span>
        <span className="text-[17px] font-semibold tabular-nums">{formatoMoneda.format(cotizacion.totalEfectivo)}</span>
      </button>
    </div>
  );
}
