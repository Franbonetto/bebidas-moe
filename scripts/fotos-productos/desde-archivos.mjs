// Igual que descargar.mjs pero con fotos que ya estan en disco (las pasa el usuario).
// Uso: node scripts/fotos-productos/desde-archivos.mjs <mapeo.json> <resultado.json>
// mapeo.json: [{ skuId, nombre, archivo, recorte? }]
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const [mapeo, salidaResultado] = process.argv.slice(2);
const destinoDir = path.join(process.cwd(), "public", "productos");
const LADO = 600, MARGEN = 40;

async function normalizar(buf, recorte, etiqueta, minimo = 250) {
  let base = sharp(buf);
  if (recorte) {
    const m = await sharp(buf).metadata();
    base = base.extract({
      left: Math.round((recorte.izq ?? 0) * m.width),
      top: Math.round((recorte.arriba ?? 0) * m.height),
      width: Math.round(recorte.ancho * m.width),
      height: Math.round((recorte.alto ?? 1) * m.height),
    });
  }
  const plana = await base.flatten({ background: "#ffffff" }).toBuffer();
  const recortada = await sharp(plana).trim({ background: "#ffffff", threshold: 14 }).toBuffer();
  const meta = await sharp(recortada).metadata();
  if (Math.max(meta.width ?? 0, meta.height ?? 0) < minimo) throw new Error(`resolucion muy baja (${meta.width}x${meta.height})`);
  if (etiqueta) {
    // Pack: la foto de la unidad con "x6" abajo, en una pastilla gris clara.
    const producto = await sharp(recortada)
      .resize(LADO - MARGEN * 2, 430, { fit: "inside", withoutEnlargement: false })
      .toBuffer();
    const pm = await sharp(producto).metadata();
    const ancho = 40 + etiqueta.length * 42, alto = 64;
    const svg = `<svg width="${ancho}" height="${alto}"><rect width="100%" height="100%" rx="32" fill="#F0F0F2"/><text x="50%" y="46" text-anchor="middle" font-size="40" font-family="Arial" font-weight="bold" fill="#222">${etiqueta}</text></svg>`;
    return sharp({ create: { width: LADO, height: LADO, channels: 3, background: "#ffffff" } })
      .composite([
        { input: producto, left: Math.round((LADO - pm.width) / 2), top: 30 + Math.round((430 - pm.height) / 2) },
        { input: Buffer.from(svg), left: Math.round((LADO - ancho) / 2), top: LADO - alto - 28 },
      ])
      .webp({ quality: 82 })
      .toBuffer();
  }
  return sharp(recortada)
    .resize(LADO - MARGEN * 2, LADO - MARGEN * 2, { fit: "inside", withoutEnlargement: false })
    .extend({ top: MARGEN, bottom: MARGEN, left: MARGEN, right: MARGEN, background: "#ffffff" })
    .resize(LADO, LADO, { fit: "contain", background: "#ffffff" })
    .webp({ quality: 82 })
    .toBuffer();
}

const resultado = [];
for (const c of JSON.parse(fs.readFileSync(mapeo, "utf8"))) {
  try {
    fs.writeFileSync(path.join(destinoDir, `${c.skuId}.webp`), await normalizar(fs.readFileSync(c.archivo), c.recorte, c.etiqueta, c.minimo));
    resultado.push({ skuId: c.skuId, nombre: c.nombre, estado: "ok", fuente: "archivo del usuario" });
  } catch (e) {
    resultado.push({ skuId: c.skuId, nombre: c.nombre, estado: "fallo", errores: [e.message] });
  }
}
fs.writeFileSync(salidaResultado, JSON.stringify(resultado, null, 1));
console.log(resultado.map((r) => `${r.estado} ${r.nombre.slice(0, 40)} ${r.errores ?? ""}`).join("\n"));
