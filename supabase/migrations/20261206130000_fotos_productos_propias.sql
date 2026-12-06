-- Fotos de producto para la tienda online: fotos que paso el dueño (vinos, licores y gaseosas que no se encontraban en internet).
--
-- 29 SKUs. Las imagenes ya estan en public/productos/<sku_id>.webp, dentro del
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
  ('58d64bbc-97d2-4741-905c-013fa7f0db4e', '/productos/58d64bbc-97d2-4741-905c-013fa7f0db4e.webp'), -- Indómito | Indómito SYRAH ROSÉ DULCE NATURAL | 750ml
  ('b360e7b2-e265-4c27-a945-7903f5307192', '/productos/b360e7b2-e265-4c27-a945-7903f5307192.webp'), -- Indómito | Indomito MALBEC | 750ml
  ('5920cce7-69ef-40bd-958d-5e803b4ea000', '/productos/5920cce7-69ef-40bd-958d-5e803b4ea000.webp'), -- Estelar | Estelar Domiciano | 750ml
  ('5a159d42-4250-4e8d-b3f5-c816ada6009f', '/productos/5a159d42-4250-4e8d-b3f5-c816ada6009f.webp'), -- Los intocables | Los intocables white chardonnay | 750ml
  ('60d8b1a2-deea-4c23-bf17-d5d4745ecc8a', '/productos/60d8b1a2-deea-4c23-bf17-d5d4745ecc8a.webp'), -- Hippie | Hippie love blanco | 750ml
  ('6555ae84-dc11-4d1b-a1f1-7a0dbe408f89', '/productos/6555ae84-dc11-4d1b-a1f1-7a0dbe408f89.webp'), -- Pastizal | Pastizal Contemporáneo 750cc | 750ml
  ('65d156c7-909f-41ef-b4c5-7bf4e38ed104', '/productos/65d156c7-909f-41ef-b4c5-7bf4e38ed104.webp'), -- auge | Auge MALBEC | 750ml
  ('8c0d348d-8983-4e60-b59e-91954d6b7823', '/productos/8c0d348d-8983-4e60-b59e-91954d6b7823.webp'), -- Civit 757 | Civit 757 cabernet franc 2020 | 750ml
  ('af4e62ed-94f2-4004-86d4-297d44e2dedf', '/productos/af4e62ed-94f2-4004-86d4-297d44e2dedf.webp'), -- Covent | Covent 750cc | 750ml
  ('b26e9a9d-98d4-4ead-9cf4-4d3966e15700', '/productos/b26e9a9d-98d4-4ead-9cf4-4d3966e15700.webp'), -- Zaha | Zaha MALBEC | 750ml
  ('bfe330c0-0af5-418f-aee9-e1d11d25c254', '/productos/bfe330c0-0af5-418f-aee9-e1d11d25c254.webp'), -- Sur de los Andes | Sur de los Andes ROSÉ | 750ml
  ('c4642c21-3e32-4971-94dd-d8f819908b33', '/productos/c4642c21-3e32-4971-94dd-d8f819908b33.webp'), -- Domiciano | Mistela Domiciano MOSCATEL TORRONTÉS | 500ml
  ('c6fee47d-1855-41ac-aeb7-a0127957a88d', '/productos/c6fee47d-1855-41ac-aeb7-a0127957a88d.webp'), -- Alma telteca | Alma telteca RED BLEND | 750ml
  ('c7eb0251-b095-4196-85cf-155d98b66f6a', '/productos/c7eb0251-b095-4196-85cf-155d98b66f6a.webp'), -- 4000 | 4000 CABERNET SAUVIGNON etiqueta dorada | 750ml
  ('c997ec75-0626-4a6c-8cb8-639d174b90ad', '/productos/c997ec75-0626-4a6c-8cb8-639d174b90ad.webp'), -- Coti sorokin | Vanthra BLEND | 750ml
  ('e77571f0-d855-4632-8bd2-6fc7afc49cc4', '/productos/e77571f0-d855-4632-8bd2-6fc7afc49cc4.webp'), -- Vanthra | Vanthra BLEND | 750ml
  ('d442ea4f-7461-4c12-b828-13cc678f71a6', '/productos/d442ea4f-7461-4c12-b828-13cc678f71a6.webp'), -- Bondades | Bondades CABERNET SAUVIGNON | 750ml
  ('eaa148c7-0ce9-47e6-a322-2f7a0872b2d0', '/productos/eaa148c7-0ce9-47e6-a322-2f7a0872b2d0.webp'), -- Achaval Ferrer | Achaval ferrer CABERNET SAUVIGNON | 750ml
  ('f2cdebbf-a229-4e68-9285-0c3c70343f27', '/productos/f2cdebbf-a229-4e68-9285-0c3c70343f27.webp'), -- Uma | Uma BLEND | 750ml
  ('f7a7eea3-e742-4167-b057-24bd62a78340', '/productos/f7a7eea3-e742-4167-b057-24bd62a78340.webp'), -- Toneles | Tonel 14 malbec | 750ml
  ('d911320f-a400-4804-90af-fff3658e06eb', '/productos/d911320f-a400-4804-90af-fff3658e06eb.webp'), -- Desterrado | Desterrado BLEND N3 | 750ml
  ('6efc3cf4-9bf3-4714-9a65-2591f86bfc3a', '/productos/6efc3cf4-9bf3-4714-9a65-2591f86bfc3a.webp'), -- La Scala | La Scala LIMONCELLO | 750ml
  ('7f1b44b6-3239-48f5-a6ee-9cbfdbaf2f77', '/productos/7f1b44b6-3239-48f5-a6ee-9cbfdbaf2f77.webp'), -- Casa Tapaus | Tapaus PISCO | 500ml
  ('a4bcf2b5-a241-4f9e-a14e-456c4477b4b8', '/productos/a4bcf2b5-a241-4f9e-a14e-456c4477b4b8.webp'), -- Merle | Merle Orange 750cc | 750ml
  ('b4a1147e-274b-40d7-8168-7a02b3233fef', '/productos/b4a1147e-274b-40d7-8168-7a02b3233fef.webp'), -- Cordillera | Cordillera blueberry | 750ml
  ('d5af795b-dcb4-4b08-a9d0-5feca57b6e1b', '/productos/d5af795b-dcb4-4b08-a9d0-5feca57b6e1b.webp'), -- Argentina Wild | Argentina Wild 750cc | 750ml
  ('7f9f4ad4-b265-4e3b-ba0a-d879a12d2666', '/productos/7f9f4ad4-b265-4e3b-ba0a-d879a12d2666.webp'), -- Schweppes | Schweppes Pomelo 1.5L Pack x6 | 1150ml
  ('e71cac89-ff56-485f-9650-18012ac7032c', '/productos/e71cac89-ff56-485f-9650-18012ac7032c.webp'), -- Corona | Corona 0.0 caja x24 | 330ml
  ('f23fbfe9-318e-43c0-9731-8ae3bfb59f17', '/productos/f23fbfe9-318e-43c0-9731-8ae3bfb59f17.webp')  -- Red Bull | Red Bull GREEN Fruta Dragon | 250ml
) as v(id, url)
where s.id = v.id::uuid
  and s.imagen_url is null;
