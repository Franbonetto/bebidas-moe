-- Fotos de producto para la tienda online: tanda 4 (vinos y licores de nicho con stock).
--
-- 27 SKUs. Las imagenes ya estan en public/productos/<sku_id>.webp, dentro del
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
  ('585b8c42-38be-40b9-8758-134c6d1b932d', '/productos/585b8c42-38be-40b9-8758-134c6d1b932d.webp'), -- Sur | Sur Clásico 750cc | 750ml
  ('5acb3395-a8a9-497c-94c8-bc887a5e2a41', '/productos/5acb3395-a8a9-497c-94c8-bc887a5e2a41.webp'), -- Chateau subsonico | Chateau Subsonico BLANCO | 750ml
  ('5c57500a-0b1d-4732-8794-3d4dabc72c1d', '/productos/5c57500a-0b1d-4732-8794-3d4dabc72c1d.webp'), -- El que rie ultimo rie mejor | El que rie ultimo rie mejor CORDISCO TANNAT | 750ml
  ('61d92c76-407a-4e2e-ac61-2a2d3094698e', '/productos/61d92c76-407a-4e2e-ac61-2a2d3094698e.webp'), -- Templum | Templum CLARETE | 750ml
  ('6297d135-ab91-4f61-84dc-856428bb25be', '/productos/6297d135-ab91-4f61-84dc-856428bb25be.webp'), -- Desterrado | Desterrado BLEND N1 | 750ml
  ('62d0da2d-8c0e-46e6-9301-15746ab9da1e', '/productos/62d0da2d-8c0e-46e6-9301-15746ab9da1e.webp'), -- Campari | Campari 750cc | 750ml
  ('64accba8-447c-46aa-a12d-02c2dc701081', '/productos/64accba8-447c-46aa-a12d-02c2dc701081.webp'), -- Sol Fa Soul | Sol fa soul torrontes | 750ml
  ('65be6fef-bd6e-46ce-ae61-001cb2b058bf', '/productos/65be6fef-bd6e-46ce-ae61-001cb2b058bf.webp'), -- Tikal | Tikal Patriota MALBEC BONARDA | 750ml
  ('66771b83-0873-4c1a-97bc-3fe2b22c1af0', '/productos/66771b83-0873-4c1a-97bc-3fe2b22c1af0.webp'), -- Cafayate | Martin Bruno MALBEC CALADOC | 750ml
  ('680e2bf5-0951-43fb-bce2-5f3cc3befb00', '/productos/680e2bf5-0951-43fb-bce2-5f3cc3befb00.webp'), -- old | OLD friends | 750ml
  ('6b5bdd01-3030-449f-819a-96aad9d76503', '/productos/6b5bdd01-3030-449f-819a-96aad9d76503.webp'), -- Las Perdices | Las perdices BLANCO RESERVA SAUVIGNON | 750ml
  ('6c642c25-8a74-4fb4-aa29-c2f46337896b', '/productos/6c642c25-8a74-4fb4-aa29-c2f46337896b.webp'), -- Velho Barreiro | Velho Barreiro 910cc | 910ml
  ('6deb9175-18d0-4e88-ae6d-1514af954ef9', '/productos/6deb9175-18d0-4e88-ae6d-1514af954ef9.webp'), -- Sinergia | Sinergia 3L | 3000ml
  ('6f06dc9f-8183-466e-8be1-d5e1a377bfff', '/productos/6f06dc9f-8183-466e-8be1-d5e1a377bfff.webp'), -- Portillo | Portillo Rosé 750cc | 750ml
  ('709ed87a-b1a8-4ca5-9b86-6a036398956c', '/productos/709ed87a-b1a8-4ca5-9b86-6a036398956c.webp'), -- 4000 | 4000 BLUE BLEND | 750ml
  ('70bfba1c-4f68-4d8f-9c27-dba4f9a71fd9', '/productos/70bfba1c-4f68-4d8f-9c27-dba4f9a71fd9.webp'), -- Jura | Jura Superstition | 700ml
  ('73d5d1bf-0545-4245-b553-2156b42b70e2', '/productos/73d5d1bf-0545-4245-b553-2156b42b70e2.webp'), -- Lilac | Lilac Grape Blast | 750ml
  ('75c307a7-7666-4e51-90e4-3adf3c83ce7b', '/productos/75c307a7-7666-4e51-90e4-3adf3c83ce7b.webp'), -- Bar pubs | Bar pubs MENTA | 1l
  ('765ed381-43aa-4ca3-8354-5e48a5f887da', '/productos/765ed381-43aa-4ca3-8354-5e48a5f887da.webp'), -- Esperado | Esperado DULCE TARDIO | 750ml
  ('777a642f-bcb2-41e1-aa6b-ae51d980af6c', '/productos/777a642f-bcb2-41e1-aa6b-ae51d980af6c.webp'), -- Bar pubs | Bar pubs GRANADINA | 1l
  ('77ddf939-b5e2-45ee-a812-30ddaa9d9c62', '/productos/77ddf939-b5e2-45ee-a812-30ddaa9d9c62.webp'), -- El Juncalito | Vinos de Parajes CABERNET SAUVIGNON | 750ml
  ('79036a41-e9b7-4803-8349-ed4f735e51ee', '/productos/79036a41-e9b7-4803-8349-ed4f735e51ee.webp'), -- Pata i lana | Pata i Lana TORRONTES DULCE | 750ml
  ('792a2f14-29d4-4f02-8ac4-9332193d54fb', '/productos/792a2f14-29d4-4f02-8ac4-9332193d54fb.webp'), -- Salentein | Salentein BRUT NATURE | 375ml
  ('795aa3c3-a431-40fc-8bbc-d38f365c59a2', '/productos/795aa3c3-a431-40fc-8bbc-d38f365c59a2.webp'), -- Conquistador MX | Conquistador de mexico | 750ml
  ('7eb004a2-f0e3-4285-9330-7ec16ce3284d', '/productos/7eb004a2-f0e3-4285-9330-7ec16ce3284d.webp'), -- Los Haroldos | Los Haroldos MALBEC | 750ml
  ('7ed9997d-352e-485d-bf38-80e663a83b96', '/productos/7ed9997d-352e-485d-bf38-80e663a83b96.webp'), -- 59 Aniversario | 59 Aniversario GRAN CORTE | 750ml
  ('8048ede8-98a0-469c-b31c-071ef9be0501', '/productos/8048ede8-98a0-469c-b31c-071ef9be0501.webp')  -- La Puerta | La Puerta VINO ORGANICO MALBEC | 750ml
) as v(id, url)
where s.id = v.id::uuid
  and s.imagen_url is null;
