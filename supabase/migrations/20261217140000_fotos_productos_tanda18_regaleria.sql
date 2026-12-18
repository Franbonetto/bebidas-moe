-- Fotos de producto para la tienda online: tanda 18, categoria Regaleria.
--
-- 31 SKUs. Las imagenes ya estan en public/productos/<sku_id>.webp, dentro del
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
  ('24892358-980b-420a-a3c1-6f6fe9437dc3', '/productos/24892358-980b-420a-a3c1-6f6fe9437dc3.webp'), -- Estuche Animal x6
  ('d15d183e-df40-4e66-8823-df9d1a46545a', '/productos/d15d183e-df40-4e66-8823-df9d1a46545a.webp'), -- ESTUCHE Bull Dog Copa
  ('adc907b7-bb8a-472e-b326-1bc6531652b6', '/productos/adc907b7-bb8a-472e-b326-1bc6531652b6.webp'), -- Estuche CHATEAU 4 VINOS TINTOS
  ('bb6ec53f-efc0-46d6-b0e8-1242ca88f8fe', '/productos/bb6ec53f-efc0-46d6-b0e8-1242ca88f8fe.webp'), -- ESTUCHE REGALO Clos de los siete
  ('ce4d34a6-7809-4960-992a-73660222130e', '/productos/ce4d34a6-7809-4960-992a-73660222130e.webp'), -- Estuche Corona Frapera+Destapador+Tabla
  ('90d25ec5-eae6-4c81-baf6-805094d8b81e', '/productos/90d25ec5-eae6-4c81-baf6-805094d8b81e.webp'), -- ESTUCHE Familia Gascon Roble Malbec
  ('23d77167-7bcd-491e-a262-9343b5fb7d73', '/productos/23d77167-7bcd-491e-a262-9343b5fb7d73.webp'), -- ESTUCHE Heredero Boysenb 2 vasos
  ('85ba54d8-ad9b-44da-aff1-59747135cbfe', '/productos/85ba54d8-ad9b-44da-aff1-59747135cbfe.webp'), -- ESTUCHE Jack Fire 2 Shot Glasses
  ('8c627edb-8029-4e94-b64b-894bc6098853', '/productos/8c627edb-8029-4e94-b64b-894bc6098853.webp'), -- ESTUCHE Johnnie Walker 18 years con 2 vasos
  ('bb613d50-c19d-4289-8175-ab6286fc8db0', '/productos/bb613d50-c19d-4289-8175-ab6286fc8db0.webp'), -- ESTUCHE Jorge Rubio Gran Reserva 1.5L
  ('49dc633c-3cdd-4bf2-8d8b-b226f9cab1cb', '/productos/49dc633c-3cdd-4bf2-8d8b-b226f9cab1cb.webp'), -- Estuche LAUR MALBEC
  ('9f4608df-cfb2-45d0-8941-e0e2d911e6b2', '/productos/9f4608df-cfb2-45d0-8941-e0e2d911e6b2.webp'), -- ESTUCHE REGALO Gin Malaria Original
  ('c2720883-2b4d-4e8d-b072-358f125ee437', '/productos/c2720883-2b4d-4e8d-b072-358f125ee437.webp'), -- ESTUCHE MERLE AFA HERBAL VASO
  ('569ec0c0-e0b1-4a79-b283-d79002395bb6', '/productos/569ec0c0-e0b1-4a79-b283-d79002395bb6.webp'), -- Estuche Merle boca herbal
  ('d2bebcee-7d9a-473a-adc6-8086b6a1da9f', '/productos/d2bebcee-7d9a-473a-adc6-8086b6a1da9f.webp'), -- Estuche Merle Copa Sorbetes Botanicos
  ('b95043fb-a33a-43b1-b364-6855d09b674b', '/productos/b95043fb-a33a-43b1-b364-6855d09b674b.webp'), -- Decantador
  ('f7227c45-6346-4ad0-8d47-a82041061ee4', '/productos/f7227c45-6346-4ad0-8d47-a82041061ee4.webp'), -- Fernet Menta x2
  ('37640e5e-3053-4db3-9e1a-496f3bd740d9', '/productos/37640e5e-3053-4db3-9e1a-496f3bd740d9.webp'), -- Fernet Mundial
  ('174b7191-1720-4ae4-a8d6-0aa8dfe7f839', '/productos/174b7191-1720-4ae4-a8d6-0aa8dfe7f839.webp'), -- Frapera Acero Inoxidable
  ('1349411c-f5c4-4c93-9445-bb537a5f584f', '/productos/1349411c-f5c4-4c93-9445-bb537a5f584f.webp'), -- Copa RONA
  ('d0a69671-0459-4dad-9caa-3ed90f336793', '/productos/d0a69671-0459-4dad-9caa-3ed90f336793.webp'), -- Vaso Licor RONA
  ('979ca375-6dee-4d27-945a-4ce41832f800', '/productos/979ca375-6dee-4d27-945a-4ce41832f800.webp'), -- ESTUCHE Salentein Extra Brut
  ('8dfaf6a1-a821-4a3c-8bcc-d7a8297a5e83', '/productos/8dfaf6a1-a821-4a3c-8bcc-d7a8297a5e83.webp'), -- ESTUCHE San Felipe MALBEC
  ('8000d3d6-5942-4312-ad8a-73c62a6e1c9b', '/productos/8000d3d6-5942-4312-ad8a-73c62a6e1c9b.webp'), -- ESTUCHE Santa Julia con 2 vasos
  ('04768b0a-b730-4dca-b50e-1e8fb176ed9f', '/productos/04768b0a-b730-4dca-b50e-1e8fb176ed9f.webp'), -- ESTUCHE Santa Julia MALBEC
  ('5cf9e282-8c4f-4dcd-8d26-c0832fb3f15b', '/productos/5cf9e282-8c4f-4dcd-8d26-c0832fb3f15b.webp'), -- ESTUCHE Septima Malbec
  ('b848d13e-bfc2-4b68-87d3-f50422599ec0', '/productos/b848d13e-bfc2-4b68-87d3-f50422599ec0.webp'), -- Estuche Sernova 2u 750
  ('dc6870bd-b25c-4c08-8bef-51e8efe63e78', '/productos/dc6870bd-b25c-4c08-8bef-51e8efe63e78.webp'), -- ESTUCHE Stella A 4 Latas 1 copa
  ('b0a455c4-bf85-46f9-a2af-a5b4c6407515', '/productos/b0a455c4-bf85-46f9-a2af-a5b4c6407515.webp'), -- ESTUCHE Trumpeter Malbec 1.5lts
  ('46fc7a91-ab49-4fb3-be70-ce8c59ec89a3', '/productos/46fc7a91-ab49-4fb3-be70-ce8c59ec89a3.webp'), -- ESTUCHE Trumpeter RESERVA MALBEC
  ('454e6d9c-c8e4-4ec6-8e33-4298517182c2', '/productos/454e6d9c-c8e4-4ec6-8e33-4298517182c2.webp')  -- ESTUCHE Ron Zacapa XO
) as v(id, url)
where s.id = v.id::uuid
  and s.imagen_url is null;
