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
  return limpiarMedidas(mayusculasYMinusculas(texto));
}

function mayusculasYMinusculas(texto: string): string {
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

// Medidas y formatos escritos de mil maneras en los nombres cargados en el
// mostrador ("1.5lts", "710cc", "pack x24", "Packx6", "Ipa"): se muestran de una
// sola forma. Solo toca números pegados a su unidad, así que "Corona 0.0" o
// "Fernet 1882" quedan igual.
function limpiarMedidas(texto: string): string {
  const coma = (n: string) => n.replace(".", ",");
  return texto
    .replace(/(\d+(?:[.,]\d+)?)\s?(?:lts?|lt|l)\b/gi, (_, n: string) => `${coma(n.replace(",", "."))} L`)
    .replace(/(\d+)\s?(?:cc|ml)\b/gi, (_, n: string) => `${n} ml`)
    .replace(/\bpack\s*x\s*(\d+)/gi, "Pack x$1")
    .replace(/\bcaja\s*x\s*(\d+)/gi, "Caja x$1")
    .replace(/\b(ipa|apa)\b/gi, (m) => m.toUpperCase());
}

// Hay SKUs cargados con la unidad equivocada ("2.25 ml" en vez de "2.25 l"): un
// envase de bebida no tiene fracciones de mililitro. Se corrige SOLO para
// mostrar y filtrar; la base queda como está.
export function corregirVolumen(volumen: number, unidad: string): { volumen: number; unidad_volumen: string } {
  if (unidad === "ml" && !Number.isInteger(volumen) && volumen < 20) return { volumen, unidad_volumen: "l" };
  return { volumen, unidad_volumen: unidad };
}

// "1000 ml" -> "1 L", "1.5 l" -> "1,5 L", "473 ml" se queda, "1 un" -> "Unidad".
// Funciona sobre la presentación ya armada ("Pack x6 · 1000 ml" -> "Pack x6 · 1 L").
export function presentacionLegible(presentacion: string): string {
  if (presentacion === "1 un") return "Unidad";
  return presentacion.replace(/(\d+(?:\.\d+)?) (ml|l|g)\b/g, (_, n: string, u: string) => {
    const v = Number(n);
    if (u === "ml" && v >= 1000) return formatoLitros(v / 1000);
    if (u === "l") return formatoLitros(v);
    if (u === "g" && v >= 1000) return `${String(v / 1000).replace(".", ",")} kg`;
    return `${String(v).replace(".", ",")} ${u}`;
  });
}

// 1.5 -> "1,5 L", 3 -> "3 L".
export function formatoLitros(litros: number): string {
  return `${String(Math.round(litros * 100) / 100).replace(".", ",")} L`;
}

// Volumen de un envase en ml, listo para un chip de filtro: 473 -> "473 ml", 1500 -> "1,5 L".
export function formatoVolumen(ml: number): string {
  return ml >= 1000 ? formatoLitros(ml / 1000) : `${ml} ml`;
}
