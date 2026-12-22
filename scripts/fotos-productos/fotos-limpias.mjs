// Marca qué fotos de producto sirven para los accesos por categoría de la
// tienda: las que muestran UN solo envase entero, sin banners ni carteles
// laterales (las fotos de súper suelen traer "473cc", "Sabor original", etc. al
// costado). Criterio: tras recortar el blanco, el contenido es alto y angosto
// (ancho / alto <= LIMITE). Un banner al costado ensancha el contenido.
//
// Uso: node scripts/fotos-productos/fotos-limpias.mjs
// Escribe lib/tienda/fotos-limpias.json (ids de SKU). Volver a correrlo cuando
// se cargan o reemplazan fotos de productos.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const LIMITE = 0.5;
const dir = path.join(process.cwd(), "public", "productos");
const limpias = [];
const total = { n: 0 };

for (const archivo of fs.readdirSync(dir).filter((f) => f.endsWith(".webp"))) {
  const id = archivo.replace(".webp", "");
  try {
    const plana = await sharp(path.join(dir, archivo)).flatten({ background: "#ffffff" }).toBuffer();
    const { width, height } = await sharp(plana).trim({ background: "#ffffff", threshold: 20 }).toBuffer({ resolveWithObject: true }).then((r) => r.info);
    const aspecto = width / height;
    total.n++;
    if (aspecto <= LIMITE && height >= 200) limpias.push(id);
  } catch {
    // una imagen ilegible simplemente no es candidata
  }
}

limpias.sort();
fs.writeFileSync(path.join(process.cwd(), "lib", "tienda", "fotos-limpias.json"), JSON.stringify(limpias) + "\n");
console.log(`${limpias.length} de ${total.n} fotos limpias (aspecto <= ${LIMITE})`);
