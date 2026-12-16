-- Fotos de producto para la tienda online: tanda 11, categoria Snacks.
--
-- 35 SKUs. Las imagenes ya estan en public/productos/<sku_id>.webp, dentro del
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
  ('80344187-eaf2-4c33-bdd3-58ca09ac81f6', '/productos/80344187-eaf2-4c33-bdd3-58ca09ac81f6.webp'), -- Mani Saborizado
  ('04dbb581-cc05-4ae1-9d80-3c10b2939154', '/productos/04dbb581-cc05-4ae1-9d80-3c10b2939154.webp'), -- Nueces
  ('95597880-4e3c-4add-8bf3-22d62530954d', '/productos/95597880-4e3c-4add-8bf3-22d62530954d.webp'), -- Dátiles
  ('4232d1c6-3ccc-4598-92e7-22bf6b0911e8', '/productos/4232d1c6-3ccc-4598-92e7-22bf6b0911e8.webp'), -- Pep
  ('0312799a-8c63-41b1-b3d8-76de17caa7c1', '/productos/0312799a-8c63-41b1-b3d8-76de17caa7c1.webp'), -- Lona playera BRAHMA + 6 latas
  ('9c2e5c3f-caa6-4f43-8cf9-a93d8c322c0c', '/productos/9c2e5c3f-caa6-4f43-8cf9-a93d8c322c0c.webp'), -- Mani Cáscara
  ('ca1a81a8-f424-4f4f-aed6-316d84b26fd4', '/productos/ca1a81a8-f424-4f4f-aed6-316d84b26fd4.webp'), -- Chips de Banana
  ('99c9258b-9810-4bf8-a792-6d12d4efd730', '/productos/99c9258b-9810-4bf8-a792-6d12d4efd730.webp'), -- Mix Caribe sin Maní
  ('5d6558b1-d8d2-45a2-95ac-b658c05eceef', '/productos/5d6558b1-d8d2-45a2-95ac-b658c05eceef.webp'), -- Arándanos Frutos secos
  ('e5255bb8-d8a4-4ab3-a1f7-9f93da845773', '/productos/e5255bb8-d8a4-4ab3-a1f7-9f93da845773.webp'), -- Castañas Cajú
  ('5644fa8a-8321-4321-bbda-6b02dbe0d670', '/productos/5644fa8a-8321-4321-bbda-6b02dbe0d670.webp'), -- Almendras
  ('91ddc8e7-89e4-4771-b79b-2d0c2a41e480', '/productos/91ddc8e7-89e4-4771-b79b-2d0c2a41e480.webp'), -- Mix Energético
  ('b5df7d1c-4324-4a36-aa26-0089af9f96a1', '/productos/b5df7d1c-4324-4a36-aa26-0089af9f96a1.webp'), -- Mix Premium
  ('6fda5d04-2beb-483c-acf0-252e7be35452', '/productos/6fda5d04-2beb-483c-acf0-252e7be35452.webp'), -- Mix Happy
  ('11bfe996-881c-4e72-ac37-002ad5f67618', '/productos/11bfe996-881c-4e72-ac37-002ad5f67618.webp'), -- Maní Mix Cervecero
  ('61e4c9bb-981e-4430-b253-6ceaa3c9a305', '/productos/61e4c9bb-981e-4430-b253-6ceaa3c9a305.webp'), -- Cheetos Ondulados Ketchup
  ('09576d26-cf4c-4cba-a7f1-7ff2b568153b', '/productos/09576d26-cf4c-4cba-a7f1-7ff2b568153b.webp'), -- Beer Pong Previa
  ('9ad543b4-27c8-4b61-a712-27f74ffcd973', '/productos/9ad543b4-27c8-4b61-a712-27f74ffcd973.webp'), -- Pate de trucha c/ alpacarras
  ('ec2ffa47-2e5b-473e-a43a-e104ac7809d2', '/productos/ec2ffa47-2e5b-473e-a43a-e104ac7809d2.webp'), -- Pringles QUESO
  ('bc896c9b-2856-4d67-ba5d-e54a80066329', '/productos/bc896c9b-2856-4d67-ba5d-e54a80066329.webp'), -- Pistachos Salados GRANDES
  ('8b79dbd1-1d67-4fbe-b894-f6f6fe846226', '/productos/8b79dbd1-1d67-4fbe-b894-f6f6fe846226.webp'), -- Set 4 Vasos Palermo
  ('28a4fb6e-b646-4f86-bdcd-2a02711cb45d', '/productos/28a4fb6e-b646-4f86-bdcd-2a02711cb45d.webp'), -- Pistachos Salados CHICOS
  ('ad62c7f3-ea89-4f7c-80cf-7cd321c4bd3a', '/productos/ad62c7f3-ea89-4f7c-80cf-7cd321c4bd3a.webp'), -- Pasas de Uva Rubias
  ('a288cca3-e5ec-4ffb-911d-b453d3d80b5e', '/productos/a288cca3-e5ec-4ffb-911d-b453d3d80b5e.webp'), -- Pasas de Uva Morenas
  ('d78512d0-143b-4923-bffc-c56af12a3310', '/productos/d78512d0-143b-4923-bffc-c56af12a3310.webp'), -- Picante Ahumado MERKEN
  ('ddcca408-e11a-49a0-b166-8e194d011c52', '/productos/ddcca408-e11a-49a0-b166-8e194d011c52.webp'), -- Aceitunas Verdes en salmuera
  ('71e3da15-950e-400c-86d5-ca311735fda5', '/productos/71e3da15-950e-400c-86d5-ca311735fda5.webp'), -- 3D ORIGINAL
  ('3d48e9f7-44b9-4f1f-bf4a-edfdad7e1d67', '/productos/3d48e9f7-44b9-4f1f-bf4a-edfdad7e1d67.webp'), -- Cheetos ONDULADOS
  ('a1951c88-0402-45c3-a170-7e96c332d438', '/productos/a1951c88-0402-45c3-a170-7e96c332d438.webp'), -- Lays CAPRESE
  ('75d6ef79-0fed-41d5-878c-b4590fae38a8', '/productos/75d6ef79-0fed-41d5-878c-b4590fae38a8.webp'), -- ESTUCHE Botanicos cocteleria
  ('c7564321-fc3c-49a9-b9f2-95f5031604fc', '/productos/c7564321-fc3c-49a9-b9f2-95f5031604fc.webp'), -- Aceitunas en rodajas BORDI
  ('7a517ce9-9944-44a1-a44f-0fc4846a8a59', '/productos/7a517ce9-9944-44a1-a44f-0fc4846a8a59.webp'), -- kiwi
  ('a246eca4-8f4d-4562-9074-cf690e42b5d8', '/productos/a246eca4-8f4d-4562-9074-cf690e42b5d8.webp'), -- Mani Pelado sin Sal
  ('7f50be0e-103f-425a-8a93-20b8384085b6', '/productos/7f50be0e-103f-425a-8a93-20b8384085b6.webp'), -- Maní Pelado con Sal
  ('31e81177-9542-4ef7-b638-0dea65b37e14', '/productos/31e81177-9542-4ef7-b638-0dea65b37e14.webp')  -- Mix frutos secos sin mani
) as v(id, url)
where s.id = v.id::uuid
  and s.imagen_url is null;
