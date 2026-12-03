// Genera la migración que asigna imagen_url a cada SKU con foto.
// Uso: node scripts/fotos-productos/generar-sql.mjs <resultado.json> <salida.sql> "<descripcion de la tanda>"
// NO se aplica sola: se corre a mano desde el SQL Editor (regla del proyecto).
import fs from "node:fs";

const [resultado, salida, descripcion = "tanda"] = process.argv.slice(2);
const lista = JSON.parse(fs.readFileSync(resultado, "utf8"))
  .filter((x) => (x.estado === "ok" || x.estado === "copia") && fs.existsSync(`public/productos/${x.skuId}.webp`));
if (lista.length === 0) throw new Error("No hay fotos para asignar.");

const sinSaltos = (s) => s.replace(/[\r\n]+/g, " ");
const filas = lista
  .map((x, i) => `  ('${x.skuId}', '/productos/${x.skuId}.webp')${i < lista.length - 1 ? "," : " "} -- ${sinSaltos(x.nombre)}`)
  .join("\n");

const sql = `-- Fotos de producto para la tienda online: ${descripcion}.
--
-- ${lista.length} SKUs. Las imagenes ya estan en public/productos/<sku_id>.webp, dentro del
-- repo: este UPDATE solo le dice a cada SKU cual es la suya. Correr DESPUES de
-- desplegar la web con las imagenes (si no, la tienda mostraria un cuadro roto
-- hasta el deploy).
--
-- Solo completa los que todavia no tienen imagen_url: no pisa una foto que
-- alguien haya cargado a mano. No toca stock, precios ni movimientos.
-- Para sacar una foto equivocada:
--   update skus set imagen_url = null where id = '<sku_id>';

update skus s
set imagen_url = v.url
from (values
${filas}
) as v(id, url)
where s.id = v.id::uuid
  and s.imagen_url is null;
`;
fs.writeFileSync(salida, sql);
console.log(`${lista.length} filas en ${salida}`);
