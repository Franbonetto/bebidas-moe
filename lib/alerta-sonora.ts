// Sonido de aviso de un pedido web nuevo: dura 5 segundos (pedido del usuario,
// 2026-12-26; antes eran dos pitidos cortos que se perdían con el mostrador
// lleno). Es un "ding-dong" que se repite, pensado para oírse sobre el ruido del
// local sin ser un chillido. Módulo sin dependencias de la pantalla: lo usa el
// aviso del menú, y por ser una función sola se puede medir con un contexto de
// audio sin conexión.

export const DURACION_ALERTA_S = 5;

const REPETICIONES = 8;
const PERIODO_S = DURACION_ALERTA_S / REPETICIONES;
const NOTA_AGUDA_HZ = 1175;
const NOTA_GRAVE_HZ = 880;

// Programa las ocho repeticiones desde `inicio` (en segundos del reloj del contexto)
// hacia `destino`. La última nota se estira hasta completar los 5 segundos.
export function programarAlertaPedido(audio: BaseAudioContext, inicio: number, destino: AudioNode): void {
  for (let i = 0; i < REPETICIONES; i++) {
    const t = inicio + i * PERIODO_S;
    const ultima = i === REPETICIONES - 1;
    nota(audio, destino, NOTA_GRAVE_HZ, t, 0.2);
    nota(audio, destino, NOTA_AGUDA_HZ, t + 0.22, ultima ? inicio + DURACION_ALERTA_S - (t + 0.22) : 0.3);
  }
}

function nota(audio: BaseAudioContext, destino: AudioNode, frecuencia: number, desde: number, duracion: number) {
  const oscilador = audio.createOscillator();
  const volumen = audio.createGain();
  oscilador.type = "triangle";
  oscilador.frequency.value = frecuencia;
  volumen.gain.setValueAtTime(0.0001, desde);
  volumen.gain.exponentialRampToValueAtTime(1, desde + 0.02);
  volumen.gain.exponentialRampToValueAtTime(0.0001, desde + duracion);
  oscilador.connect(volumen).connect(destino);
  oscilador.start(desde);
  oscilador.stop(desde + duracion + 0.02);
}
