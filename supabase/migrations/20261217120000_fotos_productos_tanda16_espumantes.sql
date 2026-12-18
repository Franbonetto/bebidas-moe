-- Fotos de producto para la tienda online: tanda 16, categoria Espumantes.
--
-- 2 SKUs. Las imagenes ya estan en public/productos/<sku_id>.webp, dentro del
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
  ('63c34eae-c479-4cbd-b494-8675816b13e6', '/productos/63c34eae-c479-4cbd-b494-8675816b13e6.webp'), -- Punto Final Moscatel
  ('08f073cc-ddd4-4a36-856a-dff76cba23d0', '/productos/08f073cc-ddd4-4a36-856a-dff76cba23d0.webp')  -- Salentein Brut Rosé
) as v(id, url)
where s.id = v.id::uuid
  and s.imagen_url is null;
