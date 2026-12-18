-- Fotos de producto para la tienda online: tanda 17, categoria Gaseosas.
--
-- 3 SKUs. Las imagenes ya estan en public/productos/<sku_id>.webp, dentro del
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
  ('19055921-c83a-4684-ade2-f5a763d1a7a8', '/productos/19055921-c83a-4684-ade2-f5a763d1a7a8.webp'), -- Coca Cola Zero 2.25 Pack x6
  ('91af5d5a-8089-469f-a0eb-f2feab321157', '/productos/91af5d5a-8089-469f-a0eb-f2feab321157.webp'), -- Coca Cola Zero 1.5L Pack x6
  ('abfdd580-9520-4326-a726-3ee95e4be0f5', '/productos/abfdd580-9520-4326-a726-3ee95e4be0f5.webp')  -- Soda Ivess Sifón
) as v(id, url)
where s.id = v.id::uuid
  and s.imagen_url is null;
