-- Fotos de producto para la tienda online: tanda 13, categoria Vinos.
--
-- 5 SKUs. Las imagenes ya estan en public/productos/<sku_id>.webp, dentro del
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
  ('182e247c-e547-4528-be68-59383e4db3d0', '/productos/182e247c-e547-4528-be68-59383e4db3d0.webp'), -- Santa Julia Estuche 2 Vasos
  ('dfd79e4f-2be4-4753-ae47-2b0aa6f00d46', '/productos/dfd79e4f-2be4-4753-ae47-2b0aa6f00d46.webp'), -- Benjamín Sauvignon 750cc
  ('c7ee67bb-078c-47d3-8d16-9ee00b54ab93', '/productos/c7ee67bb-078c-47d3-8d16-9ee00b54ab93.webp'), -- Finca Las Moras Blanco 750cc
  ('18f84edf-7ea1-4a24-84b2-70d3ec13d149', '/productos/18f84edf-7ea1-4a24-84b2-70d3ec13d149.webp'), -- Fausto x2 (750cc)
  ('45e6f22c-b688-4a2e-b340-1cbfb9457c6e', '/productos/45e6f22c-b688-4a2e-b340-1cbfb9457c6e.webp')  -- Mosquita Muerta 3L
) as v(id, url)
where s.id = v.id::uuid
  and s.imagen_url is null;
