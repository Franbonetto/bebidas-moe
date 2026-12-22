import { IconoBilletes, IconoMoto, IconoSinRegistro } from "./iconos";

// Texto de la portada de las dos sucursales (hero rojo y hero con foto): vive
// en un solo lugar. Sin punto final, a pedido del usuario (2026-12-21).
export const TEXTO_PORTADA = {
  titulo: "Bebidas para cada ocasión",
  subtitulo: "Encontrá tus bebidas favoritas, combos y promociones sin salir de casa",
  boton: "Explorar tienda",
} as const;

// Las tres razones por las que se pide acá y no en la tienda de la competencia.
// Cada una responde una duda que frena un pedido: cuándo llega, cómo se paga
// y si hay que registrarse. Se muestran en la franja de beneficios que va
// debajo de la portada (beneficios-tienda.tsx).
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
