// Comparación de teléfonos argentinos escritos de formas distintas. Módulo
// puro, sin acceso a la base. Sirve para "Mis pedidos": el cliente escribe el
// teléfono con el que pidió y tiene que coincidir con el del pedido aunque lo
// escriba distinto ("2284 27-6773", "02284 15 276773", "+54 9 2284 276773").
//
// Se compara con los últimos 8 dígitos del número, sacando el prefijo del país
// (54, 549), el 0 de discado y el 15 de celular (que va después del código de
// área y no existe en el formato internacional). Eso alcanza para distinguir
// teléfonos, y la clave del pedido (número + teléfono) hace el resto.

const soloDigitos = (texto: string) => texto.replace(/\D/g, "");

// Variantes con las que se compara un teléfono (vacío si tiene menos de 8 dígitos).
export function clavesTelefono(crudo: string): string[] {
  let d = soloDigitos(crudo).replace(/^0+/, "");
  if (d.startsWith("54")) d = d.slice(2);
  // Celular en formato internacional: +54 9 <área> <número>.
  if (d.startsWith("9") && d.length >= 11) d = d.slice(1);
  if (d.length < 8) return [];

  const claves = new Set<string>([d.slice(-8)]);
  // Con el 15 después del código de área (2, 3 o 4 dígitos) el número tiene 12 dígitos.
  if (d.length >= 11) {
    for (const area of [2, 3, 4]) {
      if (d.slice(area, area + 2) === "15") claves.add((d.slice(0, area) + d.slice(area + 2)).slice(-8));
    }
  }
  return [...claves];
}

export function mismoTelefono(a: string, b: string): boolean {
  const claves = clavesTelefono(b);
  return clavesTelefono(a).some((c) => claves.includes(c));
}

// El cliente escribe en un solo campo su número de pedido o su teléfono (pedido del
// usuario, 2026-12-26). Se distinguen por el largo: un número de pedido es corto
// (hoy van por las decenas y nunca llegan a 8 cifras) y un teléfono argentino tiene
// 8 dígitos o más. Con "#" delante es siempre un número de pedido; con "+" delante,
// siempre un teléfono.
export type DatoConsulta =
  | { tipo: "numero"; numero: number }
  | { tipo: "telefono"; telefono: string }
  | null;

export function interpretarDatoConsulta(crudo: string): DatoConsulta {
  const texto = crudo.trim().slice(0, 30);
  const digitos = soloDigitos(texto);
  if (!digitos) return null;
  const esNumero = texto.startsWith("#") || (!texto.startsWith("+") && digitos.length <= 7);
  if (esNumero) {
    const numero = Number(digitos);
    return digitos.length <= 9 && Number.isSafeInteger(numero) && numero >= 1 ? { tipo: "numero", numero } : null;
  }
  return clavesTelefono(texto).length > 0 ? { tipo: "telefono", telefono: texto } : null;
}
