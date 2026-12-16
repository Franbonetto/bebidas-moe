-- Fotos de producto para la tienda online: tanda 14, categoria Whisky.
--
-- 14 SKUs. Las imagenes ya estan en public/productos/<sku_id>.webp, dentro del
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
  ('a4d9bdf8-a8ca-43bd-bbc4-483427bc8f37', '/productos/a4d9bdf8-a8ca-43bd-bbc4-483427bc8f37.webp'), -- Johnnie Walker Blue Label CERAMIC
  ('395abd28-f802-4005-9ecf-8927a614dcdb', '/productos/395abd28-f802-4005-9ecf-8927a614dcdb.webp'), -- Johnnie Walker Swing 750cc
  ('6a4f3b84-69fb-4175-a524-bf17f0c2823c', '/productos/6a4f3b84-69fb-4175-a524-bf17f0c2823c.webp'), -- Buchanan's Litro
  ('a9da1ced-bbba-4924-abb3-bfd5fede5aa5', '/productos/a9da1ced-bbba-4924-abb3-bfd5fede5aa5.webp'), -- Jack Daniel's Clásico 3L
  ('cd81d1ef-e51e-4d5e-8f77-9c023e2cbb00', '/productos/cd81d1ef-e51e-4d5e-8f77-9c023e2cbb00.webp'), -- Jack Daniel's Honey 750cc
  ('a4b31b24-4bea-477b-b968-de6302b027fb', '/productos/a4b31b24-4bea-477b-b968-de6302b027fb.webp'), -- Johnnie Walker 18 Años Estuche con 2 vasos
  ('39344c41-c2c1-4173-af6c-cbff5fc6a79e', '/productos/39344c41-c2c1-4173-af6c-cbff5fc6a79e.webp'), -- Johnnie Walker Black Label Estuche 750cc Lata
  ('ee40e30f-e69d-4990-91a3-87e208803bc6', '/productos/ee40e30f-e69d-4990-91a3-87e208803bc6.webp'), -- Johnnie Walker BLACK LABEL ESTUCHE LATA
  ('13825409-ff69-4156-b268-afd97c81a1e4', '/productos/13825409-ff69-4156-b268-afd97c81a1e4.webp'), -- Jameson IPA
  ('a94bc52b-df7e-4c10-ab4c-b1c6ad153873', '/productos/a94bc52b-df7e-4c10-ab4c-b1c6ad153873.webp'), -- Miniatura Chivas Regal
  ('345d07ae-dba3-4718-b472-7deea221d4ec', '/productos/345d07ae-dba3-4718-b472-7deea221d4ec.webp'), -- Miniatura Jack Daniels
  ('3859bee8-a043-42dd-856e-b8728df5bc6e', '/productos/3859bee8-a043-42dd-856e-b8728df5bc6e.webp'), -- Jameson whiskey
  ('4c1569c8-94d2-4a2f-8600-820ebe7e8b3b', '/productos/4c1569c8-94d2-4a2f-8600-820ebe7e8b3b.webp'), -- Johnnie Walker BLACK L 3 LITROS
  ('7f7d17d8-26c5-4df6-8df9-43a7353472ad', '/productos/7f7d17d8-26c5-4df6-8df9-43a7353472ad.webp')  -- Jack Daniel´s Honey 1Lts
) as v(id, url)
where s.id = v.id::uuid
  and s.imagen_url is null;
