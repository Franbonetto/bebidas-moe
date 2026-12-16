-- Fotos de producto para la tienda online: tanda 12, categoria Vinos tintos.
--
-- 30 SKUs. Las imagenes ya estan en public/productos/<sku_id>.webp, dentro del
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
  ('bb8d5993-deac-4f7c-b90e-41b5f9119664', '/productos/bb8d5993-deac-4f7c-b90e-41b5f9119664.webp'), -- 4000 MALBEC ETIQUETA DORADA
  ('1153a833-0213-413e-9be9-29eff1fd8c1e', '/productos/1153a833-0213-413e-9be9-29eff1fd8c1e.webp'), -- Finca gabriel malbec edicion especial
  ('895255af-1a8e-4878-8217-d626652b1a45', '/productos/895255af-1a8e-4878-8217-d626652b1a45.webp'), -- Los bocheros CABERNET SAUVIGNON
  ('440a5126-dee8-4ee7-9f5c-d016c1c78429', '/productos/440a5126-dee8-4ee7-9f5c-d016c1c78429.webp'), -- BAG IN BOX Las perdices malbec cabernet
  ('2e41c325-e8de-4f74-b3b6-de91cf4eaf6c', '/productos/2e41c325-e8de-4f74-b3b6-de91cf4eaf6c.webp'), -- Gran enemigo RED BLEND
  ('c45bdfc3-b4f9-42f4-8f15-3c41c7eb507f', '/productos/c45bdfc3-b4f9-42f4-8f15-3c41c7eb507f.webp'), -- Don David MALBEC ESTUCHE
  ('cea1d3ef-7e99-4a3b-9109-636bdca1a255', '/productos/cea1d3ef-7e99-4a3b-9109-636bdca1a255.webp'), -- Jorge Rubio Gran Reserva MALBEC 750ml
  ('af95225a-b86a-40e0-809b-bc02aed9ebce', '/productos/af95225a-b86a-40e0-809b-bc02aed9ebce.webp'), -- Leternitat CABERNET SAUVIGNON RESERVA 2021
  ('715a3946-9dd6-4121-9124-b107778832d9', '/productos/715a3946-9dd6-4121-9124-b107778832d9.webp'), -- Beepure ORGANICO MALBEC
  ('60fa9eeb-2952-47e5-ad99-28016b69830f', '/productos/60fa9eeb-2952-47e5-ad99-28016b69830f.webp'), -- Lorca Poético Cabernet Sauvignon
  ('360b9e6e-0625-4e31-8340-a5fc446a9b79', '/productos/360b9e6e-0625-4e31-8340-a5fc446a9b79.webp'), -- Lorca Poético Malbec
  ('2d5d89c0-cbd1-4c89-8155-0c2254b81083', '/productos/2d5d89c0-cbd1-4c89-8155-0c2254b81083.webp'), -- FC Barcelona CABERNET SAUVIGNON
  ('92fc3cc2-91e3-4b7e-809f-61c58616177d', '/productos/92fc3cc2-91e3-4b7e-809f-61c58616177d.webp'), -- Privado Oasis Sur MALBEC TANNAT
  ('2418a1f8-c34a-4698-a1eb-67320598651a', '/productos/2418a1f8-c34a-4698-a1eb-67320598651a.webp'), -- Sinergia MALBEC ROBLE
  ('576a3c24-c92d-4c64-b5c2-bc478b892210', '/productos/576a3c24-c92d-4c64-b5c2-bc478b892210.webp'), -- VIN BRULÉ
  ('56061f42-6c0f-4f98-922f-f7928edd8dd8', '/productos/56061f42-6c0f-4f98-922f-f7928edd8dd8.webp'), -- Sain Felicien SYRAH
  ('76b1cb94-3396-479c-bbb5-0e0a120a05ac', '/productos/76b1cb94-3396-479c-bbb5-0e0a120a05ac.webp'), -- Celador MALBEC
  ('7c05d67c-21a6-43cc-8a72-704a7d1e018c', '/productos/7c05d67c-21a6-43cc-8a72-704a7d1e018c.webp'), -- Aguijos de Abeja BONARDA
  ('3910c729-b401-4500-94d5-2c0ca845293d', '/productos/3910c729-b401-4500-94d5-2c0ca845293d.webp'), -- Fausto MALBEC
  ('4aff05fd-212c-435e-b161-3b2ad971b72a', '/productos/4aff05fd-212c-435e-b161-3b2ad971b72a.webp'), -- Leternitat MALBEC
  ('21935920-50db-4ea7-aeea-5d2153030442', '/productos/21935920-50db-4ea7-aeea-5d2153030442.webp'), -- Trumpeter Malbec 1.5lts BOTELLA
  ('4bd19af3-c7b0-4a1f-a91a-57be9a051bed', '/productos/4bd19af3-c7b0-4a1f-a91a-57be9a051bed.webp'), -- Jorge Rubio Gran Reserva BLEND
  ('d2232039-fcc4-4ba8-ad47-73562d4b2e09', '/productos/d2232039-fcc4-4ba8-ad47-73562d4b2e09.webp'), -- Los bocheros malbec
  ('2ccdedd4-5643-4542-bfb9-30eb2e51f04a', '/productos/2ccdedd4-5643-4542-bfb9-30eb2e51f04a.webp'), -- Los bocheros red blend
  ('e2f828d2-9ddc-4be5-bfaa-265e4045eea7', '/productos/e2f828d2-9ddc-4be5-bfaa-265e4045eea7.webp'), -- Bag in box las perdices malbec
  ('8b148ac9-af50-4304-a777-0a43d9d6a786', '/productos/8b148ac9-af50-4304-a777-0a43d9d6a786.webp'), -- Simonassi Cabernet Malbec
  ('b3df2ab7-ae5a-41e9-8de0-efd369f684c7', '/productos/b3df2ab7-ae5a-41e9-8de0-efd369f684c7.webp'), -- Fuego negro Malbec
  ('c7c7e17a-aac3-41cd-8752-70272acf1f7f', '/productos/c7c7e17a-aac3-41cd-8752-70272acf1f7f.webp'), -- Punto ar Soleil Malbec
  ('580152b7-4aa9-4f0f-b940-e5ee577c46ae', '/productos/580152b7-4aa9-4f0f-b940-e5ee577c46ae.webp'), -- Punto ar Nuit Malbec
  ('1669134d-2b0e-4c04-9404-ccc29770f1d1', '/productos/1669134d-2b0e-4c04-9404-ccc29770f1d1.webp')  -- Chakana Malbec
) as v(id, url)
where s.id = v.id::uuid
  and s.imagen_url is null;
