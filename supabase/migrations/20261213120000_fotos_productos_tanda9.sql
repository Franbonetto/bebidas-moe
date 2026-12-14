-- Fotos de producto para la tienda online: gaseosas (coca cola), licores
-- (la tour turne), ron (captain morgan), tequila (df), vodka (lilac), vinos
-- rosados (plan b), espumantes (lui), fiambres (chorizo y picada) y gin
-- (restinga, merle river).
--
-- 15 SKUs. Las imagenes ya estan en public/productos/<sku_id>.webp, dentro del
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
  ('638813a0-1555-49e6-8478-79d231e2a2b6', '/productos/638813a0-1555-49e6-8478-79d231e2a2b6.webp'), -- Aquarius | Aquarius Manzana | 500ml
  ('12b01f96-0c1c-4339-88dc-9d297fe0f0df', '/productos/12b01f96-0c1c-4339-88dc-9d297fe0f0df.webp'), -- Coca-Cola | Coca Cola 2.5L | 2500ml
  ('3ddbc719-a49f-4019-91a5-4c2e3fe0b06d', '/productos/3ddbc719-a49f-4019-91a5-4c2e3fe0b06d.webp'), -- Coca-Cola | Coca Cola 2.5L Pack x6 | 2500ml
  ('e53c0711-c67e-4c3f-9418-6764beeeaea0', '/productos/e53c0711-c67e-4c3f-9418-6764beeeaea0.webp'), -- La tou turne | La tour turne ROJO | 750ml
  ('af0399fd-fb90-4ad2-9877-fb726e8ebd68', '/productos/af0399fd-fb90-4ad2-9877-fb726e8ebd68.webp'), -- Captain Morgan | Captain Morgan SPICED GOLD | 700ml
  ('8cd55074-4afc-4039-8172-1957c2e32ec6', '/productos/8cd55074-4afc-4039-8172-1957c2e32ec6.webp'), -- DF | DF SILVER | 750ml
  ('59878217-8df3-45c1-9bf2-80568089c283', '/productos/59878217-8df3-45c1-9bf2-80568089c283.webp'), -- DF | DF GOLD | 750ml
  ('0b46ca5f-3987-4583-b53f-9a6c88218664', '/productos/0b46ca5f-3987-4583-b53f-9a6c88218664.webp'), -- Lilac | Lilac VODKA TUTTI FRUTTI | 750ml
  ('ddf67ed5-1bd2-4590-bf5e-ff480eaa2b35', '/productos/ddf67ed5-1bd2-4590-bf5e-ff480eaa2b35.webp'), -- Plan B | Siempre Tengo un Plan B ROSÉ MALBEC PINOT NOIRE | 750ml
  ('02a635b8-c270-4e17-b2bd-b100f119044a', '/productos/02a635b8-c270-4e17-b2bd-b100f119044a.webp'), -- LUI | Lui BRUT NATURE PINOT | 750ml
  ('fd33e972-6088-4e4a-a59d-de9a480b9a7f', '/productos/fd33e972-6088-4e4a-a59d-de9a480b9a7f.webp'), -- Chacra | Chorizo Tipo Español CHACRA | 100ml
  ('6300336f-7054-4dba-b893-b7e6eb189c52', '/productos/6300336f-7054-4dba-b893-b7e6eb189c52.webp'), -- La casona | Picada para 2 | 200g
  ('934966b5-cd32-45ba-9533-6bf3dcf358cd', '/productos/934966b5-cd32-45ba-9533-6bf3dcf358cd.webp'), -- Restinga | Restinga Edición Limitada | 750ml
  ('12d8c884-531e-4aa3-a72a-27c6a8ab6bba', '/productos/12d8c884-531e-4aa3-a72a-27c6a8ab6bba.webp'), -- Merle | Merle River Herbal | 750ml
  ('f8eb406f-87df-4bde-9d63-095a19345d0c', '/productos/f8eb406f-87df-4bde-9d63-095a19345d0c.webp')  -- Merle | Merle River Citric | 750ml
) as v(id, url)
where s.id = v.id::uuid
  and s.imagen_url is null;
