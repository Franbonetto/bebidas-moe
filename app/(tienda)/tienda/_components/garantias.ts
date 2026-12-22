import { IconoBilletes, IconoMoto, IconoSinRegistro } from "./iconos";

// Texto de la portada de las dos sucursales (hero rojo y hero con foto): vive
// en un solo lugar. Solo título y botón: sin subtítulo ni punto final (pedido
// del usuario, 2026-12-21; título nuevo 2026-12-22).
export const TEXTO_PORTADA = {
  titulo: "Tus bebidas, directo a casa",
  boton: "Ver productos",
} as const;

// Las tres razones por las que se pide acá y no en la tienda de la competencia.
// Cada una responde una duda que frena un pedido: cuándo llega, cómo se paga
// y si hay que registrarse. Se muestran en una sola fila, sin bajada
// (beneficios-tienda.tsx).
export const GARANTIAS = [
  { icono: IconoMoto, corto: "Envío en el momento" },
  { icono: IconoBilletes, corto: "Efectivo o transferencia" },
  { icono: IconoSinRegistro, corto: "Sin registrarte" },
] as const;
