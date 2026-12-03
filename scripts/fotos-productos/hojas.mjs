// Arma hojas de control (grilla con la foto y el nombre del producto) para
// revisar a ojo que cada foto corresponde a su producto antes de publicarla.
//
// Uso:  node scripts/fotos-productos/hojas.mjs <carpeta-de-salida> <resultado.json>
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const [carpeta, archivo] = process.argv.slice(2);
fs.mkdirSync(carpeta, { recursive: true });
const items = JSON.parse(fs.readFileSync(archivo, "utf8")).filter((r) => r.estado === "ok" || r.estado === "copia");

const COLS = 5, FILAS = 4, CELDA = 300, ETIQ = 56;
const porHoja = COLS * FILAS;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

for (let h = 0; h * porHoja < items.length; h++) {
  const grupo = items.slice(h * porHoja, (h + 1) * porHoja);
  const capas = [];
  for (let i = 0; i < grupo.length; i++) {
    const x = (i % COLS) * CELDA, y = Math.floor(i / COLS) * (CELDA + ETIQ);
    const foto = await sharp(path.join("public", "productos", `${grupo[i].skuId}.webp`)).resize(CELDA - 8, CELDA - 8).png().toBuffer();
    capas.push({ input: foto, left: x + 4, top: y + 4 });
    const n = h * porHoja + i + 1;
    const texto = esc(`${n}. ${grupo[i].nombre}`).slice(0, 80);
    const svg = `<svg width="${CELDA}" height="${ETIQ}"><rect width="100%" height="100%" fill="#fff"/><text x="6" y="20" font-size="15" font-family="Arial" font-weight="bold" fill="#000">${texto.slice(0, 38)}</text><text x="6" y="40" font-size="15" font-family="Arial" fill="#000">${texto.slice(38, 80)}</text></svg>`;
    capas.push({ input: Buffer.from(svg), left: x, top: y + CELDA });
  }
  await sharp({ create: { width: COLS * CELDA, height: FILAS * (CELDA + ETIQ), channels: 3, background: "#dddddd" } })
    .composite(capas)
    .jpeg({ quality: 78 })
    .toFile(path.join(carpeta, `hoja-${String(h + 1).padStart(2, "0")}.jpg`));
}
console.log(`${items.length} fotos en ${Math.ceil(items.length / porHoja)} hojas`);
