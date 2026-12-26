"use client";

import { useEffect, useRef } from "react";
import { DURACION_ALERTA_S, programarAlertaPedido } from "@/lib/alerta-sonora";
import { contarPedidosWebNuevos } from "../pedidos-web/actions";

// Aviso de pedidos web nuevos, para la cajera que está en el mostrador mirando
// el POS u otra pantalla: cada 10 segundos pregunta cuántos pedidos esperan y,
// si hay más que antes, suena 5 segundos (ver lib/alerta-sonora.ts). El número
// se muestra como badge en el menú.
//
// No hace router.refresh(): refrescar el POS cada 10 segundos recargaría todo
// su catálogo en medio de una venta. Alcanza con un conteo liviano.
//
// Los navegadores no dejan sonar hasta que la persona tocó algo en la página.
// Por eso el audio se destraba con el primer toque o tecla (en el mostrador pasa
// a cada rato) y queda abierto: cuando entra un pedido ya puede sonar solo. Si
// todavía no pasó, el aviso queda solo como número.
const INTERVALO_MS = 10_000;
const VOLUMEN = 0.35;

let contexto: AudioContext | null = null;
let sonando = false;

function obtenerContexto(): AudioContext | null {
  try {
    const Contexto =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Contexto) return null;
    contexto ??= new Contexto();
    return contexto;
  } catch {
    return null;
  }
}

function destrabarAudio() {
  const audio = obtenerContexto();
  if (audio && audio.state === "suspended") audio.resume().catch(() => {});
}

async function sonar() {
  // Si ya está sonando (otro pedido llegó en esos 5 segundos), el badge ya lo cuenta.
  if (sonando) return;
  const audio = obtenerContexto();
  if (!audio) return;
  try {
    if (audio.state === "suspended") await audio.resume();
  } catch {
    // Sin permiso todavía: queda el badge.
  }
  if (audio.state !== "running") return;

  sonando = true;
  const volumen = audio.createGain();
  volumen.gain.value = VOLUMEN;
  volumen.connect(audio.destination);
  programarAlertaPedido(audio, audio.currentTime + 0.05, volumen);
  setTimeout(() => {
    volumen.disconnect();
    sonando = false;
  }, (DURACION_ALERTA_S + 0.3) * 1000);
}

export function AvisoPedidosWeb({
  inicial,
  sonar: debeSonar,
  onCambio,
}: {
  inicial: number;
  // El dueño mira pero no atiende el mostrador: para él, solo el número.
  sonar: boolean;
  onCambio: (cantidad: number) => void;
}) {
  const ultimo = useRef(inicial);

  // El primer toque, clic o tecla destraba el audio del navegador.
  useEffect(() => {
    if (!debeSonar) return;
    const eventos = ["pointerdown", "touchend", "click", "keydown"] as const;
    eventos.forEach((e) => window.addEventListener(e, destrabarAudio, { once: true, passive: true }));
    return () => eventos.forEach((e) => window.removeEventListener(e, destrabarAudio));
  }, [debeSonar]);

  useEffect(() => {
    let vivo = true;

    async function revisar() {
      const cantidad = await contarPedidosWebNuevos();
      if (!vivo || cantidad === null) return;
      if (cantidad > ultimo.current && debeSonar) void sonar();
      ultimo.current = cantidad;
      onCambio(cantidad);
    }

    const id = setInterval(revisar, INTERVALO_MS);
    return () => {
      vivo = false;
      clearInterval(id);
    };
  }, [debeSonar, onCambio]);

  return null;
}
