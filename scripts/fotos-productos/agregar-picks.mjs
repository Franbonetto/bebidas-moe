// Ayudante de la tanda 2: toma picks { n: <posicion en lista-tanda-2.json>, urls: [...] } y los
// agrega a candidatos-tanda-2.json (que es lo que lee descargar.mjs).
// Uso: node scripts/fotos-productos/agregar-picks.mjs picks.json
import fs from "node:fs";
const lista = JSON.parse(fs.readFileSync("" + (process.env.LISTA ?? "scripts/fotos-productos/lista-tanda-2.json") + "", "utf8"));
const salida = process.env.SALIDA ?? "scripts/fotos-productos/candidatos-tanda-2.json";
const actual = fs.existsSync(salida) ? JSON.parse(fs.readFileSync(salida, "utf8")) : [];
const picks = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
for (const p of picks) {
  const base = lista[p.n - 1];
  const i = actual.findIndex((x) => x.skuId === base.skuId);
  const e = { skuId: base.skuId, rank: p.n, nombre: base.nombre, urls: p.urls, ...(p.recorte ? { recorte: p.recorte } : {}) };
  if (i >= 0) actual[i] = e; else actual.push(e);
}
actual.sort((a, b) => a.rank - b.rank);
fs.writeFileSync(salida, JSON.stringify(actual, null, 1));
console.log(`${actual.length} candidatos en ${salida}`);
