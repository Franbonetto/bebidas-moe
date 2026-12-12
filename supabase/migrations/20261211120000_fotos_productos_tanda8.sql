-- Fotos de producto para la tienda online: aperitivos, cervezas, cuchillos,
-- espumantes, fernet, fiambres y quesos, gaseosas, gin y licores.
--
-- 64 SKUs. Las imagenes ya estan en public/productos/<sku_id>.webp, dentro del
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
  ('552114ff-a332-4289-8616-f5395dd7e351', '/productos/552114ff-a332-4289-8616-f5395dd7e351.webp'), -- Punte mes | Punte mes | 750ml
  ('61b99808-d57e-4e7b-8cb9-0608818e37a1', '/productos/61b99808-d57e-4e7b-8cb9-0608818e37a1.webp'), -- Rosato Tonico | Rosato Tonico | 750ml
  ('2ee38c5a-2fb8-4953-a07f-a3eeb304688f', '/productos/2ee38c5a-2fb8-4953-a07f-a3eeb304688f.webp'), -- Gancia | Gancia RED BITTER | 750ml
  ('9a25ce0d-e838-45ab-9608-1c0157b97d4c', '/productos/9a25ce0d-e838-45ab-9608-1c0157b97d4c.webp'), -- American Club | American Club | 750ml
  ('8d583218-68a4-411e-b653-d57432d103c0', '/productos/8d583218-68a4-411e-b653-d57432d103c0.webp'), -- Cheverry | Cheverry AAA | 473ml
  ('4b3fc094-57be-4bf8-910e-58d95773494d', '/productos/4b3fc094-57be-4bf8-910e-58d95773494d.webp'), -- Golden Drak | Golden drak smoked | 330ml
  ('303591d9-2636-4243-91f3-86b69d4d1322', '/productos/303591d9-2636-4243-91f3-86b69d4d1322.webp'), -- pampa | Pampa Ipa | 473ml
  ('fde87286-b47c-4bba-a6b0-044860cd74c9', '/productos/fde87286-b47c-4bba-a6b0-044860cd74c9.webp'), -- Playita | Playita LAGER | 473ml
  ('582cf40a-6fb0-4b65-a767-23f91493214a', '/productos/582cf40a-6fb0-4b65-a767-23f91493214a.webp'), -- The Mula | The Mula Apa | 1000ml
  ('96b7b3e5-bd5a-414c-b9b6-ab8ca9ce976b', '/productos/96b7b3e5-bd5a-414c-b9b6-ab8ca9ce976b.webp'), -- The Mula | The Mula Clásica Scotch | 1000ml
  ('5766e3dd-172b-444f-98c3-1d1d4624ba68', '/productos/5766e3dd-172b-444f-98c3-1d1d4624ba68.webp'), -- Corona | Corona 0.0 330cc | 330ml
  ('b01bb4e9-b671-4bbb-ad56-06395b5f95dc', '/productos/b01bb4e9-b671-4bbb-ad56-06395b5f95dc.webp'), -- Stella Artois | Stella Artois Sin Alcohol | 330ml
  ('9b2de25f-bf11-4b90-9b19-5fa0c0365a27', '/productos/9b2de25f-bf11-4b90-9b19-5fa0c0365a27.webp'), -- Moe | Cuchillo Aspa de Ciervo 16cm | 1un
  ('2f29c7e6-5c66-4812-bb9d-7e17ca22b99f', '/productos/2f29c7e6-5c66-4812-bb9d-7e17ca22b99f.webp'), -- Moe | Cuchillo Aspa de Ciervo 18cm | 1un
  ('da683bb1-3e4d-42e7-927a-c18e1377da29', '/productos/da683bb1-3e4d-42e7-927a-c18e1377da29.webp'), -- Moe | Cuchillo Aspa de Cievo 20cm | 1un
  ('3bdf64cc-917c-454d-bf68-ca621ead444d', '/productos/3bdf64cc-917c-454d-bf68-ca621ead444d.webp'), -- Nieto Senetiner | Nieto Senetiner BRUT NATURE | 750ml
  ('c503c11e-2fb7-4d2e-b1d9-71c688db5dc1', '/productos/c503c11e-2fb7-4d2e-b1d9-71c688db5dc1.webp'), -- Branca | Miniatura Fernet Branca | 5ml
  ('14142378-85ac-4e88-a646-64e2c6586e8f', '/productos/14142378-85ac-4e88-a646-64e2c6586e8f.webp'), -- Cagnoli | Bondiola Cagnoli | 300ml
  ('1f29dc88-c3cc-4bfd-9ca1-893d5a847388', '/productos/1f29dc88-c3cc-4bfd-9ca1-893d5a847388.webp'), -- Cagnoli | Cagnoli Picado Fino | 200g
  ('25d276ca-3654-4568-95be-59c5876ee149', '/productos/25d276ca-3654-4568-95be-59c5876ee149.webp'), -- Cagnoli | Cagnoli Picado Grueso | 200ml
  ('8e8d9310-fe7e-4604-9a72-1bb3d1c30a7c', '/productos/8e8d9310-fe7e-4604-9a72-1bb3d1c30a7c.webp'), -- Cagnoli | Fuet Cagnoli Punto Justo Clasico | 150g
  ('7f1e8f7d-888e-45e1-9de1-931734351195', '/productos/7f1e8f7d-888e-45e1-9de1-931734351195.webp'), -- Cagnoli | Lomo Cagnoli | 300g
  ('eafe3bdb-8a97-460c-b41e-ed563f4362c5', '/productos/eafe3bdb-8a97-460c-b41e-ed563f4362c5.webp'), -- Cagnoli | Mortadela Cagnoli | 300g
  ('4a7538d1-7ab4-4587-836b-63b8adf05d21', '/productos/4a7538d1-7ab4-4587-836b-63b8adf05d21.webp'), -- Chacra | Jamón Cocido CHACRA | 100ml
  ('2a1ad8cf-2a23-4444-a4f9-66044184cf5b', '/productos/2a1ad8cf-2a23-4444-a4f9-66044184cf5b.webp'), -- La casona | Leberwurst Clásico | 200g
  ('ea4d86fc-adb0-4e69-9dfd-161949e72b2b', '/productos/ea4d86fc-adb0-4e69-9dfd-161949e72b2b.webp'), -- La casona | Leberwurst Finas Hiervas | 200g
  ('efee1b5b-b5c5-4d1f-b185-2ef02891d34d', '/productos/efee1b5b-b5c5-4d1f-b185-2ef02891d34d.webp'), -- La casona | Salamin Picado Fino LA CASONA | 180g
  ('9c91c6b5-398f-491b-b354-8a2cda148131', '/productos/9c91c6b5-398f-491b-b354-8a2cda148131.webp'), -- Los Lube | Provoleta | 100g
  ('64e0fd79-98d4-4613-acbc-27c08a67481e', '/productos/64e0fd79-98d4-4613-acbc-27c08a67481e.webp'), -- Los Lube | Queso Gouda | 100g
  ('e6589dc1-e9d3-4474-9bb9-73a5be247d1c', '/productos/e6589dc1-e9d3-4474-9bb9-73a5be247d1c.webp'), -- Los Lube | Queso Reggianito | 100g
  ('24fceaa1-fba4-453b-8b07-9bfaf362de0c', '/productos/24fceaa1-fba4-453b-8b07-9bfaf362de0c.webp'), -- Los Lube | Queso Sardo | 100g
  ('c6086836-4b8c-4dac-856e-d24a12cea626', '/productos/c6086836-4b8c-4dac-856e-d24a12cea626.webp'), -- Cagnoli | Mortadela pistacho cagnoli | 250g
  ('64ab6ab5-8a21-4821-a8ec-ea135f5c60f8', '/productos/64ab6ab5-8a21-4821-a8ec-ea135f5c60f8.webp'), -- Chacra | Fiambre de Cerdo Cocido CHACRA | 100ml
  ('4ef33989-f917-462a-9691-c8878e485f2e', '/productos/4ef33989-f917-462a-9691-c8878e485f2e.webp'), -- Chacra | Salamin Picado Grueso CHACRA | 40g
  ('a557421a-ee7d-4936-80c4-40ad079e8c38', '/productos/a557421a-ee7d-4936-80c4-40ad079e8c38.webp'), -- Cagnoli | Fuet Punto Justo Serrano | 150g
  ('e0c56c5c-7f8e-4b08-8734-d060bc76dcd6', '/productos/e0c56c5c-7f8e-4b08-8734-d060bc76dcd6.webp'), -- Los Lube | Queso Saborizado | 100g
  ('3f0ec343-90a3-4ec2-b0f6-ddb9c79442d3', '/productos/3f0ec343-90a3-4ec2-b0f6-ddb9c79442d3.webp'), -- Ivess | Agua Mineral Ivess x12 | 500ml
  ('434bae1b-e7cd-4424-a54d-b7099e0a7557', '/productos/434bae1b-e7cd-4424-a54d-b7099e0a7557.webp'), -- Red Bull | Red Bull PACK x4 250ml | 250ml
  ('6193253a-1e5b-49ae-b489-e01c0c3ed3e0', '/productos/6193253a-1e5b-49ae-b489-e01c0c3ed3e0.webp'), -- Coca-Cola | Coca Cola 220 | 220ml
  ('3b154c05-e435-4245-a41e-9e99b357be47', '/productos/3b154c05-e435-4245-a41e-9e99b357be47.webp'), -- Ivess | ivess 1.5 pack x6 | 1500ml
  ('e7c4389a-7a09-47b5-ae4d-d8a7bfed8de7', '/productos/e7c4389a-7a09-47b5-ae4d-d8a7bfed8de7.webp'), -- Schweppes | Schweppes pomelo 500 | 500ml
  ('192eb390-4e4b-4757-a4ff-116c714fccbe', '/productos/192eb390-4e4b-4757-a4ff-116c714fccbe.webp'), -- Bosque | Bosque | 750ml
  ('bc530326-33ad-4a04-8dea-7f1387b2507a', '/productos/bc530326-33ad-4a04-8dea-7f1387b2507a.webp'), -- Llave | Llave ginebra | 200ml
  ('55d6e70c-146d-4931-96ba-9ab87651c24a', '/productos/55d6e70c-146d-4931-96ba-9ab87651c24a.webp'), -- Bulldog | Bulldog | 1un
  ('fab06ba5-93e2-4985-b3ba-a754e3ea2983', '/productos/fab06ba5-93e2-4985-b3ba-a754e3ea2983.webp'), -- Hendrick's | Hendricks | 700ml
  ('69e56de5-3bcf-41ee-b020-f58b748dae36', '/productos/69e56de5-3bcf-41ee-b020-f58b748dae36.webp'), -- Heredero | Heredero Lemon & Ginger | 750ml
  ('bba1c987-73fa-4d6f-bb96-5580392c281c', '/productos/bba1c987-73fa-4d6f-bb96-5580392c281c.webp'), -- Heredero | Heredero London Dry | 750ml
  ('50d70d48-b9db-4da4-be07-e5321d411c46', '/productos/50d70d48-b9db-4da4-be07-e5321d411c46.webp'), -- Joplin | Joplin | 750ml
  ('6a12f134-e139-4441-8616-56f3e0b2a762', '/productos/6a12f134-e139-4441-8616-56f3e0b2a762.webp'), -- Le Tribute | Le Tribute | 700ml
  ('badfe506-74d3-4b9b-93c5-de1005a992e4', '/productos/badfe506-74d3-4b9b-93c5-de1005a992e4.webp'), -- Le Tribute | Le tribute DURANGO | 700ml
  ('01300d45-bdae-4a48-8bae-f3ae95315e7e', '/productos/01300d45-bdae-4a48-8bae-f3ae95315e7e.webp'), -- Monkey | Monkey | 500ml
  ('2057097b-b522-4d29-8eea-5dbb3f5f4cc2', '/productos/2057097b-b522-4d29-8eea-5dbb3f5f4cc2.webp'), -- Pastizal | Pastizal Contemporáneo | 375ml
  ('2e638929-9146-42f7-808e-82d232022285', '/productos/2e638929-9146-42f7-808e-82d232022285.webp'), -- Sur | Sur gin botellin 500ml | 500ml
  ('49967e3a-03f6-41f0-8e65-66d2bcc4310c', '/productos/49967e3a-03f6-41f0-8e65-66d2bcc4310c.webp'), -- Terrier | BAG IN BOX Terrier Citric | 2l
  ('ad0ac8e3-8096-440e-8d13-f09a9d437f1d', '/productos/ad0ac8e3-8096-440e-8d13-f09a9d437f1d.webp'), -- Holdmoser | Holdmoser | 710ml
  ('31161a37-ac28-43dc-99ba-11e9f12385a9', '/productos/31161a37-ac28-43dc-99ba-11e9f12385a9.webp'), -- La Scala | La Scala Limoncello CREMA | 750ml
  ('2569f649-a42b-4d94-be41-21a1ebce745f', '/productos/2569f649-a42b-4d94-be41-21a1ebce745f.webp'), -- Mariposa | Mariposa | 750ml
  ('3218e095-b60f-49ef-8df6-324fe3760ee0', '/productos/3218e095-b60f-49ef-8df6-324fe3760ee0.webp'), -- Tambo | Tambo DDL | 750ml
  ('3f37e1d5-2cd6-4f23-842c-00e9a3d3b1f4', '/productos/3f37e1d5-2cd6-4f23-842c-00e9a3d3b1f4.webp'), -- Alexander | Alex Grappa Bianca | 700ml
  ('f76d3387-584a-4008-b8ed-6e79fdc104c4', '/productos/f76d3387-584a-4008-b8ed-6e79fdc104c4.webp'), -- Bar pubs | Bar pubs BLUE CURACAO | 1l
  ('ec424c4e-441a-48ff-964f-23133fa6f07f', '/productos/ec424c4e-441a-48ff-964f-23133fa6f07f.webp'), -- La Scala | La Scala CORAZON NEGRO | 750ml
  ('626c92e3-c895-4e25-87e1-ae2bb9fb7a67', '/productos/626c92e3-c895-4e25-87e1-ae2bb9fb7a67.webp'), -- La Scala | La Scala Licor Choco | 750ml
  ('0802ebed-9452-4176-93e6-968370d1eea9', '/productos/0802ebed-9452-4176-93e6-968370d1eea9.webp'), -- La tou turne | La tou turne VERDE | 750ml
  ('8330162b-ad21-465e-b242-8af734df04f0', '/productos/8330162b-ad21-465e-b242-8af734df04f0.webp')  -- Merle | Aperitif Merle Pistacho | 750ml
) as v(id, url)
where s.id = v.id::uuid
  and s.imagen_url is null;
