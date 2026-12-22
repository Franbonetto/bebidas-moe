"use client";

import Image from "next/image";
import { useState, useSyncExternalStore } from "react";

const CLAVE = "moe-mayor-18";

function suscribir(avisar: () => void) {
  window.addEventListener("storage", avisar);
  return () => window.removeEventListener("storage", avisar);
}

function leerGuardado(): "ok" | "pendiente" {
  try {
    return localStorage.getItem(CLAVE) === "1" ? "ok" : "pendiente";
  } catch {
    return "pendiente";
  }
}

// En el servidor no se sabe si ya confirmó: no se dibuja nada hasta que el
// navegador lee su propio almacenamiento.
const enServidor = () => "cargando" as const;

// "¿Sos mayor de 18?" Se pregunta una vez por navegador. Es una declaración,
// no una verificación: la confirmación que queda registrada en el pedido es
// la tilde del checkout.
//
// Es un <dialog> modal de verdad: el navegador deja el resto de la página
// inerte, atrapa el foco adentro y lo devuelve al cerrar. No se puede cerrar
// con Escape: sin responder, no se entra.
export function AgeGate() {
  const guardado = useSyncExternalStore<"ok" | "pendiente" | "cargando">(suscribir, leerGuardado, enServidor);
  const [respuesta, setRespuesta] = useState<"ok" | "menor" | null>(null);

  if (guardado === "cargando" || guardado === "ok" || respuesta === "ok") return null;

  function confirmar() {
    try {
      localStorage.setItem(CLAVE, "1");
    } catch {
      // Sin localStorage se vuelve a preguntar en la próxima visita. No pasa nada.
    }
    setRespuesta("ok");
  }

  return (
    <dialog
      ref={(el) => {
        if (el && !el.open) el.showModal();
      }}
      onCancel={(e) => e.preventDefault()}
      aria-labelledby="mayor-titulo"
      className="hoja dialogo-centrado text-center"
    >
      {/* El padding va en este div y no en el <dialog>: tienda.css le pone padding 0 a
          todos los dialogs y, sin capa, le gana a cualquier clase de Tailwind. */}
      <div className="p-6">
        <Image src="/logo-moe.png" alt="" width={48} height={48} className="mx-auto h-12 w-12" priority />

        {respuesta !== "menor" ? (
          <>
            <h2 id="mayor-titulo" className="mt-4 font-display text-[24px] font-bold leading-tight tracking-tight">
              ¿Sos mayor de 18 años?
            </h2>
            <p className="mt-2 text-[15px] leading-snug text-text-2">
              Vendemos bebidas alcohólicas y solo podemos entregárselas a mayores de 18.
            </p>
            <div className="mt-6 grid gap-3">
              <button
                type="button"
                autoFocus
                onClick={confirmar}
                className="press foco-sobre-rojo h-12 rounded-xl bg-moe px-4 text-[15px] font-semibold text-white hover:bg-moe-deep"
              >
                Sí, soy mayor de 18
              </button>
              <button
                type="button"
                onClick={() => setRespuesta("menor")}
                className="press h-12 rounded-xl border border-borde-campo px-4 text-[15px] font-medium text-text hover:bg-bg-2"
              >
                No, soy menor
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 id="mayor-titulo" className="mt-4 font-display text-[22px] font-bold leading-tight tracking-tight">
              Gracias por avisarnos
            </h2>
            <p className="mt-2 text-[15px] leading-snug text-text-2">
              Esta tienda es solo para mayores de 18 años. Te esperamos cuando cumplas la edad.
            </p>
          </>
        )}
      </div>
    </dialog>
  );
}
