-- Fotos de producto para la tienda online: productos Laur (aceites, aceto,
-- aceitunas), licores (San Vicente, Las Viudas), cachaça (Velho Barreiro),
-- cervezas (Peñón Águila, Fenchel), Dr Lemon pack x6 y vinos blancos.
--
-- 23 SKUs. Las imagenes ya estan en public/productos/<sku_id>.webp, dentro del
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
  ('ed7e487e-4907-461e-b404-4dd5f14fa827', '/productos/ed7e487e-4907-461e-b404-4dd5f14fa827.webp'), -- Aceite de oliva laur LATA
  ('8576a2ea-4880-45dd-b522-59c42506c388', '/productos/8576a2ea-4880-45dd-b522-59c42506c388.webp'), -- Aceto milan AHUMADO
  ('dc906b3b-ec33-40b0-8dba-c81d6244370d', '/productos/dc906b3b-ec33-40b0-8dba-c81d6244370d.webp'), -- Aceto Milan Espeso Cremoso
  ('dad98141-541e-4114-ab44-396b681c51a1', '/productos/dad98141-541e-4114-ab44-396b681c51a1.webp'), -- Aceite de Oliva LAUR 1L
  ('e9e9f048-49b7-41a9-810f-2789ffa36e24', '/productos/e9e9f048-49b7-41a9-810f-2789ffa36e24.webp'), -- Aceituna Naranja
  ('adc4ca46-a668-4805-abdb-a5a50f9ab419', '/productos/adc4ca46-a668-4805-abdb-a5a50f9ab419.webp'), -- Aceituna Rosa
  ('8cd1f9ad-6137-437d-aaed-6d9f7653f22a', '/productos/8cd1f9ad-6137-437d-aaed-6d9f7653f22a.webp'), -- Aceite de Oliva LAUR 1/2L
  ('d4ffd28b-5e83-479f-a66a-f5c0f30b60eb', '/productos/d4ffd28b-5e83-479f-a66a-f5c0f30b60eb.webp'), -- Aceto Millan PICANTE
  ('7237693b-ee76-4807-a2af-05364a768843', '/productos/7237693b-ee76-4807-a2af-05364a768843.webp'), -- Aceto Millan TREBBIANO
  ('9dbfd388-0b83-4eef-8bb6-778116480f49', '/productos/9dbfd388-0b83-4eef-8bb6-778116480f49.webp'), -- San Vicente 750cc
  ('ddb8fe77-560c-4250-8c10-81f29c7dcf4a', '/productos/ddb8fe77-560c-4250-8c10-81f29c7dcf4a.webp'), -- Velho barreiro gold
  ('2ee0d9d2-5ecc-436b-921d-eeaebea1aa1e', '/productos/2ee0d9d2-5ecc-436b-921d-eeaebea1aa1e.webp'), -- Las viudas black edittion
  ('9b9492d5-b760-44bb-a65f-9e9a05fdd499', '/productos/9b9492d5-b760-44bb-a65f-9e9a05fdd499.webp'), -- Peñón Águila Wald Bierd Lata 473cc
  ('f61cce58-7347-47e7-8ad5-4f6d69b78212', '/productos/f61cce58-7347-47e7-8ad5-4f6d69b78212.webp'), -- Peñón Águila October Lata 473cc
  ('f904604f-5080-4297-9409-0f817fe4e788', '/productos/f904604f-5080-4297-9409-0f817fe4e788.webp'), -- Peñón Águila Mexican Lata 473cc
  ('a11d5ee0-4963-4c1c-af89-8ee31533209d', '/productos/a11d5ee0-4963-4c1c-af89-8ee31533209d.webp'), -- Fenchel Ipa Arg
  ('5d434ab9-d662-4092-be77-8a97a3c41e53', '/productos/5d434ab9-d662-4092-be77-8a97a3c41e53.webp'), -- Dr Lemon VODKA PACK X6
  ('f0e027be-8152-46ec-8c2c-c231bf2b3d48', '/productos/f0e027be-8152-46ec-8c2c-c231bf2b3d48.webp'), -- Dr Lemon Pack x6
  ('380a9050-8f0a-42b9-9819-4075187cc2b3', '/productos/380a9050-8f0a-42b9-9819-4075187cc2b3.webp'), -- Fuego Negro DULCE NATURAL
  ('38dd80cb-c349-438a-be35-4ab9f949d428', '/productos/38dd80cb-c349-438a-be35-4ab9f949d428.webp'), -- Nave Robino BLEND DE BLANCAS
  ('75de1855-7722-4fbe-9207-95a0ad36c705', '/productos/75de1855-7722-4fbe-9207-95a0ad36c705.webp'), -- Alma Mora BLANCO DULCE
  ('b93ff5ab-ec9e-4850-a794-9e5592a6b4d0', '/productos/b93ff5ab-ec9e-4850-a794-9e5592a6b4d0.webp'), -- Amansado pedro ximenez
  ('c3a136f9-c206-437d-8cbf-6b589bf07a9b', '/productos/c3a136f9-c206-437d-8cbf-6b589bf07a9b.webp') -- Etchart Privado TORRONTES
) as v(id, url)
where s.id = v.id::uuid
  and s.imagen_url is null;
