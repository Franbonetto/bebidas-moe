-- Fotos de producto para la tienda online: tanda 2 (siguientes ~90 productos mas vendidos sin foto, mas los packs que reutilizan la foto de su unidad).
--
-- 159 SKUs. Las imagenes ya estan en public/productos/<sku_id>.webp, dentro del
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
  ('626f5d52-ea2b-4333-8938-27208abd44c4', '/productos/626f5d52-ea2b-4333-8938-27208abd44c4.webp'), -- Heineken | Heineken litro | 1000ml
  ('38d021b2-1185-475f-a502-4bfe32ec3019', '/productos/38d021b2-1185-475f-a502-4bfe32ec3019.webp'), -- Imperial | Imperial Ipa litro | 1000ml
  ('8adcff24-95b3-4e85-bd11-ca8fbbff2d8a', '/productos/8adcff24-95b3-4e85-bd11-ca8fbbff2d8a.webp'), -- Imperial | Imperial Golden litro | 1000ml
  ('6e5ad40c-6b0e-48d0-88dd-aa96a79282de', '/productos/6e5ad40c-6b0e-48d0-88dd-aa96a79282de.webp'), -- Stella Artois | Stella Artois | 1000ml
  ('19e6bbe7-cd98-4078-b836-f4df3863248f', '/productos/19e6bbe7-cd98-4078-b836-f4df3863248f.webp'), -- Brahma | Brahma RETORNABLE | 1000ml
  ('8415a798-9bb8-4cf0-9343-638407605685', '/productos/8415a798-9bb8-4cf0-9343-638407605685.webp'), -- Andes | Andes IPA RETORNABLE | 1l
  ('7e39f373-3b49-49e4-8b58-88959819703e', '/productos/7e39f373-3b49-49e4-8b58-88959819703e.webp'), -- Imperial | Imperial LAGER RETORNABLE | 1l
  ('3fd1f642-683b-4966-8ae5-81e1d99bfe65', '/productos/3fd1f642-683b-4966-8ae5-81e1d99bfe65.webp'), -- Sprite | Sprite RETORNABLE 2L | 2l
  ('24c68bdc-9b47-4721-8b74-550bc49e2a95', '/productos/24c68bdc-9b47-4721-8b74-550bc49e2a95.webp'), -- Coca-Cola | Coca Cola RETORNABLE 2L | 2l
  ('1f304131-64c2-4ff1-b5cd-f74bf3d99bce', '/productos/1f304131-64c2-4ff1-b5cd-f74bf3d99bce.webp'), -- Grolsch | Grolsch RETORNABLE | 925ml
  ('0626f51c-6372-43d5-97a3-608b58342bab', '/productos/0626f51c-6372-43d5-97a3-608b58342bab.webp'), -- Coca-Cola | Coca Cola VIDRIO RETORNABLE | 1.25l
  ('0cd20cac-8439-4476-8aa1-0b14a38390cb', '/productos/0cd20cac-8439-4476-8aa1-0b14a38390cb.webp'), -- Ferus | Ferus cabernet franc | 750ml
  ('5b228fa0-3e84-4a50-9c90-5d495ae1594c', '/productos/5b228fa0-3e84-4a50-9c90-5d495ae1594c.webp'), -- Tonel 14 | Tonel 14 CABERNET SAUVIGNON | 750ml
  ('6192e725-eb9d-4043-8969-3f0ef2de51e8', '/productos/6192e725-eb9d-4043-8969-3f0ef2de51e8.webp'), -- Red Bull | Red Bull | 250ml
  ('6a58e8c8-8552-4ec0-a7af-7a3f0ea5bf1c', '/productos/6a58e8c8-8552-4ec0-a7af-7a3f0ea5bf1c.webp'), -- Dilema | Dilema Blanco Dulce | 750ml
  ('6eaa4eef-4a41-4bc4-b0e7-a434bd7a0a27', '/productos/6eaa4eef-4a41-4bc4-b0e7-a434bd7a0a27.webp'), -- Trumpeter | Trumpeter Sauvignon Blanc | 750ml
  ('98616b39-7f6d-4595-bc65-b542c4d975a2', '/productos/98616b39-7f6d-4595-bc65-b542c4d975a2.webp'), -- DV Catena | DV Catena Malbec Malbec 2024 | 750ml
  ('a531e8fa-f09e-44c5-ab47-08cdd71738ff', '/productos/a531e8fa-f09e-44c5-ab47-08cdd71738ff.webp'), -- Alamos | Alamos MALBEC | 750ml
  ('b62a9ee6-e770-46c0-90a6-b93e511761fd', '/productos/b62a9ee6-e770-46c0-90a6-b93e511761fd.webp'), -- Saint Felicien | Sain Felicien MALBEC | 750ml
  ('da58a22d-6bdf-4e5c-98cd-54322edf81ab', '/productos/da58a22d-6bdf-4e5c-98cd-54322edf81ab.webp'), -- Peroni | Peroni Porron | 330ml
  ('f3aede39-964f-4a1b-9084-29d45f2d50fc', '/productos/f3aede39-964f-4a1b-9084-29d45f2d50fc.webp'), -- Cepita | Cepita botella | 1.5l
  ('cdd8eb43-db1f-43dc-81be-78d6b30b34f6', '/productos/cdd8eb43-db1f-43dc-81be-78d6b30b34f6.webp'), -- Lay's | Lays CLASICAS | 1un
  ('f2be05e6-e29b-4bf6-ba0a-f1a868fe1232', '/productos/f2be05e6-e29b-4bf6-ba0a-f1a868fe1232.webp'), -- Aquarius | Aquarius POMELO | 1.5l
  ('1c37095e-f166-46e8-8dbd-964bd78114a5', '/productos/1c37095e-f166-46e8-8dbd-964bd78114a5.webp'), -- Salentein | Salentein Reserva Malbec | 750ml
  ('31bde19d-754f-4d59-8f03-065a99998910', '/productos/31bde19d-754f-4d59-8f03-065a99998910.webp'), -- Stella Artois | Stella 330ml | 330ml
  ('41049eb7-b02f-4a64-a446-8784fc2a2936', '/productos/41049eb7-b02f-4a64-a446-8784fc2a2936.webp'), -- Emilia | Emilia Dulce Natural | 750ml
  ('8976b519-637f-4916-b23b-06dbb04a39b3', '/productos/8976b519-637f-4916-b23b-06dbb04a39b3.webp'), -- Las Perdices | Partridge MALBEC | 750ml
  ('9b3b6d2d-4767-47e3-bb44-b3d7cf930a2d', '/productos/9b3b6d2d-4767-47e3-bb44-b3d7cf930a2d.webp'), -- Santa Julia | Santa Julia TINTO DULCE | 750ml
  ('a5ac9559-8c77-4c08-b8fa-4b101a52d81e', '/productos/a5ac9559-8c77-4c08-b8fa-4b101a52d81e.webp'), -- Del Valle | Del Valle Gold | 750ml
  ('afb779ba-cb0b-4500-b8f8-f8d84f06632b', '/productos/afb779ba-cb0b-4500-b8f8-f8d84f06632b.webp'), -- Clos de los siete | Clos de los siete | 750ml
  ('de662aba-fdb3-4a9a-9e4d-4fb859b9f2a8', '/productos/de662aba-fdb3-4a9a-9e4d-4fb859b9f2a8.webp'), -- Emilia | Emilia MALBEC | 750ml
  ('e129f344-4739-45ec-9b65-de4293565569', '/productos/e129f344-4739-45ec-9b65-de4293565569.webp'), -- Carpano | Carpano | 950ml
  ('038dc584-c64b-436d-a9d6-e740ba706b6b', '/productos/038dc584-c64b-436d-a9d6-e740ba706b6b.webp'), -- Cunnington | Cunnington pomelo | 2.25l
  ('07eb9440-645f-4ce3-9c15-8f8b4a80d92c', '/productos/07eb9440-645f-4ce3-9c15-8f8b4a80d92c.webp'), -- Monster | Monster ULTRA | 473ml
  ('1605b91e-a71d-4ed2-ad4e-e65986879100', '/productos/1605b91e-a71d-4ed2-ad4e-e65986879100.webp'), -- Smirnoff | Smirnoff RASPBERRY | 700ml
  ('20b6c98f-7ffc-44eb-8c2b-c990829bd84f', '/productos/20b6c98f-7ffc-44eb-8c2b-c990829bd84f.webp'), -- Patagonia | Patagonia 24.7 | 473ml
  ('43b00f9e-ece3-4c95-a239-a8d2d0bc7546', '/productos/43b00f9e-ece3-4c95-a239-a8d2d0bc7546.webp'), -- Pájaros Argentinos | Pajaros argentinos MALBEC | 750ml
  ('52b88bd9-befa-44a3-b444-8613b07b7adb', '/productos/52b88bd9-befa-44a3-b444-8613b07b7adb.webp'), -- Patagonia | Patagonia Vera Ipa 710cc | 710ml
  ('86160899-944b-4456-b40d-943ea4e52d17', '/productos/86160899-944b-4456-b40d-943ea4e52d17.webp'), -- Heineken | Heineken Sin Alcohol 473 | 473ml
  ('8660c006-b374-45ea-9811-f4d1565d674a', '/productos/8660c006-b374-45ea-9811-f4d1565d674a.webp'), -- Budweiser | Budweiser | 1000ml
  ('9476766e-cace-4fd4-88d6-837d7f93ec88', '/productos/9476766e-cace-4fd4-88d6-837d7f93ec88.webp'), -- Monster | Monster Ultra Peachy Keen | 473ml
  ('98397bfe-0527-48ea-8262-b16bb3788744', '/productos/98397bfe-0527-48ea-8262-b16bb3788744.webp'), -- Speed | Speed tropical | 473ml
  ('cc1a2831-2384-40cd-a67c-f4f07943d97c', '/productos/cc1a2831-2384-40cd-a67c-f4f07943d97c.webp'), -- Jorge Rubio | Privado RESERVA MALBEC | 750ml
  ('f754ff31-5094-430b-ba5e-191a90ef8e0a', '/productos/f754ff31-5094-430b-ba5e-191a90ef8e0a.webp'), -- Ferus | Ferus malbec | 750ml
  ('0803b216-8821-4d1d-9b09-732cec657ef9', '/productos/0803b216-8821-4d1d-9b09-732cec657ef9.webp'), -- The Mula | The Mula CITRAMANGO Botellin 500 | 500ml
  ('0d64f086-9de5-4c6c-bbbf-763c85829e34', '/productos/0d64f086-9de5-4c6c-bbbf-763c85829e34.webp'), -- The Mula | The mula Porter | 1000ml
  ('523f41cb-0e8a-4da2-a450-fab6e0119017', '/productos/523f41cb-0e8a-4da2-a450-fab6e0119017.webp'), -- Amargo Obrero | Amargo Obrero | 950ml
  ('7f1c7b8f-69d0-4995-9c8d-814e176d24c7', '/productos/7f1c7b8f-69d0-4995-9c8d-814e176d24c7.webp'), -- Doritos | Doritos QUESO | 77g
  ('8c52c20c-3899-4b85-9a33-11a3d0b75351', '/productos/8c52c20c-3899-4b85-9a33-11a3d0b75351.webp'), -- Salentein | Salentein Malbec Petit Verdot | 750ml
  ('bae7f872-68d3-473b-accf-dcbfef6a1407', '/productos/bae7f872-68d3-473b-accf-dcbfef6a1407.webp'), -- 777 | Fernet 777 | 750ml
  ('017b0fd6-b28a-4dda-add5-97cfbb8ff7a5', '/productos/017b0fd6-b28a-4dda-add5-97cfbb8ff7a5.webp'), -- 1882 | Fernet 1882 | 750ml
  ('0b94f2e0-4c42-4cee-bd0a-fef2a4facd4e', '/productos/0b94f2e0-4c42-4cee-bd0a-fef2a4facd4e.webp'), -- Tucumán | Tucumen cabernet Sauvignon | 750ml
  ('44b0db9f-a4d5-465c-b354-25fea740df5b', '/productos/44b0db9f-a4d5-465c-b354-25fea740df5b.webp'), -- Coca-Cola | Coca Cola vidrio 237 | 237ml
  ('4bedbe11-7e8c-4ea9-a7c1-5c5690093a3e', '/productos/4bedbe11-7e8c-4ea9-a7c1-5c5690093a3e.webp'), -- Aquarius | Aquarius pomelo 2.25 | 2.25l
  ('764eab8d-e839-46b2-ba08-c72e02e4066e', '/productos/764eab8d-e839-46b2-ba08-c72e02e4066e.webp'), -- Bonaqua | Soda BONAQUA | 1.5l
  ('7e07e64c-6281-4cc3-95df-51b349f45c73', '/productos/7e07e64c-6281-4cc3-95df-51b349f45c73.webp'), -- Marlo | Marlo Blanco Dulce | 750ml
  ('d400649a-4d6a-444e-b5eb-4449fbfc13ed', '/productos/d400649a-4d6a-444e-b5eb-4449fbfc13ed.webp'), -- bermejo | Mas loco que una cabra frutos rojos | 750ml
  ('e71617e2-661b-43c3-b0db-e38e542133a8', '/productos/e71617e2-661b-43c3-b0db-e38e542133a8.webp'), -- The Mula | The Mula MADAGASCAR BOTELLIN 500 | 500ml
  ('0caaa8f7-ca11-4fa6-a38c-8ce60a161009', '/productos/0caaa8f7-ca11-4fa6-a38c-8ce60a161009.webp'), -- Aquarius | Aquarius Manzana | 1500ml
  ('2564c423-8d22-4dce-8600-9e961b347f92', '/productos/2564c423-8d22-4dce-8600-9e961b347f92.webp'), -- Skyy | Skyy COSMIC | 700ml
  ('2eafe828-e26d-4ad6-90bb-33bd0c55688f', '/productos/2eafe828-e26d-4ad6-90bb-33bd0c55688f.webp'), -- Patagonia | Patagonia Vera Ipa | 473ml
  ('31385725-af02-4ad7-8969-13aa773d61c6', '/productos/31385725-af02-4ad7-8969-13aa773d61c6.webp'), -- Bonaqua | Agua Bonaqua sin gas | 500ml
  ('3da86ca8-353d-4269-99eb-690abd2db8d8', '/productos/3da86ca8-353d-4269-99eb-690abd2db8d8.webp'), -- Santa Julia | Santa Julia MALBEC | 750ml
  ('4bbd90c3-bac5-4aea-bc02-f72d187ef41f', '/productos/4bbd90c3-bac5-4aea-bc02-f72d187ef41f.webp'), -- Salentein | Salentein Brut Nature | 750ml
  ('577f74f9-7dbd-43cd-9ba2-bd56219bdd51', '/productos/577f74f9-7dbd-43cd-9ba2-bd56219bdd51.webp'), -- Coca-Cola | Coca Cola Jack Daniels Lata | 269ml
  ('5d3bcf87-5cd1-4155-9e15-efae98893dce', '/productos/5d3bcf87-5cd1-4155-9e15-efae98893dce.webp'), -- Johnnie Walker | Johnnie Walker Black Label | 750ml
  ('8a9a94df-4a17-4c48-bfc9-b8181cfb35c4', '/productos/8a9a94df-4a17-4c48-bfc9-b8181cfb35c4.webp'), -- bermejo | Mas loco que una cabra durazno | 750ml
  ('8bd21a72-bcf1-4a19-84f5-13dfe2c49df3', '/productos/8bd21a72-bcf1-4a19-84f5-13dfe2c49df3.webp'), -- The Mula | The Mula GOLDEN COFEE Botellin 500 | 500ml
  ('b01e1396-7834-4c4c-9b59-58397d524436', '/productos/b01e1396-7834-4c4c-9b59-58397d524436.webp'), -- Speed | Speed Zero | 473ml
  ('b584c32c-c2b8-434c-8e38-ea0201340b34', '/productos/b584c32c-c2b8-434c-8e38-ea0201340b34.webp'), -- Don David | Don David PINOT NOIR | 750ml
  ('bcc18ed4-2233-4507-a427-62e32ba31eb9', '/productos/bcc18ed4-2233-4507-a427-62e32ba31eb9.webp'), -- Aquarius | Aquarius pera 2.25 | 2.25ml
  ('bf98804d-5bd9-404b-890c-0839eea4e99e', '/productos/bf98804d-5bd9-404b-890c-0839eea4e99e.webp'), -- Smirnoff | Smirnoff MANZANA VERDE | 700ml
  ('d9545a74-aa5a-4a67-9fba-8ede465323c6', '/productos/d9545a74-aa5a-4a67-9fba-8ede465323c6.webp'), -- Dada | Dada art malbec | 750ml
  ('ee33330d-28ed-4338-8cef-514038336566', '/productos/ee33330d-28ed-4338-8cef-514038336566.webp'), -- Hippie | Hippie Love PINOT NOIR | 750ml
  ('f3a73f22-bb0c-453a-aa50-3680d3ee4cf6', '/productos/f3a73f22-bb0c-453a-aa50-3680d3ee4cf6.webp'), -- El enemigo | El enemigo MALBEC | 750ml
  ('fa27b952-0edd-4791-ad5f-7e518811e7e0', '/productos/fa27b952-0edd-4791-ad5f-7e518811e7e0.webp'), -- Patagonia | Patagonia 24.7 710cc | 710ml
  ('10dff1a9-61ed-4541-816e-70f7bae8d5a7', '/productos/10dff1a9-61ed-4541-816e-70f7bae8d5a7.webp'), -- Patagonia | Patagonia Lager del Sur 710cc | 710ml
  ('11877d1c-3498-432f-92af-1e20a31a23c8', '/productos/11877d1c-3498-432f-92af-1e20a31a23c8.webp'), -- Aime | Aime MALBEC | 750ml
  ('1325970e-7dfb-4936-910b-e40d0ed5ae5f', '/productos/1325970e-7dfb-4936-910b-e40d0ed5ae5f.webp'), -- Cheverry | Cheverry BLONDE | 473ml
  ('19f55c1d-c242-4bc5-961f-a63fdee8e463', '/productos/19f55c1d-c242-4bc5-961f-a63fdee8e463.webp'), -- Colón | Colon durazno | 750ml
  ('310d414f-b32c-47e2-bdaa-875792d494dc', '/productos/310d414f-b32c-47e2-bdaa-875792d494dc.webp'), -- Las Perdices | Las Perdices Sweety | 750ml
  ('3d7e81d5-b11e-4d2f-92d7-50d3d6952b34', '/productos/3d7e81d5-b11e-4d2f-92d7-50d3d6952b34.webp'), -- Angelica zapata | Angelica zapata MALBEC | 750ml
  ('41b407c3-4366-4333-a74b-56dc346238a0', '/productos/41b407c3-4366-4333-a74b-56dc346238a0.webp'), -- Aquarius | Aquarius Manzana | 2250ml
  ('42de3082-fd0c-4bf1-95d4-87ad33f9e2f6', '/productos/42de3082-fd0c-4bf1-95d4-87ad33f9e2f6.webp'), -- Skyy | Skyy RASPBERRY | 750ml
  ('4553cba3-66bf-42cc-bf8a-c40d3518b1c4', '/productos/4553cba3-66bf-42cc-bf8a-c40d3518b1c4.webp'), -- Lay's | Cheetos ORIGINAL | 85g
  ('46c2f41e-2c18-4c4a-9514-f76aa24a61c3', '/productos/46c2f41e-2c18-4c4a-9514-f76aa24a61c3.webp'), -- Blender's | Blender's | 1000ml
  ('4a03994f-bece-4111-b40c-b60d212f8cd5', '/productos/4a03994f-bece-4111-b40c-b60d212f8cd5.webp'), -- Pringles | Pringles CHEDDAR Y BACON | 105g
  ('4a9d6391-9212-4da3-a800-b6fef5eeb9d4', '/productos/4a9d6391-9212-4da3-a800-b6fef5eeb9d4.webp'), -- Estrella Galicia | Estrella Galicia | 473ml
  ('61e989c8-e5b9-42e2-b624-69cabb7a06d2', '/productos/61e989c8-e5b9-42e2-b624-69cabb7a06d2.webp'), -- Aquarius | Aquarius NARANJA | 1.5l
  ('048a080f-a647-4ba9-b2e5-6f4a5e54b2d4', '/productos/048a080f-a647-4ba9-b2e5-6f4a5e54b2d4.webp'), -- Brahma | Brahma x24
  ('058bf294-cbaa-4ce7-b9f0-4df2cfd0ab3c', '/productos/058bf294-cbaa-4ce7-b9f0-4df2cfd0ab3c.webp'), -- Imperial | Imperial cream stout x6
  ('0759e14b-2701-4bd2-abf2-a71d7422bafd', '/productos/0759e14b-2701-4bd2-abf2-a71d7422bafd.webp'), -- Schneider | Schneider Limón Pack x6 · 473cc
  ('0cde9ece-81b7-4e10-95fd-8a468b0ac67d', '/productos/0cde9ece-81b7-4e10-95fd-8a468b0ac67d.webp'), -- Andes | Andes Negra Pack x24 · 473cc
  ('0f1060d2-5807-4bf1-ac8a-baaff4c62801', '/productos/0f1060d2-5807-4bf1-ac8a-baaff4c62801.webp'), -- Andes | Andes Roja Pack x6 · 473cc
  ('0f60ad88-1387-465d-a3d0-150b0d7bb567', '/productos/0f60ad88-1387-465d-a3d0-150b0d7bb567.webp'), -- Imperial | Imperial Golden pack x24
  ('102f6f8e-dca8-4721-a220-ff7d6276f5c6', '/productos/102f6f8e-dca8-4721-a220-ff7d6276f5c6.webp'), -- Stella Artois | Stella Artois cajon
  ('116be93f-04c0-4029-98a0-1769f01a3bc3', '/productos/116be93f-04c0-4029-98a0-1769f01a3bc3.webp'), -- Dr. Lemon | Dr Lemon con Vodka pack x24
  ('1780edc3-02f5-4303-89bf-ddcda7247a95', '/productos/1780edc3-02f5-4303-89bf-ddcda7247a95.webp'), -- Amstel | Amstel pack x24
  ('1b205562-ffce-49c9-8a0c-7cbcfa52e7ea', '/productos/1b205562-ffce-49c9-8a0c-7cbcfa52e7ea.webp'), -- Grolsch | Grolsch pack x24
  ('2d91b1d1-15e9-487a-bf00-44cf69d8377f', '/productos/2d91b1d1-15e9-487a-bf00-44cf69d8377f.webp'), -- Schneider | Schneider Pack 710 x24
  ('2fbd7ac3-43d0-4f5c-9983-39e5abe99a5c', '/productos/2fbd7ac3-43d0-4f5c-9983-39e5abe99a5c.webp'), -- Imperial | Imperial Golden porrones caja x12
  ('2fd43db7-f524-401b-8827-36260c92fb1e', '/productos/2fd43db7-f524-401b-8827-36260c92fb1e.webp'), -- Heineken | Heineken Porrones caja x24
  ('3097fac3-268c-44c6-92fc-70f1571d52a4', '/productos/3097fac3-268c-44c6-92fc-70f1571d52a4.webp'), -- Miller | Miller Porrones cajax12
  ('35109937-6ea7-4e5d-8fc1-81dee52e59f9', '/productos/35109937-6ea7-4e5d-8fc1-81dee52e59f9.webp'), -- Andes | Andes IPA x6 473
  ('38e6d03e-4d4b-4a09-b02a-59254fb31147', '/productos/38e6d03e-4d4b-4a09-b02a-59254fb31147.webp'), -- Andes | Andes Roja Pack x24 · 473cc
  ('4079554d-9707-46c9-b86b-357b326a33f4', '/productos/4079554d-9707-46c9-b86b-357b326a33f4.webp'), -- Sprite | Sprite 3L Pack x6
  ('473b026e-93a8-450a-af78-05d17d3ab548', '/productos/473b026e-93a8-450a-af78-05d17d3ab548.webp'), -- Patagonia | Patagonia AMBER LAGER x6
  ('4a35333a-ffea-4d80-aa4f-ef1d1b12fc7e', '/productos/4a35333a-ffea-4d80-aa4f-ef1d1b12fc7e.webp'), -- Imperial | Imperial Lager pack x24
  ('51f355de-bbd9-434c-886c-2ed54cbeae3b', '/productos/51f355de-bbd9-434c-886c-2ed54cbeae3b.webp'), -- Andes | Andes Rubia Cajon
  ('5238f044-2e4b-4c30-8022-a1eb35a300d1', '/productos/5238f044-2e4b-4c30-8022-a1eb35a300d1.webp'), -- Grolsch | Grolsch Cajon
  ('54d78b61-7cb5-4d6b-96f2-4ff99c6c1256', '/productos/54d78b61-7cb5-4d6b-96f2-4ff99c6c1256.webp'), -- Patagonia | Patagonia Vera Ipa Pack x6
  ('57d9d602-7785-4241-8447-00bcb58fd9a3', '/productos/57d9d602-7785-4241-8447-00bcb58fd9a3.webp'), -- Coca-Cola | Coca Cola 2.25L Pack x6
  ('60cf3fba-9ed7-4e25-b2d4-6629b787ce0a', '/productos/60cf3fba-9ed7-4e25-b2d4-6629b787ce0a.webp'), -- Stella Artois | Stella x6
  ('6133a168-6fd7-4eb3-9b72-571bf5e93d90', '/productos/6133a168-6fd7-4eb3-9b72-571bf5e93d90.webp'), -- Andes | Andes Negra Pack x6 · 473cc
  ('63d4c768-45c9-4a61-aee7-7785f8956e97', '/productos/63d4c768-45c9-4a61-aee7-7785f8956e97.webp'), -- Heineken | Heineken Porrones Sin Alcohol caja x24
  ('65d980c7-0b7a-45b1-b78a-34409d6572b2', '/productos/65d980c7-0b7a-45b1-b78a-34409d6572b2.webp'), -- Sprite | Sprite Retornable 2lts Cajon
  ('6c06daa1-7586-44e6-96f0-ffc015808d7c', '/productos/6c06daa1-7586-44e6-96f0-ffc015808d7c.webp'), -- Imperial | Imperial Golden cajon
  ('7449fb27-e134-42df-8e16-8f47199c78da', '/productos/7449fb27-e134-42df-8e16-8f47199c78da.webp'), -- Schweppes | Schweppes Pomelo 2.25L Pack x6
  ('747354bb-fdc3-464d-8c7b-35151eb226a6', '/productos/747354bb-fdc3-464d-8c7b-35151eb226a6.webp'), -- Imperial | Imperial Ipa Cajon
  ('781a43bf-9843-4ea0-b98b-800781ce7266', '/productos/781a43bf-9843-4ea0-b98b-800781ce7266.webp'), -- Budweiser | Budweiser Cajón
  ('7a8474de-97fb-4a73-8aea-8dc6da096a1d', '/productos/7a8474de-97fb-4a73-8aea-8dc6da096a1d.webp'), -- Imperial | Imperial Golden Pack x6 · 330 ml Porrón
  ('7e5ee2b8-68d8-4cfe-b810-6c768808d311', '/productos/7e5ee2b8-68d8-4cfe-b810-6c768808d311.webp'), -- Coca-Cola | Coca Cola Retornable 2lts Cajon
  ('7f485124-22a0-4792-b86c-85c34ec4cef5', '/productos/7f485124-22a0-4792-b86c-85c34ec4cef5.webp'), -- Schneider | Schneider pomelo pack x24
  ('823fe3e1-4e73-4e45-ac80-be7b41d2dfa9', '/productos/823fe3e1-4e73-4e45-ac80-be7b41d2dfa9.webp'), -- Quilmes | Quilmes 1890 x4 710
  ('86af6262-741f-44f7-9ef7-f73b7d17f077', '/productos/86af6262-741f-44f7-9ef7-f73b7d17f077.webp'), -- Imperial | Imperial APA x6
  ('8aab25c9-6ef6-4147-8d8a-181bc9c73451', '/productos/8aab25c9-6ef6-4147-8d8a-181bc9c73451.webp'), -- Quilmes | Quilmes 1890 710 x16
  ('955044df-5d99-49d7-8857-aa321136315f', '/productos/955044df-5d99-49d7-8857-aa321136315f.webp'), -- Andes | Andes Ipa cajon
  ('96221131-b9cc-4b74-9137-72128a8486a2', '/productos/96221131-b9cc-4b74-9137-72128a8486a2.webp'), -- Imperial | Imperial Roja Pack x6 · 473cc
  ('9dfd93b5-ec2e-443e-a5fd-b51439bf87ea', '/productos/9dfd93b5-ec2e-443e-a5fd-b51439bf87ea.webp'), -- Imperial | Imperial Roja Pack x24 · 473cc
  ('a3fbeaaa-61bb-4502-b9b6-d5fa232cb6e3', '/productos/a3fbeaaa-61bb-4502-b9b6-d5fa232cb6e3.webp'), -- Coca-Cola | Coca Cola 3L Pack x6
  ('ada4032a-9892-4643-827e-6e50a04a8b72', '/productos/ada4032a-9892-4643-827e-6e50a04a8b72.webp'), -- Cepita | Cepita Pack x6 · 1L
  ('ada56f48-4dac-4850-99c7-eb365681f5d9', '/productos/ada56f48-4dac-4850-99c7-eb365681f5d9.webp'), -- Patagonia | Patagonia 24.7 pack x6
  ('b4dcf5d4-1a7d-4cd2-9ca8-f7bca9968a53', '/productos/b4dcf5d4-1a7d-4cd2-9ca8-f7bca9968a53.webp'), -- Imperial | Imperial Ipa pack x24
  ('bb705888-08c9-48f3-9c06-465fa8527620', '/productos/bb705888-08c9-48f3-9c06-465fa8527620.webp'), -- Coca-Cola | Coca Cola 1.5L Pack x6
  ('bbd96cd7-890a-4f8a-a711-e8d6165edadd', '/productos/bbd96cd7-890a-4f8a-a711-e8d6165edadd.webp'), -- Quilmes | Quilmes 1890 pack x24
  ('bd374ccb-0729-42e6-8b10-f0458f6de7e7', '/productos/bd374ccb-0729-42e6-8b10-f0458f6de7e7.webp'), -- Stella Artois | Stella 330ml x6
  ('c1ed70e4-82f5-4d5b-ae54-f60a3aeff63e', '/productos/c1ed70e4-82f5-4d5b-ae54-f60a3aeff63e.webp'), -- Imperial | Imperial cream stout x24
  ('c5ef0e60-503e-4101-8ed3-d6592e233a9e', '/productos/c5ef0e60-503e-4101-8ed3-d6592e233a9e.webp'), -- Sprite | Sprite 2.25L Pack x6
  ('c99fe768-5069-4cf1-8165-68150967bc9d', '/productos/c99fe768-5069-4cf1-8165-68150967bc9d.webp'), -- Imperial | Imperial Lager cajón
  ('ca314164-011f-4870-a746-592180828c82', '/productos/ca314164-011f-4870-a746-592180828c82.webp'), -- Heineken | Heineken pack x24
  ('cac03944-00eb-46c6-84b7-c0d33b7c9670', '/productos/cac03944-00eb-46c6-84b7-c0d33b7c9670.webp'), -- Heineken | Heineken Sin Alcohol Pack x6 · 330 ml Porrón
  ('cc62da1e-af7f-4ade-96c5-5b2b08cf9fb9', '/productos/cc62da1e-af7f-4ade-96c5-5b2b08cf9fb9.webp'), -- Stella Artois | Stella x24
  ('d6b01009-c0cb-4b99-b33e-8b6096ca0a7f', '/productos/d6b01009-c0cb-4b99-b33e-8b6096ca0a7f.webp'), -- Andes | Andes Ipa Pack x24
  ('d7980975-aee9-46f7-9711-baed24fad3c5', '/productos/d7980975-aee9-46f7-9711-baed24fad3c5.webp'), -- Brahma | Brahma Cajon
  ('d7e4c9c6-3487-439c-aca4-e7b867fe0a96', '/productos/d7e4c9c6-3487-439c-aca4-e7b867fe0a96.webp'), -- Andes | Andes Rubia x6 473
  ('d8ab03f0-48ff-473c-955f-58bce20da97f', '/productos/d8ab03f0-48ff-473c-955f-58bce20da97f.webp'), -- Sprite | Sprite 1.5L Pack x6
  ('dd06dc25-7e50-4ce4-8c29-2a3fa0d8fb2b', '/productos/dd06dc25-7e50-4ce4-8c29-2a3fa0d8fb2b.webp'), -- Schneider | Schneider pack x24
  ('ddb8f774-26a9-4e4e-8d7f-6879c0056b69', '/productos/ddb8f774-26a9-4e4e-8d7f-6879c0056b69.webp'), -- Heineken | Heineken Cajon
  ('e19852d6-1b39-43b0-bb0d-cb3d1df3f5b2', '/productos/e19852d6-1b39-43b0-bb0d-cb3d1df3f5b2.webp'), -- Schneider | Schneider Limón pack x24
  ('eb399df8-87fa-47d1-999a-adbf5abbbdff', '/productos/eb399df8-87fa-47d1-999a-adbf5abbbdff.webp'), -- Schneider | Schneider pomelo pack x6
  ('f018fc6e-2dfb-454d-8ffd-4fb54a63a328', '/productos/f018fc6e-2dfb-454d-8ffd-4fb54a63a328.webp'), -- Estrella Galicia | Estrella Galicia Pack x6 · 473cc
  ('f0d0cb34-7b8b-4c50-8b11-7598feb1d0c6', '/productos/f0d0cb34-7b8b-4c50-8b11-7598feb1d0c6.webp'), -- Miller | Miller Pack x6 330cc
  ('f84a3821-36fb-4316-b908-9c2d9f801844', '/productos/f84a3821-36fb-4316-b908-9c2d9f801844.webp'), -- Corona | Corona 710cc caja x12
  ('fa62b4fa-e6cf-4d30-ac0e-3c8af4db1c94', '/productos/fa62b4fa-e6cf-4d30-ac0e-3c8af4db1c94.webp'), -- Grolsch | Grolsch pack x6
  ('fb9d9399-bec3-4455-94d8-2b0e09cb5a5a', '/productos/fb9d9399-bec3-4455-94d8-2b0e09cb5a5a.webp'), -- Corona | Corona porrones caja x24
  ('fcbb0a94-6a48-4b75-8342-48cfcc739ecb', '/productos/fcbb0a94-6a48-4b75-8342-48cfcc739ecb.webp'), -- Imperial | Imperial APA x24
  ('fd6f97fe-3273-489e-803c-a2e2d1be07f2', '/productos/fd6f97fe-3273-489e-803c-a2e2d1be07f2.webp'), -- Schweppes | Schweppes Tonica 1.5L Pack x6
  ('ff009bd8-aeed-4801-8479-12057322ad91', '/productos/ff009bd8-aeed-4801-8479-12057322ad91.webp'), -- Heineken | Heineken 710 pack x6
  ('ff1457ab-17f9-44f1-bb3a-ba29b7bc90fd', '/productos/ff1457ab-17f9-44f1-bb3a-ba29b7bc90fd.webp')  -- Heineken | Heineken 710 pack x24
) as v(id, url)
where s.id = v.id::uuid
  and s.imagen_url is null;
