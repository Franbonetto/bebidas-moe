import { IconoBilletes, IconoMoto, IconoSinRegistro } from "./iconos";

// Las tres razones por las que se pide acá y no en la tienda de la competencia.
// Cada una responde una duda que frena un pedido: cuándo llega, cómo se paga
// y si hay que registrarse. Las comparten el hero rojo (Laprida) y el hero con
// foto (Olavarría): el texto vive en un solo lugar.
export const GARANTIAS = [
  {
    icono: IconoMoto,
    corto: "Envío en el momento",
    largo: "Dentro del horario de la sucursal",
  },
  {
    icono: IconoBilletes,
    corto: "Efectivo o transferencia",
    largo: "En efectivo al recibir, o transferís",
  },
  {
    icono: IconoSinRegistro,
    corto: "Sin registrarte",
    largo: "Sin cuenta y sin DNI",
  },
] as const;
