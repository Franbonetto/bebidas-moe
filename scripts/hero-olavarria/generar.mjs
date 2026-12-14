// Genera las imágenes del hero de la tienda de Olavarría a partir de la foto
// de la fachada.
//
//   node scripts/hero-olavarria/generar.mjs <ruta-a-la-foto-original>
//
// Qué hace con la foto:
//  - Le suma 28px de "aire" negro arriba: el borde superior de la foto es casi
//    negro puro (#010103) así que no se nota la costura, y el cartel deja de
//    quedar pegado al borde de la tarjeta.
//  - Baja la saturación un 18%: el cartel es muy chillón (rojo Coca-Cola, verde
//    Patagonia, azul Bombay) y compite con el título. Se hornea en el archivo
//    en vez de usar `filter: saturate()` en CSS: un filtro sobre una imagen
//    grande se repinta en cada scroll en celulares viejos.
//  - Exporta WebP en tres anchos para `srcset`. No se achica el original más
//    allá de 1672px (es el ancho de la foto: agrandarlo no suma detalle).
//
// El resultado va a public/tienda/olavarria/. Los tamaños y proporciones que
// usa el componente (hero-olavarria.tsx) dependen de ANCHO_FUENTE y
// AIRE_ARRIBA: si cambian acá, hay que revisar las constantes de allá.

import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const origen = process.argv[2];
if (!origen) {
  console.error("Falta la ruta de la foto original: node scripts/hero-olavarria/generar.mjs <foto>");
  process.exit(1);
}

const AIRE_ARRIBA = 28;
const SATURACION = 0.82;
const ANCHOS = [640, 1100, 1672];
const CALIDAD = 80;

const aqui = path.dirname(fileURLToPath(import.meta.url));
const destino = path.resolve(aqui, "../../public/tienda/olavarria");
await mkdir(destino, { recursive: true });

const base = await sharp(origen)
  .removeAlpha()
  .extend({ top: AIRE_ARRIBA, background: { r: 1, g: 1, b: 3 } })
  .modulate({ saturation: SATURACION })
  .toBuffer({ resolveWithObject: true });

console.log(`Fuente con aire: ${base.info.width}x${base.info.height}`);

for (const ancho of ANCHOS) {
  const archivo = path.join(destino, `fachada-${ancho}.webp`);
  const info = await sharp(base.data)
    .resize({ width: Math.min(ancho, base.info.width), kernel: "lanczos3" })
    .webp({ quality: CALIDAD, effort: 6, smartSubsample: true })
    .toFile(archivo);
  console.log(`${path.basename(archivo)}  ${info.width}x${info.height}  ${(info.size / 1024).toFixed(0)} KB`);
}
