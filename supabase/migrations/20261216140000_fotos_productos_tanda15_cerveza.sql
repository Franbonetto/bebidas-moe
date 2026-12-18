-- Fotos de producto para la tienda online: tanda 15, categoria Cerveza.
--
-- 6 SKUs. Las imagenes ya estan en public/productos/<sku_id>.webp, dentro del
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
  ('76e67fe3-0a54-47b3-bc24-24b4e575bc8b', '/productos/76e67fe3-0a54-47b3-bc24-24b4e575bc8b.webp'), -- Brahma Limón
  ('7670878a-c3b1-4cc8-9265-a7a3f334f80f', '/productos/7670878a-c3b1-4cc8-9265-a7a3f334f80f.webp'), -- Brahma Limón pack x24
  ('a4825a9a-4a1b-47cd-a6e1-9135744c661d', '/productos/a4825a9a-4a1b-47cd-a6e1-9135744c661d.webp'), -- Brahma Limón pack x6
  ('6fc22c9e-b0c7-42c8-849b-8f9533876df4', '/productos/6fc22c9e-b0c7-42c8-849b-8f9533876df4.webp'), -- Brahma Pomelo
  ('657e1e8d-bd34-4b04-a8a4-1ee3b7af01cf', '/productos/657e1e8d-bd34-4b04-a8a4-1ee3b7af01cf.webp'), -- Brahma Pomelo pack x24
  ('5b81e4b3-3f03-4216-8b5a-995a6c79b0de', '/productos/5b81e4b3-3f03-4216-8b5a-995a6c79b0de.webp')  -- Brahma Pomelo pack x6
) as v(id, url)
where s.id = v.id::uuid
  and s.imagen_url is null;
