// Baja las fotos elegidas, las normaliza y las deja en public/productos/<sku_id>.webp.
//
// Uso:  node scripts/fotos-productos/descargar.mjs scripts/fotos-productos/candidatos-tanda-1.json
//
// El archivo de entrada es una lista de { skuId, nombre, urls: [principal, alternativa...] }
// o, para un pack que reutiliza la foto de su unidad, { skuId, nombre, igualA: <skuId de la unidad> }.
// Prueba las URL en orden y se queda con la primera que baja bien. Guarda en
// <entrada>.resultado.json cuál usó (queda el rastro de dónde salió cada foto).
//
// Usa `sharp`, que ya viene instalado con Next (no es una dependencia nueva del proyecto).

import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const entrada = process.argv[2];
if (!entrada) {
  console.error("Falta el archivo de candidatos.");
  process.exit(1);
}
const salida = path.join(process.cwd(), "public", "productos");
fs.mkdirSync(salida, { recursive: true });

const LADO = 600; // cuadrado final
const MARGEN = 40; // aire alrededor del producto

async function bajar(url) {
  const r = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36" },
    signal: AbortSignal.timeout(20000),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const tipo = r.headers.get("content-type") ?? "";
  if (!tipo.startsWith("image/")) throw new Error(`no es imagen (${tipo})`);
  const buf = Buffer.from(await r.arrayBuffer());
  if (buf.length < 3000) throw new Error("archivo demasiado chico");
  return buf;
}

// Fondo blanco, recorte del borde vacío y centrado sobre un cuadrado: todas las
// fotos quedan con el producto del mismo tamaño aparente, vengan de donde vengan.
async function normalizar(buf, recorte) {
  let base = sharp(buf);
  if (recorte) {
    // Fotos con un cartel al costado ("x12", "473cc"): se queda con la franja del producto.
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
  if (Math.max(meta.width ?? 0, meta.height ?? 0) < 250) throw new Error("resolución muy baja");
  return sharp(recortada)
    .resize(LADO - MARGEN * 2, LADO - MARGEN * 2, { fit: "inside", withoutEnlargement: false })
    .extend({
      top: MARGEN, bottom: MARGEN, left: MARGEN, right: MARGEN,
      background: "#ffffff",
    })
    .resize(LADO, LADO, { fit: "contain", background: "#ffffff" })
    .webp({ quality: 82 })
    .toBuffer();
}

const lista = JSON.parse(fs.readFileSync(entrada, "utf8"));
const resultado = [];

for (const c of lista) {
  const destino = path.join(salida, `${c.skuId}.webp`);
  if (c.igualA) {
    const origen = path.join(salida, `${c.igualA}.webp`);
    if (fs.existsSync(origen)) {
      fs.copyFileSync(origen, destino);
      resultado.push({ skuId: c.skuId, nombre: c.nombre, estado: "copia", igualA: c.igualA });
    } else {
      resultado.push({ skuId: c.skuId, nombre: c.nombre, estado: "sin foto (su unidad no tiene)" });
    }
    continue;
  }
  if (c.omitir) {
    // Sin una foto buena se deja el mosaico de marca: mejor eso que una foto equivocada.
    fs.rmSync(destino, { force: true });
    resultado.push({ skuId: c.skuId, nombre: c.nombre, estado: "omitido", motivo: c.omitir });
    continue;
  }
  let hecho = null;
  const errores = [];
  for (const url of c.urls) {
    try {
      const bytes = await normalizar(await bajar(url), c.recorte);
      fs.writeFileSync(destino, bytes);
      hecho = url;
      break;
    } catch (e) {
      errores.push(`${url.slice(0, 70)}… → ${e.message}`);
    }
  }
  resultado.push(
    hecho
      ? { skuId: c.skuId, nombre: c.nombre, estado: "ok", fuente: hecho }
      : { skuId: c.skuId, nombre: c.nombre, estado: "fallo", errores },
  );
  process.stdout.write(hecho ? "." : "x");
}

fs.writeFileSync(entrada.replace(/\.json$/, ".resultado.json"), JSON.stringify(resultado, null, 1));
const n = (e) => resultado.filter((r) => r.estado === e).length;
console.log(`\nok ${n("ok")} · copias ${n("copia")} · fallos ${n("fallo")}`);
