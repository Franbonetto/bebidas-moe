"use client";

import { useEffect, useRef } from "react";
import { contarPedidosWebNuevos } from "../pedidos-web/actions";

// Aviso de pedidos web nuevos, para la cajera que está en el mostrador mirando
// el POS u otra pantalla: cada 20 segundos pregunta cuántos pedidos esperan y,
// si hay más que antes, suena (dos pitidos cortos). El número se muestra como
// badge en el menú.
//
// No hace router.refresh(): refrescar el POS cada 20 segundos recargaría todo
// su catálogo en medio de una venta. Alcanza con un conteo liviano.
//
// Los navegadores no dejan sonar hasta que la persona tocó algo en la página;
// en el mostrador eso pasa a cada rato, y si todavía no pasó el aviso queda
// solo como número.
const INTERVALO_MS = 20_000;

function pitar() {
  try {
    const Contexto =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Contexto) return;

    const audio = new Contexto();
    [0, 0.28].forEach((retraso) => {
      const oscilador = audio.createOscillator();
      const volumen = audio.createGain();
      oscilador.type = "sine";
      oscilador.frequency.value = 880;
      volumen.gain.setValueAtTime(0.0001, audio.currentTime + retraso);
      volumen.gain.exponentialRampToValueAtTime(0.25, audio.currentTime + retraso + 0.02);
      volumen.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + retraso + 0.22);
      oscilador.connect(volumen).connect(audio.destination);
      oscilador.start(audio.currentTime + retraso);
      oscilador.stop(audio.currentTime + retraso + 0.25);
    });
    setTimeout(() => audio.close().catch(() => {}), 1000);
  } catch {
    // Sin audio disponible: el badge igual avisa.
  }
}

export function AvisoPedidosWeb({
  inicial,
  sonar,
  onCambio,
}: {
  inicial: number;
  // El dueño mira pero no atiende el mostrador: para él, solo el número.
  sonar: boolean;
  onCambio: (cantidad: number) => void;
}) {
  const ultimo = useRef(inicial);

  useEffect(() => {
    let vivo = true;

    async function revisar() {
      const cantidad = await contarPedidosWebNuevos();
      if (!vivo || cantidad === null) return;
      if (cantidad > ultimo.current && sonar) pitar();
      ultimo.current = cantidad;
      onCambio(cantidad);
    }

    const id = setInterval(revisar, INTERVALO_MS);
    return () => {
      vivo = false;
      clearInterval(id);
    };
  }, [sonar, onCambio]);

  return null;
}
