-- Fotos de producto para la tienda online: primera tanda, los SKUs con mas ventas (2026-12-03).
--
-- 91 SKUs. Las imagenes ya estan en public/productos/<sku_id>.webp, dentro del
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
  ('a9ffa383-63b5-4a95-9cdc-002a746877ab', '/productos/a9ffa383-63b5-4a95-9cdc-002a746877ab.webp'), -- Brahma | Brahma 473 | 473ml
  ('59f823e4-45ad-45e0-a2c3-9b3e4fbebc19', '/productos/59f823e4-45ad-45e0-a2c3-9b3e4fbebc19.webp'), -- Heineken | Heineken | 473ml
  ('97c4bd7b-79db-4939-a9b2-727b9536424e', '/productos/97c4bd7b-79db-4939-a9b2-727b9536424e.webp'), -- Heineken | Heineken porron | 330ml
  ('233f0993-df31-463a-94b3-62ccaf86ddd6', '/productos/233f0993-df31-463a-94b3-62ccaf86ddd6.webp'), -- Quilmes | Quilmes 1890 | 473ml
  ('5be0944f-0892-4fad-b747-45b1acbc625c', '/productos/5be0944f-0892-4fad-b747-45b1acbc625c.webp'), -- Schneider | Schneider | 473ml
  ('058594ea-3112-4ee0-bdfa-422c045b70af', '/productos/058594ea-3112-4ee0-bdfa-422c045b70af.webp'), -- Coca-Cola | Coca Cola 2.25L | 2250ml
  ('7210b596-2fe7-4d05-81d3-c257d6265089', '/productos/7210b596-2fe7-4d05-81d3-c257d6265089.webp'), -- Imperial | Imperial Ipa | 473ml
  ('c8a129e7-36a8-4cc2-97a2-acc5dfbebbbb', '/productos/c8a129e7-36a8-4cc2-97a2-acc5dfbebbbb.webp'), -- Imperial | Imperial Lager | 473ml
  ('2e360c67-d6ed-4ee2-9ce9-25c316dea81e', '/productos/2e360c67-d6ed-4ee2-9ce9-25c316dea81e.webp'), -- Schneider | Schneider | 710ml
  ('7600cb5f-f37b-4928-a0eb-b10ce9c1198c', '/productos/7600cb5f-f37b-4928-a0eb-b10ce9c1198c.webp'), -- Branca | Fernet Branca | 750ml
  ('f622bf2b-e8c1-40ed-9711-84c98b5a3ae9', '/productos/f622bf2b-e8c1-40ed-9711-84c98b5a3ae9.webp'), -- Speed | Speed | 473ml
  ('00735524-f492-4ac3-9803-ebd3efd9f1c1', '/productos/00735524-f492-4ac3-9803-ebd3efd9f1c1.webp'), -- Corona | Corona | 330ml
  ('cba8aaf7-e03c-412e-a37f-894c75d338f3', '/productos/cba8aaf7-e03c-412e-a37f-894c75d338f3.webp'), -- Heineken | Heineken laton 710cc | 710ml
  ('b51d1016-5308-428a-8186-5484c88389fb', '/productos/b51d1016-5308-428a-8186-5484c88389fb.webp'), -- Amstel | Amstel | 473ml
  ('c0298c1a-a4de-449e-9319-c0f76dff764b', '/productos/c0298c1a-a4de-449e-9319-c0f76dff764b.webp'), -- Corona | Corona 710ml | 710ml
  ('1f9489dd-5999-4925-87d3-7926e2402323', '/productos/1f9489dd-5999-4925-87d3-7926e2402323.webp'), -- Quilmes | Quilmes 1890 710cc | 710ml
  ('17a675f6-7c0e-4323-8d29-ab89a1d2c690', '/productos/17a675f6-7c0e-4323-8d29-ab89a1d2c690.webp'), -- Coca-Cola | Coca Cola 3L | 3000ml
  ('bb5b562a-669e-4520-93dc-aab64e524562', '/productos/bb5b562a-669e-4520-93dc-aab64e524562.webp'), -- Andes | Andes Ipa LATA | 473ml
  ('5f44daa5-b69e-460c-ac3a-7a3d2b00abb6', '/productos/5f44daa5-b69e-460c-ac3a-7a3d2b00abb6.webp'), -- Stella Artois | Stella Artois | 473ml
  ('8bb241cb-5b03-4f33-8923-d99a444c44af', '/productos/8bb241cb-5b03-4f33-8923-d99a444c44af.webp'), -- Cordero | Cordero MALBEC | 750ml
  ('418c1278-1a3d-4ccd-9579-6489f2220c4c', '/productos/418c1278-1a3d-4ccd-9579-6489f2220c4c.webp'), -- Imperial | Imperial cream stout | 473ml
  ('d52c8b67-620d-44d8-80ab-ae82f0b86b2e', '/productos/d52c8b67-620d-44d8-80ab-ae82f0b86b2e.webp'), -- Andes | Andes Roja | 473ml
  ('dcde0707-955e-4ff5-9780-5160fcd3ce31', '/productos/dcde0707-955e-4ff5-9780-5160fcd3ce31.webp'), -- Trumpeter | Trumpeter Malbec | 750ml
  ('0e7227a9-eae7-4e86-b3fb-286c5ebf1d4c', '/productos/0e7227a9-eae7-4e86-b3fb-286c5ebf1d4c.webp'), -- Alma Mora | Alma Mora MALBEC | 750ml
  ('e0fc046e-2efc-412e-94e2-1f8d17e0c2f8', '/productos/e0fc046e-2efc-412e-94e2-1f8d17e0c2f8.webp'), -- Heineken | Heineken Sin Alcohol | 330ml
  ('ffa2611f-3d75-4fb2-8faf-7433ada8f8dc', '/productos/ffa2611f-3d75-4fb2-8faf-7433ada8f8dc.webp'), -- Branca | Fernet Branca | 1000ml
  ('bac1c1f0-63cf-4b8c-99f3-904dfad194bd', '/productos/bac1c1f0-63cf-4b8c-99f3-904dfad194bd.webp'), -- Miller | Miller | 600ml
  ('20a67166-db81-4e10-9ccc-9c3166323b43', '/productos/20a67166-db81-4e10-9ccc-9c3166323b43.webp'), -- Imperial | Imperial Golden | 473ml
  ('fb123db9-f9bc-441f-b556-66bdd112a308', '/productos/fb123db9-f9bc-441f-b556-66bdd112a308.webp'), -- Grolsch | Grolsch | 473ml
  ('e2149840-e2af-4022-8a63-2a5ad6c80cd3', '/productos/e2149840-e2af-4022-8a63-2a5ad6c80cd3.webp'), -- Nicasia | Nicasia RED BLEND | 750ml
  ('dc9fbb34-eb4b-416b-a7e0-0bebb7b4708e', '/productos/dc9fbb34-eb4b-416b-a7e0-0bebb7b4708e.webp'), -- Gancia | Gancia | 1000ml
  ('6ac03988-8e41-428a-ae7f-5b962f822d3b', '/productos/6ac03988-8e41-428a-ae7f-5b962f822d3b.webp'), -- Imperial | Imperial APA lata | 473ml
  ('827d24cc-9a80-49b9-9ba4-115d836cdffb', '/productos/827d24cc-9a80-49b9-9ba4-115d836cdffb.webp'), -- Cepita | Cepita | 1000ml
  ('6a9e5a92-ba26-4c5f-a213-13678caa446f', '/productos/6a9e5a92-ba26-4c5f-a213-13678caa446f.webp'), -- Schweppes | Schweppes Tonica | 1500ml
  ('6f939367-fb84-46b7-a880-f772ebd735f4', '/productos/6f939367-fb84-46b7-a880-f772ebd735f4.webp'), -- Branca | Fernet Branca | 450ml
  ('c3c663fc-76b6-4719-a284-107df5fc2fa3', '/productos/c3c663fc-76b6-4719-a284-107df5fc2fa3.webp'), -- Portillo | Portillo MALBEC | 750ml
  ('2268f9b6-59ea-42d5-bbc9-a5ed7940c253', '/productos/2268f9b6-59ea-42d5-bbc9-a5ed7940c253.webp'), -- Schneider | Schneider Limón | 473ml
  ('1093ef7b-97ef-4b93-a813-ac896802e0d1', '/productos/1093ef7b-97ef-4b93-a813-ac896802e0d1.webp'), -- Sprite | Sprite | 2250ml
  ('d7ebdf69-906a-41e4-9f55-1999c16deb02', '/productos/d7ebdf69-906a-41e4-9f55-1999c16deb02.webp'), -- DV Catena | DV Catena Malbec Cabernet | 750ml
  ('82ce9cb3-742d-49d2-961d-c9e43f7937b4', '/productos/82ce9cb3-742d-49d2-961d-c9e43f7937b4.webp'), -- Coca-Cola | Coca Cola 1.5L | 1500ml
  ('6ec6e0cc-4949-4c5e-befc-7956aab82657', '/productos/6ec6e0cc-4949-4c5e-befc-7956aab82657.webp'), -- The Mula | The Mula Ipa | 1000ml
  ('f2d755ba-16f6-46ea-b837-960647815676', '/productos/f2d755ba-16f6-46ea-b837-960647815676.webp'), -- The Mula | The Mula Doble Ipa | 1000ml
  ('46cc5cda-c544-4b42-a839-0e4715e7f7d0', '/productos/46cc5cda-c544-4b42-a839-0e4715e7f7d0.webp'), -- Gancia | Gancia LATA | 473ml
  ('21401eca-2a15-496c-b4bb-4e7bf5c4017f', '/productos/21401eca-2a15-496c-b4bb-4e7bf5c4017f.webp'), -- Patagonia | Patagonia Amber Lager Lata | 473ml
  ('cafd138a-b8ec-4c56-9e90-6e79690389b7', '/productos/cafd138a-b8ec-4c56-9e90-6e79690389b7.webp'), -- Sprite | Sprite | 3000ml
  ('50b82be5-210d-4b98-b6cf-83f58d83e405', '/productos/50b82be5-210d-4b98-b6cf-83f58d83e405.webp'), -- Miller | Miller porron | 330ml
  ('2268460b-92e5-4691-8da0-12df5f28a418', '/productos/2268460b-92e5-4691-8da0-12df5f28a418.webp'), -- Smirnoff | Smirnoff CLASICO | 700ml
  ('34207c3b-2665-43fa-b4ac-965267e40a5b', '/productos/34207c3b-2665-43fa-b4ac-965267e40a5b.webp'), -- Andes | Andes Negra | 473ml
  ('6013fb83-3aa4-4ace-b2e2-6d01385b47b0', '/productos/6013fb83-3aa4-4ace-b2e2-6d01385b47b0.webp'), -- Imperial | Imperial Golden porron | 330ml
  ('0342be7d-d164-4455-9ef1-92a708bfe120', '/productos/0342be7d-d164-4455-9ef1-92a708bfe120.webp'), -- Schweppes | Schweppes Zero lata 354cc | 354ml
  ('9fdd80db-c5db-4e87-ad0b-58162ad8490c', '/productos/9fdd80db-c5db-4e87-ad0b-58162ad8490c.webp'), -- Schneider | Schneider pomelo | 473ml
  ('1604b534-832c-4c96-8109-9e6e0996793a', '/productos/1604b534-832c-4c96-8109-9e6e0996793a.webp'), -- Perro Callejero | Perro callejero BLEND DE MALBEC | 750ml
  ('2093e8ec-1c48-49bd-a656-4eefc66a2f3f', '/productos/2093e8ec-1c48-49bd-a656-4eefc66a2f3f.webp'), -- Killka | Killka MALBEC | 750ml
  ('706277a6-0bea-46ff-8e75-026b98cda232', '/productos/706277a6-0bea-46ff-8e75-026b98cda232.webp'), -- Cinzano | Cinzano | 1000ml
  ('bc9e5aef-3f8f-4a1b-9262-292e9f7dbfbe', '/productos/bc9e5aef-3f8f-4a1b-9262-292e9f7dbfbe.webp'), -- Schweppes | Schweppes Pomelo | 2250ml
  ('fde33536-f3c2-449b-b118-56d5a990ef55', '/productos/fde33536-f3c2-449b-b118-56d5a990ef55.webp'), -- Esperado | Esperado SYRAH MALBEC | 750ml
  ('68739519-91d2-4213-ada6-cb5367f0f147', '/productos/68739519-91d2-4213-ada6-cb5367f0f147.webp'), -- Las Perdices | Las Perdices MALBEC | 750ml
  ('0065a1ea-9224-41cb-8674-692062fa34d9', '/productos/0065a1ea-9224-41cb-8674-692062fa34d9.webp'), -- Luigi Bosca | Luigi Bosca Malbec | 750ml
  ('6d46e372-0152-4e08-af02-1b17c899bce3', '/productos/6d46e372-0152-4e08-af02-1b17c899bce3.webp'), -- Imperial | Imperial Roja | 473ml
  ('a2fd35b7-f21a-4f66-bf38-d65540075dd9', '/productos/a2fd35b7-f21a-4f66-bf38-d65540075dd9.webp'), -- Coca-Cola | Coca Cola Zero 2.25L | 2250ml
  ('ae94251e-1159-4d73-aab7-c8c20badf54e', '/productos/ae94251e-1159-4d73-aab7-c8c20badf54e.webp'), -- Speed | Speed 269ml | 269ml
  ('c2514057-62ea-46f8-a001-3fb1e81e64ff', '/productos/c2514057-62ea-46f8-a001-3fb1e81e64ff.webp'), -- Andes | Andes Rubia 473 | 473ml
  ('6ed0aaad-591f-462f-a3e6-ef0b928322c8', '/productos/6ed0aaad-591f-462f-a3e6-ef0b928322c8.webp'), -- Sprite | Sprite | 1500ml
  ('7246098f-732d-4647-af3e-51de358107f7', '/productos/7246098f-732d-4647-af3e-51de358107f7.webp'), -- Hormiga negra | Hormiga negra MALBEC | 750ml
  ('9c0524d9-35de-4d76-a0a0-155e50c40776', '/productos/9c0524d9-35de-4d76-a0a0-155e50c40776.webp'), -- The Mula | The Mula Clásica Amber | 1000ml
  ('e6ca576a-218f-46b3-85cd-44aa88fe86fd', '/productos/e6ca576a-218f-46b3-85cd-44aa88fe86fd.webp'), -- The Mula | The Mula Clásica Golden | 1000ml
  ('ff5ddcc3-15b7-456c-a4b4-0cf0f5c41940', '/productos/ff5ddcc3-15b7-456c-a4b4-0cf0f5c41940.webp'), -- Santa Julia | Santa Julia Chenin Dulce | 750ml
  ('0925b7f4-886d-4512-bf63-ecc4cb6b25d1', '/productos/0925b7f4-886d-4512-bf63-ecc4cb6b25d1.webp'), -- Salentein | Salentein Reserva Pinot | 750ml
  ('84ef56e8-7112-4db2-b6ed-ae1e3eced3ea', '/productos/84ef56e8-7112-4db2-b6ed-ae1e3eced3ea.webp'), -- Latitud 33 | Latitud 33 Malbec | 750ml
  ('fad4ce7a-84e7-4f01-8b2e-fa6e7ce852a2', '/productos/fad4ce7a-84e7-4f01-8b2e-fa6e7ce852a2.webp'), -- Trumpeter | Trumpeter RESERVA MALBEC | 750ml
  ('89957717-acbe-4b02-8079-67b93e437b11', '/productos/89957717-acbe-4b02-8079-67b93e437b11.webp'), -- Coca-Cola | Coca Cola Zero | 1500ml
  ('b9aa562d-e9ce-435b-9598-1e2a4e697aaa', '/productos/b9aa562d-e9ce-435b-9598-1e2a4e697aaa.webp'), -- Dr. Lemon | Dr Lemon VODKA LIMON | 473ml
  ('2bdd0ce4-5531-4627-b34f-68f049cc2173', '/productos/2bdd0ce4-5531-4627-b34f-68f049cc2173.webp'), -- Rutini | Rutini Cabernet Malbec | 750ml
  ('d6967f05-2c7b-4e06-a245-836fb957de6b', '/productos/d6967f05-2c7b-4e06-a245-836fb957de6b.webp'), -- The Mula | The Mula Clásica Honey | 1000ml
  ('46d2f88b-afe5-402c-97b2-a9dd8dc394be', '/productos/46d2f88b-afe5-402c-97b2-a9dd8dc394be.webp'), -- Jose figueroa | Hijos MALBEC | 750ml
  ('753539c0-ddfe-4ebf-815a-fd3ba522c552', '/productos/753539c0-ddfe-4ebf-815a-fd3ba522c552.webp'), -- Perro Callejero | Perro callejero PINOT NOIR | 750ml
  ('a65cb21b-69fb-434a-9ef3-1ac450fb5fa4', '/productos/a65cb21b-69fb-434a-9ef3-1ac450fb5fa4.webp'), -- Schweppes | Schweppes Tonica lata | 310ml
  ('ce9fcad6-52e8-42a1-a89e-1d9de36f9b1b', '/productos/ce9fcad6-52e8-42a1-a89e-1d9de36f9b1b.webp'), -- Alambrado | Alambrado MALBEC | 750ml
  ('f006dfed-c395-4231-a633-b7d6e8c73303', '/productos/f006dfed-c395-4231-a633-b7d6e8c73303.webp'), -- Amalaya | Amalaya Malbec | 750ml
  ('f8dc2d06-a8d9-41df-a422-b68485908d0a', '/productos/f8dc2d06-a8d9-41df-a422-b68485908d0a.webp'), -- Colón | Colon frutos rojos | 750ml
  ('cce66e5b-2989-4264-bd30-d62479b66858', '/productos/cce66e5b-2989-4264-bd30-d62479b66858.webp'), -- Schneider | Schneider x6 473 | pack 473ml x6
  ('7a01ae04-3356-46e2-9ca6-ab876471fae4', '/productos/7a01ae04-3356-46e2-9ca6-ab876471fae4.webp'), -- Quilmes | Quilmes 1890 pack x6 | pack 473ml x6
  ('bbe4b7cc-64f4-453d-979d-165f1d5f63a2', '/productos/bbe4b7cc-64f4-453d-979d-165f1d5f63a2.webp'), -- Brahma | Brahma x6 473 | unidad 473ml x1
  ('ba23d0c1-f36c-471c-abfa-a74fe7e63b52', '/productos/ba23d0c1-f36c-471c-abfa-a74fe7e63b52.webp'), -- Heineken | Heineken pack x6 | pack 473ml x6
  ('29d00a96-11a3-4134-a186-38f005443e17', '/productos/29d00a96-11a3-4134-a186-38f005443e17.webp'), -- Schneider | Schneider pack x6 710 | pack 710ml x6
  ('31e106f5-be28-4a14-adc0-962637e650d7', '/productos/31e106f5-be28-4a14-adc0-962637e650d7.webp'), -- Imperial | Imperial Lager | pack 473ml x6
  ('285e8d58-5a0e-4d95-a3f0-22c39a7eb7f6', '/productos/285e8d58-5a0e-4d95-a3f0-22c39a7eb7f6.webp'), -- Imperial | Imperial Golden | pack 473ml x6
  ('bea12cc2-eed9-435a-8c55-f2311137b44d', '/productos/bea12cc2-eed9-435a-8c55-f2311137b44d.webp'), -- Amstel | Amstel | pack 473ml x6
  ('8af87439-b216-4b40-a0ea-5d6316573f77', '/productos/8af87439-b216-4b40-a0ea-5d6316573f77.webp'), -- Corona | Corona | pack 330ml x6
  ('aa9cadba-79d3-4ee1-9512-75060784407f', '/productos/aa9cadba-79d3-4ee1-9512-75060784407f.webp'), -- Heineken | Heineken porron | pack 330ml x6
  ('e1b29d5c-81d5-46c0-819c-587f2713ceff', '/productos/e1b29d5c-81d5-46c0-819c-587f2713ceff.webp')  -- Imperial | Imperial Ipa | pack 473ml x6
) as v(id, url)
where s.id = v.id::uuid
  and s.imagen_url is null;
