-- Fotos de producto para la tienda online: estuches Jorge Rubio (Reserva Malbec y Oasis Pinot Noir).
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
  ('df217dce-2420-4881-a42b-627910000108', '/productos/df217dce-2420-4881-a42b-627910000108.webp'), -- ESTUCHE Jorge Rubio Reserva Malbec
  ('35b7bf81-32b5-478c-98f7-39e9cccc50ff', '/productos/35b7bf81-32b5-478c-98f7-39e9cccc50ff.webp')  -- ESTUCHE Jorge Rubio OASIS PINOT NOIR
) as v(id, url)
where s.id = v.id::uuid
  and s.imagen_url is null;
