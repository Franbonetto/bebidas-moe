-- Fotos de producto para la tienda online: cuchillos y juegos de asador (fotos propias).
--
-- 12 SKUs. Las imagenes ya estan en public/productos/<sku_id>.webp, dentro del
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
  ('603143e0-741c-44c0-af61-97efc6c2b830', '/productos/603143e0-741c-44c0-af61-97efc6c2b830.webp'), -- Moe | Cuchillo Criollo 16cm
  ('57d57d2e-a038-412f-8ade-ec3253c10116', '/productos/57d57d2e-a038-412f-8ade-ec3253c10116.webp'), -- Moe | Cuchillo Criollo 20cm
  ('9fed395c-e344-442e-bdd3-7cbdcc430c64', '/productos/9fed395c-e344-442e-bdd3-7cbdcc430c64.webp'), -- Moe | Cuchillo Filetero 12cm
  ('cde360d8-b7da-46ad-97b4-cf459941d570', '/productos/cde360d8-b7da-46ad-97b4-cf459941d570.webp'), -- Moe | Cuchillo Filetero 20cm
  ('959bd34b-0678-482c-a341-368926276bc2', '/productos/959bd34b-0678-482c-a341-368926276bc2.webp'), -- Moe | Cuchillo Santoku 17cm
  ('9f304bc6-78ed-4c7d-ae11-5f88b5ee34cb', '/productos/9f304bc6-78ed-4c7d-ae11-5f88b5ee34cb.webp'), -- Moe | Cuchillo Santoku 20cm
  ('856949f1-830d-4265-bbfd-65c0d58e4519', '/productos/856949f1-830d-4265-bbfd-65c0d58e4519.webp'), -- Moe | Hacha de Cocina
  ('9f9b3654-500b-4731-a72a-3cac19f7cc46', '/productos/9f9b3654-500b-4731-a72a-3cac19f7cc46.webp'), -- Moe | Juego Asador 14cm
  ('6b5ccaa8-5f09-4320-b12e-e12e91dd18f6', '/productos/6b5ccaa8-5f09-4320-b12e-e12e91dd18f6.webp'), -- Moe | Juego Asador 16cm
  ('1b1baa55-5c7d-4ba6-bad8-f1a0728e3d7e', '/productos/1b1baa55-5c7d-4ba6-bad8-f1a0728e3d7e.webp'), -- Moe | Juego Asador 20cm
  ('cbbe8bf8-ed72-43d7-b1ef-c255453f48dd', '/productos/cbbe8bf8-ed72-43d7-b1ef-c255453f48dd.webp'), -- Moe | Set Asador cuchillo y tenedor
  ('6d6d6312-bae2-4398-8918-dc7fce078984', '/productos/6d6d6312-bae2-4398-8918-dc7fce078984.webp')  -- Moe | Tridente para Asado
) as v(id, url)
where s.id = v.id::uuid
  and s.imagen_url is null;
