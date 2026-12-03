// Limpieza de texto SOLO para mostrar en la tienda. Los nombres vienen del
// catálogo tal como los cargaron en el mostrador ("MULA", "Tonel 14 CABERNET
// SAUVIGNON"): para la caja sirven así, para un cliente mezclados se leen
// como gritos. No toca la base ni el POS.

const MINUSCULAS = new Set(["de", "del", "la", "las", "el", "los", "y", "e", "con", "sin", "en", "a"]);

// Siglas y medidas que tienen que quedar como están.
const SE_QUEDAN = new Set(["ipa", "apa", "pet", "ml", "lt", "l", "x", "cc", "ba", "usa", "uk"]);

// "TONEL 14 CABERNET SAUVIGNON" -> "Tonel 14 Cabernet Sauvignon".
// Solo se toca una palabra que viene TODA en mayúsculas y tiene más de tres
// letras: lo que ya está en minúsculas, en mixto o es una sigla corta se respeta.
export function normalizarNombre(texto: string): string {
  return texto
    .split(/(\s+)/)
    .map((palabra, i, todas) => {
      if (/^\s+$/.test(palabra) || palabra === "") return palabra;
      const letras = palabra.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g, "");
      if (letras.length <= 3) return palabra;
      if (SE_QUEDAN.has(palabra.toLowerCase())) return palabra;
      if (palabra !== palabra.toUpperCase()) return palabra;
      const minuscula = palabra.toLowerCase();
      const esPrimera = todas.slice(0, i).every((p) => /^\s*$/.test(p));
      if (!esPrimera && MINUSCULAS.has(minuscula)) return minuscula;
      return minuscula.charAt(0).toUpperCase() + minuscula.slice(1);
    })
    .join("");
}

// Número estable a partir de un texto, para elegir siempre el mismo tinte de
// una categoría sin guardar nada.
export function hashTexto(texto: string): number {
  let h = 5381;
  for (let i = 0; i < texto.length; i++) h = ((h << 5) + h + texto.charCodeAt(i)) | 0;
  return Math.abs(h);
}

// "Fernet 1882" con marca "1882" -> "Fernet". Lo que queda del nombre cuando se
// le saca la marca, para mostrarlo como segunda línea del mosaico sin foto: así
// dos productos de la misma marca no se ven idénticos. Si la marca no aparece
// en el nombre, no hay nada que mostrar.
export function restoDelNombre(nombre: string, marca: string | null): string {
  if (!marca) return "";
  const i = nombre.toLowerCase().indexOf(marca.toLowerCase());
  if (i < 0) return "";
  return `${nombre.slice(0, i)} ${nombre.slice(i + marca.length)}`.replace(/\s+/g, " ").trim();
}

// "1 producto", "3 productos".
export function textoProductos(n: number): string {
  return `${n} ${n === 1 ? "producto" : "productos"}`;
}
