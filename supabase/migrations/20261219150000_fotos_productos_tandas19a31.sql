-- Fotos de producto para la tienda online: tandas 19 a 31: cerveza, gin, licores, regaleria, snacks, tabaqueria, vinos.
--
-- 54 SKUs. Las imagenes ya estan en public/productos/<sku_id>.webp, dentro del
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
  ('a33af269-9d29-4bba-9743-dcb37eba201a', '/productos/a33af269-9d29-4bba-9743-dcb37eba201a.webp'), -- Fenchel Dorada
  ('fb9da42e-bca1-4d61-8720-d84602126fa6', '/productos/fb9da42e-bca1-4d61-8720-d84602126fa6.webp'), -- Pampa Lager
  ('8f63d792-5c74-40f2-bb87-2d30f59b3ea5', '/productos/8f63d792-5c74-40f2-bb87-2d30f59b3ea5.webp'), -- The Mula Clásica Stout 1L
  ('e4e36a4e-1665-480f-b6af-0830f3f41e9f', '/productos/e4e36a4e-1665-480f-b6af-0830f3f41e9f.webp'), -- Runa Tirado Arándanos 1L (sin botella)
  ('21248c9c-ef2f-436d-84b2-fb05c8f5a4b9', '/productos/21248c9c-ef2f-436d-84b2-fb05c8f5a4b9.webp'), -- Runa Tirado Arándanos 1L + botella descartable
  ('a7029b2f-ff92-4fc7-b91a-f713ab6e485e', '/productos/a7029b2f-ff92-4fc7-b91a-f713ab6e485e.webp'), -- La Scala ROSA MOSQUETA
  ('1f7a538d-8419-4cbc-bfbf-cb375f490260', '/productos/1f7a538d-8419-4cbc-bfbf-cb375f490260.webp'), -- ESTUCHE Fernet Branca MENTA x2 u 750ml
  ('92fde819-d5c3-4f5b-85c1-559c6391f817', '/productos/92fde819-d5c3-4f5b-85c1-559c6391f817.webp'), -- Crystal Bohemia
  ('c4515bb4-4850-4d2f-8d8b-fd588c853357', '/productos/c4515bb4-4850-4d2f-8d8b-fd588c853357.webp'), -- Vaso Gaukler
  ('1e0fdeab-018f-4300-9a97-61f76a49dcb1', '/productos/1e0fdeab-018f-4300-9a97-61f76a49dcb1.webp'), -- ESTUCHE Craft Gin Joplin
  ('6b9f98a1-7dbd-45ca-9fee-0828562fb815', '/productos/6b9f98a1-7dbd-45ca-9fee-0828562fb815.webp'), -- ESTUCHE MERLE BOCA CITRIC VASO GOUR
  ('a87311f5-3da9-4b95-819b-345dbe45545a', '/productos/a87311f5-3da9-4b95-819b-345dbe45545a.webp'), -- Caja Madera para Vino
  ('35a87533-f085-4eae-91b9-1ed9376084ff', '/productos/35a87533-f085-4eae-91b9-1ed9376084ff.webp'), -- Estuche Gin x2
  ('71c8efa6-66f4-40e9-b3ec-09c11d7cbbdb', '/productos/71c8efa6-66f4-40e9-b3ec-09c11d7cbbdb.webp'), -- Tenedor + Cuchillo
  ('93ac722f-c4c7-4688-9e2c-1481d38fbb2d', '/productos/93ac722f-c4c7-4688-9e2c-1481d38fbb2d.webp'), -- Vaso Fernet Moe
  ('a96b9064-9d4f-4679-9156-9897b0008b71', '/productos/a96b9064-9d4f-4679-9156-9897b0008b71.webp'), -- ESTUCHE Regalo gin PASTIZAL
  ('424f8c72-2bbf-47d0-8290-8cd98f05073b', '/productos/424f8c72-2bbf-47d0-8290-8cd98f05073b.webp'), -- Escabeche Tatu Berenjena
  ('5f37d776-8e0b-429a-aa04-fd01ea5bcfa9', '/productos/5f37d776-8e0b-429a-aa04-fd01ea5bcfa9.webp'), -- Escabeche Tatu Pollo
  ('b1f6d4a5-ea77-43d8-b9da-8347c1ffa154', '/productos/b1f6d4a5-ea77-43d8-b9da-8347c1ffa154.webp'), -- SUR DE LOS ANDES CANASTA
  ('52cb6754-0989-41f6-afa1-db1e66f2dc00', '/productos/52cb6754-0989-41f6-afa1-db1e66f2dc00.webp'), -- Tabaco Argento Pipa Vainilla N°1
  ('abcec0cd-163f-46fd-a5b0-c6c28be7aa56', '/productos/abcec0cd-163f-46fd-a5b0-c6c28be7aa56.webp'), -- Pipa Madera chica
  ('447d85a4-3602-47ae-ab12-daea1e3aac90', '/productos/447d85a4-3602-47ae-ab12-daea1e3aac90.webp'), -- Candlelight Corona
  ('ccee791b-a402-4b5e-bdc3-9bcd9c913216', '/productos/ccee791b-a402-4b5e-bdc3-9bcd9c913216.webp'), -- Gas Clae 246g
  ('5af21c89-0042-48f9-8a4d-d84e6997cdde', '/productos/5af21c89-0042-48f9-8a4d-d84e6997cdde.webp'), -- Gas Clae 90g
  ('ecbddade-24d0-451a-b0ac-1ec5cd155fb1', '/productos/ecbddade-24d0-451a-b0ac-1ec5cd155fb1.webp'), -- Encendedor Animados
  ('b480fefb-57be-418f-808d-c95a4d7dc766', '/productos/b480fefb-57be-418f-808d-c95a4d7dc766.webp'), -- Encendedor Lata Plateada
  ('fbc1921d-6065-40e8-94ed-9dc5ae621f82', '/productos/fbc1921d-6065-40e8-94ed-9dc5ae621f82.webp'), -- Gabriela CHOCOLATE x1
  ('ad741488-db89-47d4-b428-d14342941454', '/productos/ad741488-db89-47d4-b428-d14342941454.webp'), -- Gabriela VAINILLA x1
  ('b81d4665-0233-48e2-8ef3-1bb34d0e9eda', '/productos/b81d4665-0233-48e2-8ef3-1bb34d0e9eda.webp'), -- Filtros 5mm 150u
  ('4bfb922c-3288-40b2-9210-c478f4c12c2e', '/productos/4bfb922c-3288-40b2-9210-c478f4c12c2e.webp'), -- Guantanamera 5 decimos
  ('2f0e139f-5a35-410a-8629-bf1337ec84ec', '/productos/2f0e139f-5a35-410a-8629-bf1337ec84ec.webp'), -- Guantanamera x1 cristal
  ('dde236b4-d553-4a28-8129-fb82731397af', '/productos/dde236b4-d553-4a28-8129-fb82731397af.webp'), -- King Edward
  ('4bf5df4c-2c3f-4a90-bc1d-3c446ac7cb04', '/productos/4bf5df4c-2c3f-4a90-bc1d-3c446ac7cb04.webp'), -- King Edward Chocolate
  ('9ae5ac1f-49a5-46e5-91cf-b889f66cc29f', '/productos/9ae5ac1f-49a5-46e5-91cf-b889f66cc29f.webp'), -- Tabaco Manitou Virginia Gold
  ('16cafe2e-2e40-4b70-9e76-097896487de8', '/productos/16cafe2e-2e40-4b70-9e76-097896487de8.webp'), -- Honey phillies x5 cigarros
  ('dbfb3007-7b62-44f4-a933-f0889385ebe2', '/productos/dbfb3007-7b62-44f4-a933-f0889385ebe2.webp'), -- Phillies TITAN COGNAC
  ('b48fb36d-57c8-4341-88e4-91b958a9e942', '/productos/b48fb36d-57c8-4341-88e4-91b958a9e942.webp'), -- Tabaco Sayri Claro
  ('874f84a3-07e5-45b9-b619-6b9a257f7e3b', '/productos/874f84a3-07e5-45b9-b619-6b9a257f7e3b.webp'), -- Tabaco Sayri Clásico
  ('7887fe7a-bf3a-43e9-bf86-2d05f0ea31aa', '/productos/7887fe7a-bf3a-43e9-bf86-2d05f0ea31aa.webp'), -- Tabaco Sayri Mezcla
  ('f923a77a-ade0-4bc1-b896-448c872b17c1', '/productos/f923a77a-ade0-4bc1-b896-448c872b17c1.webp'), -- Villiger Black Fuertes
  ('bf08e845-7aec-447f-b286-a2fcbf11bd3a', '/productos/bf08e845-7aec-447f-b286-a2fcbf11bd3a.webp'), -- Villiger DULCES
  ('51831013-3c5d-42d3-b793-6f417caec810', '/productos/51831013-3c5d-42d3-b793-6f417caec810.webp'), -- Villiger DURAZNO
  ('b8b3859c-6380-426d-925e-d38aa872e285', '/productos/b8b3859c-6380-426d-925e-d38aa872e285.webp'), -- Phillies Original
  ('eca0006b-7a34-47fb-b691-7e39422dabb8', '/productos/eca0006b-7a34-47fb-b691-7e39422dabb8.webp'), -- Phillies ORIGINAL
  ('3b0a396d-cd8a-4717-9769-8166faf99ac2', '/productos/3b0a396d-cd8a-4717-9769-8166faf99ac2.webp'), -- Cosecha Tardía Blanco 750cc
  ('02c395c6-a6b8-40c4-ab1e-b56969789d9c', '/productos/02c395c6-a6b8-40c4-ab1e-b56969789d9c.webp'), -- Leternitat BLEND DE BLANCAS
  ('4d750cec-264e-4fdb-bb66-f62b115ad29d', '/productos/4d750cec-264e-4fdb-bb66-f62b115ad29d.webp'), -- Finca Ayres BONARDA
  ('7a30376b-d902-4a94-9771-153431dcc8b3', '/productos/7a30376b-d902-4a94-9771-153431dcc8b3.webp'), -- Papelillos Lion Rolling Circus Sayri
  ('222d2530-6195-435d-9080-2801c809d9b7', '/productos/222d2530-6195-435d-9080-2801c809d9b7.webp'), -- Encendedor Make LOBO
  ('798448f2-4395-4b63-a3f1-63d7cf8ba1d3', '/productos/798448f2-4395-4b63-a3f1-63d7cf8ba1d3.webp'), -- Phillies Cognac
  ('55638ee6-9de4-4138-8469-24fff22de417', '/productos/55638ee6-9de4-4138-8469-24fff22de417.webp'), -- Tabaco Red Field 3 Chocolate
  ('905fd324-3c39-4239-9853-5ec019db1d59', '/productos/905fd324-3c39-4239-9853-5ec019db1d59.webp'), -- Pipa Madera GRANDE
  ('f9eb584f-f8cd-4966-afd4-064f3fb83a9e', '/productos/f9eb584f-f8cd-4966-afd4-064f3fb83a9e.webp'), -- Botella Cristal 1L
  ('60d6f633-25e0-4eaf-9be3-908f2b9202b2', '/productos/60d6f633-25e0-4eaf-9be3-908f2b9202b2.webp')  -- Herencia Clasico
) as v(id, url)
where s.id = v.id::uuid
  and s.imagen_url is null;
