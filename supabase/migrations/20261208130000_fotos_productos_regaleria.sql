-- Fotos de producto para la tienda online: regaleria (fotos del dueño).
--
-- 40 SKUs. Las imagenes ya estan en public/productos/<sku_id>.webp, dentro del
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
  ('f3572b16-a757-4806-ac23-985f6658a6e5', '/productos/f3572b16-a757-4806-ac23-985f6658a6e5.webp'), -- Aguijón de Abeja | ESTUCHE Aguijon de Abeja | 1un
  ('ebaad596-8fc1-4386-8d42-9c8b08271ed6', '/productos/ebaad596-8fc1-4386-8d42-9c8b08271ed6.webp'), -- Alambrado | ESTUCHE Alambrado MALBEC | 1un
  ('a72e7171-0a47-4c6f-9be7-8f06471f9c99', '/productos/a72e7171-0a47-4c6f-9be7-8f06471f9c99.webp'), -- Aristides | ESTUCHE Aristides MALBEC | 1un
  ('9cc7542f-3aec-4bcc-85fb-da293ced0745', '/productos/9cc7542f-3aec-4bcc-85fb-da293ced0745.webp'), -- Aristides | ESTUCHE Aristides PARTIDA UNICA | 1un
  ('789ffd61-0fc2-410e-b5eb-37b5f665ea1c', '/productos/789ffd61-0fc2-410e-b5eb-37b5f665ea1c.webp'), -- Moe | Estuche Beercraft 630cc x1 | 100ml
  ('010358dc-bb07-470a-84ae-f674c15fa176', '/productos/010358dc-bb07-470a-84ae-f674c15fa176.webp'), -- Moe | Estuche Beercraft 630cc x2 | 100ml
  ('a8c6b7f6-6baa-439a-ab99-713f7823bb89', '/productos/a8c6b7f6-6baa-439a-ab99-713f7823bb89.webp'), -- Moe | Estuche Beercraft 680cc x1 | 100ml
  ('184d5724-4882-4e48-82f6-10ffe121aac7', '/productos/184d5724-4882-4e48-82f6-10ffe121aac7.webp'), -- Moe | Estuche Beercraft 680cc x2 | 100ml
  ('4cb41307-ad79-4ebf-b304-4d949f6ed4cc', '/productos/4cb41307-ad79-4ebf-b304-4d949f6ed4cc.webp'), -- Bodeguer | ESTUCHE BODEGUER X2 | 1un
  ('c614a81d-5b1a-4b17-89d9-578d12f4999b', '/productos/c614a81d-5b1a-4b17-89d9-578d12f4999b.webp'), -- Branca | ESTUCHE Branca 750 2 vasos 1 mazo | 1un
  ('8d96905f-f794-4d83-bf61-616e5d0bfa42', '/productos/8d96905f-f794-4d83-bf61-616e5d0bfa42.webp'), -- Moe | Estuche Champagne Negro x1 | 100ml
  ('813646a5-4f55-4674-a93c-7c41d80c1990', '/productos/813646a5-4f55-4674-a93c-7c41d80c1990.webp'), -- Moe | Estuche Champagne Negro x2 | 100ml
  ('806d83af-8ebf-4b98-91d7-8dff97dbcb36', '/productos/806d83af-8ebf-4b98-91d7-8dff97dbcb36.webp'), -- Moe | Estuche Champagne Transparente x1 | 100ml
  ('27f1b9d8-0fa0-4ed8-988d-f150358f700a', '/productos/27f1b9d8-0fa0-4ed8-988d-f150358f700a.webp'), -- Moe | Estuche Champagne Transparente x2 | 100ml
  ('f6bf8d49-d604-4de4-a5fe-c4558dea21a7', '/productos/f6bf8d49-d604-4de4-a5fe-c4558dea21a7.webp'), -- Moe | Estuche Chops x2 | 100ml
  ('c27d5c86-15f1-407c-bdc3-18378e92e3aa', '/productos/c27d5c86-15f1-407c-bdc3-18378e92e3aa.webp'), -- Moe | Estuche Chops x4 | 100ml
  ('cb728576-9e7a-47e1-b367-b7c4ea436632', '/productos/cb728576-9e7a-47e1-b367-b7c4ea436632.webp'), -- Moe | Estuche Colibri Negro x1 | 100ml
  ('9281f6bb-c153-45ee-8e84-4eebf8fdf4bc', '/productos/9281f6bb-c153-45ee-8e84-4eebf8fdf4bc.webp'), -- Moe | Estuche Colibri Negro x2 | 100ml
  ('6e1bd63b-4e29-47b7-a20f-9b020d44a07f', '/productos/6e1bd63b-4e29-47b7-a20f-9b020d44a07f.webp'), -- Moe | Estuche Colibri Transparente x1 | 100ml
  ('de7f96fa-e16a-4233-805f-17830aba5a5d', '/productos/de7f96fa-e16a-4233-805f-17830aba5a5d.webp'), -- Moe | Estuche Colibri Transparente x2 | 100ml
  ('c4cdf6ff-c024-4fb5-9657-2a684afcd27b', '/productos/c4cdf6ff-c024-4fb5-9657-2a684afcd27b.webp'), -- Moe | Estuche Fernet Blanco x1 | 100ml
  ('0d2658bb-d9bd-4f87-bc77-26c2c0607707', '/productos/0d2658bb-d9bd-4f87-bc77-26c2c0607707.webp'), -- Moe | Estuche Fernet Blanco x2 | 100ml
  ('32eb8a50-d107-4606-8933-1c56fb63a6c2', '/productos/32eb8a50-d107-4606-8933-1c56fb63a6c2.webp'), -- Branca | ESTUCHE Fernet Branca 750 2 vasos | 1un
  ('7d7dc2e7-29e8-462e-a531-09e234e46a90', '/productos/7d7dc2e7-29e8-462e-a531-09e234e46a90.webp'), -- Moe | Estuche Fernet Negro x1 | 100ml
  ('cb68b561-47fc-4a84-bdce-d9682bae60d5', '/productos/cb68b561-47fc-4a84-bdce-d9682bae60d5.webp'), -- Moe | Estuche Fernet Negro x2 | 100ml
  ('209eba12-295e-4858-a4f4-18dbb3b014ed', '/productos/209eba12-295e-4858-a4f4-18dbb3b014ed.webp'), -- Moe | Estuche Fernet Transparente x1 | 100ml
  ('3693b0d7-0c04-483b-a1b9-bd5a39f3c516', '/productos/3693b0d7-0c04-483b-a1b9-bd5a39f3c516.webp'), -- Moe | Estuche Fernet Transparente x2 | 100ml
  ('13d6a1fc-a5e5-4075-a753-ad7afb3e5932', '/productos/13d6a1fc-a5e5-4075-a753-ad7afb3e5932.webp'), -- Blu Spirito | ESTUCHE GIN BLU LONDON DRY | 1un
  ('1b81e7f6-893d-40ca-99a7-bb527816d36b', '/productos/1b81e7f6-893d-40ca-99a7-bb527816d36b.webp'), -- Moe | Estuche Gin x1 | 100ml
  ('d61e8371-fa25-487f-9fb1-1a6e7f3c227e', '/productos/d61e8371-fa25-487f-9fb1-1a6e7f3c227e.webp'), -- Moe | Estuche Mengus x2 | 100ml
  ('2c2becf0-92a7-47a9-a289-4b72aa4bd32e', '/productos/2c2becf0-92a7-47a9-a289-4b72aa4bd32e.webp'), -- Merle | ESTUCHE MERLE RIVER CITRIV VASO | 1un
  ('37922133-ba2c-46ce-aa9d-074e35a0c3a9', '/productos/37922133-ba2c-46ce-aa9d-074e35a0c3a9.webp'), -- Aristides | Estuche REGALO ARISTIDES 3 Vinos | 1un
  ('d9ea7c43-ddd5-4640-aa9c-0744534bc0ac', '/productos/d9ea7c43-ddd5-4640-aa9c-0744534bc0ac.webp'), -- Moe | Estuche Strix Negro x2 | 100ml
  ('5c1f1c11-c9ce-4aa3-b1d3-26de56c81015', '/productos/5c1f1c11-c9ce-4aa3-b1d3-26de56c81015.webp'), -- Moe | Estuche Strix Transparente x2 | 100ml
  ('a703b4b0-4b8f-45ee-9b09-3b045f754b39', '/productos/a703b4b0-4b8f-45ee-9b09-3b045f754b39.webp'), -- Moe | Estuche Whisky x2 | 100ml
  ('76c3d1ad-72f7-4756-ae6e-0315b83a0915', '/productos/76c3d1ad-72f7-4756-ae6e-0315b83a0915.webp'), -- Adobe | Gran Siesta ADOBE | 1un
  ('cca550e7-27ff-42d2-8d50-4563211e5b48', '/productos/cca550e7-27ff-42d2-8d50-4563211e5b48.webp'), -- Moe | Petaca 7oz | 100ml
  ('dd383518-6825-425d-a14f-df0880980c2f', '/productos/dd383518-6825-425d-a14f-df0880980c2f.webp'), -- Moe | Petaca 8oz | 100ml
  ('f0994b1a-0372-4257-a2b3-5557614ff60c', '/productos/f0994b1a-0372-4257-a2b3-5557614ff60c.webp'), -- The Mula | Set 3 vasos THE MULA | 1un
  ('729c2829-5009-4948-b719-ba7378d91df2', '/productos/729c2829-5009-4948-b719-ba7378d91df2.webp')  -- Argentina Wild | Vaso Argentina Wild Gin | 1un
) as v(id, url)
where s.id = v.id::uuid
  and s.imagen_url is null;
