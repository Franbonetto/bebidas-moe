-- Fotos de producto para la tienda online: tandas 4 y 5 completas (incluye las de la tanda 4 ya cargadas; no pisa nada).
--
-- 111 SKUs. Las imagenes ya estan en public/productos/<sku_id>.webp, dentro del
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
  ('8048ede8-98a0-469c-b31c-071ef9be0501', '/productos/8048ede8-98a0-469c-b31c-071ef9be0501.webp'), -- La Puerta | La Puerta VINO ORGANICO MALBEC | 750ml
  ('81eb4c75-b03a-41e2-b835-40d554c42c0b', '/productos/81eb4c75-b03a-41e2-b835-40d554c42c0b.webp'), -- pietro marini | Pietro Marini MALBEC ROSADO | 750ml
  ('84d6b28c-862c-4d73-bf76-b09e585ad958', '/productos/84d6b28c-862c-4d73-bf76-b09e585ad958.webp'), -- Cuatro mil | 4000 MALBEC | 750ml
  ('8572802e-f700-4ab2-8c0c-5a4295b4e32c', '/productos/8572802e-f700-4ab2-8c0c-5a4295b4e32c.webp'), -- Fabre Montmayor | H.J Fabre MALBEC MERLOT | 750ml
  ('8686782a-ceab-471f-90b3-b95f135c1ca4', '/productos/8686782a-ceab-471f-90b3-b95f135c1ca4.webp'), -- Chateau subsonico | Chateau subsonico MALBEC PETIT VERDOT | 750ml
  ('86fb5455-223f-4d5c-873a-a2bd0a9356ab', '/productos/86fb5455-223f-4d5c-873a-a2bd0a9356ab.webp'), -- Tonel 22 | Tonel 22 MALBEC | 750ml
  ('8a7ec57e-ec33-4bec-9c99-fe9c8e3499cf', '/productos/8a7ec57e-ec33-4bec-9c99-fe9c8e3499cf.webp'), -- Ejes | Ejes MALBEC | 750ml
  ('8bc4c1e5-d9a2-4fd6-84b9-3e887a73d951', '/productos/8bc4c1e5-d9a2-4fd6-84b9-3e887a73d951.webp'), -- Chacabuco | Chacabuco ROSÉ | 750ml
  ('8f230048-0c42-4ce8-8173-b1668f2799b6', '/productos/8f230048-0c42-4ce8-8173-b1668f2799b6.webp'), -- Fuego Blanco | Fuego Blanco NATURE CHARDONNAY | 750ml
  ('8fab3866-2aa6-4f37-b8b1-4f0f32327c2b', '/productos/8fab3866-2aa6-4f37-b8b1-4f0f32327c2b.webp'), -- Monteagrelo | Monteagrelo Bressia CABERNET SAUVIGNON | 750ml
  ('9269839c-208a-4a3a-8295-de925a068809', '/productos/9269839c-208a-4a3a-8295-de925a068809.webp'), -- Las Perdices | BAG IN BOX partridge malbec | 3l
  ('93086dbd-72ec-4e53-b6fa-fe56ccc6f81e', '/productos/93086dbd-72ec-4e53-b6fa-fe56ccc6f81e.webp'), -- Cuatro mil | 4000 PETIT VERDOT etiqueta dorada | 750ml
  ('93e4822b-b514-49dd-9868-0b199dabaeb6', '/productos/93e4822b-b514-49dd-9868-0b199dabaeb6.webp'), -- Heraclito | Heraclito botanic dry gin | 750ml
  ('95a87065-6f21-46c9-bf7f-7c28e8fa3f7b', '/productos/95a87065-6f21-46c9-bf7f-7c28e8fa3f7b.webp'), -- Sumaj tika | Sumaj tika malbec | 750ml
  ('97cc1350-8977-41df-bb5a-e743061b6c92', '/productos/97cc1350-8977-41df-bb5a-e743061b6c92.webp'), -- Jack Daniel's | Jack Daniels 700ml | 700ml
  ('97d42ba9-6a9b-4529-8749-7fc5e2944712', '/productos/97d42ba9-6a9b-4529-8749-7fc5e2944712.webp'), -- Amansado | Amansado CABERNET SAUVIGNON | 750ml
  ('98603503-e6ff-4890-a91f-d335fcfa9b64', '/productos/98603503-e6ff-4890-a91f-d335fcfa9b64.webp'), -- Dante robino | Nave Robino BLEND DE TINTAS | 750ml
  ('99030877-7153-46aa-9de1-07426d2b685c', '/productos/99030877-7153-46aa-9de1-07426d2b685c.webp'), -- Lay's | Lays SAL MARINA | 85g
  ('990bae3a-8bf9-4a39-8d5f-291d482ce08a', '/productos/990bae3a-8bf9-4a39-8d5f-291d482ce08a.webp'), -- Patagonia | Patagonia Isidra | 750ml
  ('9fa41ee3-a0be-4f3c-a7c2-06c8126d4d57', '/productos/9fa41ee3-a0be-4f3c-a7c2-06c8126d4d57.webp'), -- Ampakama | Ampakama CABERNET SAUVIGNON | 750ml
  ('a14d0d27-c8cd-4597-b439-b289b29a29c0', '/productos/a14d0d27-c8cd-4597-b439-b289b29a29c0.webp'), -- Black dog | Black dog MALBEC | 750ml
  ('a2c5dc18-d7e5-4ac9-a078-62332f45fd03', '/productos/a2c5dc18-d7e5-4ac9-a078-62332f45fd03.webp'), -- Saint Felicien | Saint Felicien Pinot 750cc | 750ml
  ('a313d307-b7ae-41b7-bdf3-3cd4e246bbd0', '/productos/a313d307-b7ae-41b7-bdf3-3cd4e246bbd0.webp'), -- Falasco | Fausto MALBEC CABERNET FRANC | 750ml
  ('a3b847f7-485e-463b-8458-03f4e30b3ebf', '/productos/a3b847f7-485e-463b-8458-03f4e30b3ebf.webp'), -- Buhero Negro | Buhero negro MANDARINA Y POMELO | 700ml
  ('a5c6253b-32e1-487d-999c-74d2f8a29c76', '/productos/a5c6253b-32e1-487d-999c-74d2f8a29c76.webp'), -- Familia Martinez Croce | Familia Martinez MALBEC | 750ml
  ('a93ee0ed-de93-47f8-aaf3-e798de21395a', '/productos/a93ee0ed-de93-47f8-aaf3-e798de21395a.webp'), -- A contramano | A contramano NARANJO | 750ml
  ('a99c61e1-df04-42cb-bada-508402133735', '/productos/a99c61e1-df04-42cb-bada-508402133735.webp'), -- Patridge | Partridge rosado | 750ml
  ('aa38a54e-9791-4f7b-be54-634e5baedc77', '/productos/aa38a54e-9791-4f7b-be54-634e5baedc77.webp'), -- Kalmar | Kalmar Negroni GIN | 500ml
  ('ac68fffd-d879-4a57-b25f-958b1648a5d9', '/productos/ac68fffd-d879-4a57-b25f-958b1648a5d9.webp'), -- Aconcagua | Aconcagua Lata 500cc | 500ml
  ('ae4ccc9d-0d7e-4c35-9c8c-5ba9ee3456e4', '/productos/ae4ccc9d-0d7e-4c35-9c8c-5ba9ee3456e4.webp'), -- Cuatro mil | 4000 BLACK BLEND | 750ml
  ('b012676f-aa1b-4a8e-bec6-aa484ad49324', '/productos/b012676f-aa1b-4a8e-bec6-aa484ad49324.webp'), -- Callejón de Brujas | Callejón de Brujas CANARÍ | 750ml
  ('b067ca23-5cde-435b-a767-95e4796ae06c', '/productos/b067ca23-5cde-435b-a767-95e4796ae06c.webp'), -- Reserva de los Andes | Reserva de los Andes MALBEC | 750ml
  ('b0697685-62e8-451d-b027-0438336fd695', '/productos/b0697685-62e8-451d-b027-0438336fd695.webp'), -- MG | MG ORIGINAL | 700ml
  ('b21a9ec3-9681-43f3-9922-e3632ec79efd', '/productos/b21a9ec3-9681-43f3-9922-e3632ec79efd.webp'), -- Pioneer | Pioneer Petaca ETIQUETA NEGRA | 200ml
  ('b32b361d-a8ce-46d4-b0cb-71dff719493e', '/productos/b32b361d-a8ce-46d4-b0cb-71dff719493e.webp'), -- Salentein | Salentein Blanc de Blancs BRUT NATURE | 750ml
  ('b3a0b43b-7732-4d1a-8ded-40808cb147cc', '/productos/b3a0b43b-7732-4d1a-8ded-40808cb147cc.webp'), -- CAZALIS | Cazalis leger | 950ml
  ('b66c5cf8-fc65-4e57-969c-b21d9b46b71f', '/productos/b66c5cf8-fc65-4e57-969c-b21d9b46b71f.webp'), -- Fuego Blanco | Fuego Blanco MALBEC | 750ml
  ('b6f1c699-573e-4bd6-ac9e-e64591b2fc09', '/productos/b6f1c699-573e-4bd6-ac9e-e64591b2fc09.webp'), -- Damonjag | Damonjag | 1l
  ('b6f525cf-32d9-4571-aab3-6e7c63659f13', '/productos/b6f525cf-32d9-4571-aab3-6e7c63659f13.webp'), -- Saccani | Sidra 1930 | 750ml
  ('b8c24b0c-21fe-4f3c-938c-6235169eb2b1', '/productos/b8c24b0c-21fe-4f3c-938c-6235169eb2b1.webp'), -- Karamel cream | Karamel cream | 750ml
  ('bec66e86-acbd-430f-b9b7-161e7108c495', '/productos/bec66e86-acbd-430f-b9b7-161e7108c495.webp'), -- pietro marini | Pietro Marini CABERNET SAUVIGNON | 750ml
  ('c0fbe899-2e96-4df2-befb-6f69300f5b7c', '/productos/c0fbe899-2e96-4df2-befb-6f69300f5b7c.webp'), -- Altos Las Hormigas | Alto Las Hormigas TINTO 750 ML | 750ml
  ('c16575c9-7bfe-4290-94bc-f80f2989c6fe', '/productos/c16575c9-7bfe-4290-94bc-f80f2989c6fe.webp'), -- Finca Leternitat | Leternitat CABERNET FRANC RESERVA | 750ml
  ('c21059a2-1c99-4f9a-b936-589e5f573d59', '/productos/c21059a2-1c99-4f9a-b936-589e5f573d59.webp'), -- DF | DF CHILANGOS blanco | 750ml
  ('c222bb31-8169-4959-af8a-e4485bd8230f', '/productos/c222bb31-8169-4959-af8a-e4485bd8230f.webp'), -- Coco Bongo | Coco bongo MELON | 750ml
  ('c297b441-0774-4588-a7af-472a3e7c94cb', '/productos/c297b441-0774-4588-a7af-472a3e7c94cb.webp'), -- Antonia Ginard | Antonia Ginard MALBEC | 750ml
  ('c3836856-d561-4947-b67e-e8f9ec91c4e4', '/productos/c3836856-d561-4947-b67e-e8f9ec91c4e4.webp'), -- Cuatro mil | 4000 BLANCO BLEND | 750ml
  ('c868f222-c43c-4366-9368-763bb9e188c6', '/productos/c868f222-c43c-4366-9368-763bb9e188c6.webp'), -- Cosecha Tardía | Cosecha Tardía Dulce 750cc | 750ml
  ('c8dcd9b0-594f-49e8-8d86-a200727de6ad', '/productos/c8dcd9b0-594f-49e8-8d86-a200727de6ad.webp'), -- Aconcagua | Aconcagua Verde (Lima) 750cc | 750ml
  ('cb453afc-7f3f-49f7-8427-9fca3ed94301', '/productos/cb453afc-7f3f-49f7-8427-9fca3ed94301.webp'), -- Toneles | Tonel 14 chardonnay 2018 | 750ml
  ('cb48e94e-0af7-4c8b-a230-c52d2284912e', '/productos/cb48e94e-0af7-4c8b-a230-c52d2284912e.webp'), -- Sur | Sur NARANJA | 700ml
  ('ccb0a68f-a359-4705-8ba9-c789bd357503', '/productos/ccb0a68f-a359-4705-8ba9-c789bd357503.webp'), -- Amado | Amado SYRAH ROSÉ DULCE NATURAL | 750ml
  ('ce43e38e-01d6-41d0-a828-75a4f15eb217', '/productos/ce43e38e-01d6-41d0-a828-75a4f15eb217.webp'), -- Sernova | Sernova Caribbean Blend | 750ml
  ('cfa1c926-d0a5-46f7-bb93-71f371aab5ad', '/productos/cfa1c926-d0a5-46f7-bb93-71f371aab5ad.webp'), -- Finca Gabriel | Finca Gabriel MALBEC | 750ml
  ('d049c09a-a337-418d-a57e-cb012489d0c0', '/productos/d049c09a-a337-418d-a57e-cb012489d0c0.webp'), -- Sinergia | Sinergia ROSADO | 750ml
  ('d0c1cf88-8553-4f44-8adf-537a9831eee3', '/productos/d0c1cf88-8553-4f44-8adf-537a9831eee3.webp'), -- Callia | Callia CRIOLLA | 750ml
  ('d1544af6-71d8-43ff-8537-cca0414ec66b', '/productos/d1544af6-71d8-43ff-8537-cca0414ec66b.webp'), -- Fabre Montmayor | Fabre M Reserva CABERNET S 2019 | 750ml
  ('d286abae-cbc4-4160-be96-e32fb2d26c46', '/productos/d286abae-cbc4-4160-be96-e32fb2d26c46.webp'), -- A contramano | A Contramano BLANCO | 750ml
  ('d53c347e-2edf-417b-b0e9-c5b79e3509f3', '/productos/d53c347e-2edf-417b-b0e9-c5b79e3509f3.webp'), -- Fabre Montmayor | H.J Fabre MALBEC CABERNET FRANC | 750ml
  ('d55ed69f-65ec-4540-be6e-226e8b6fb878', '/productos/d55ed69f-65ec-4540-be6e-226e8b6fb878.webp'), -- Marcelo Pelleriti | Pink Flood ROSÉ | 750ml
  ('d66bcd19-e249-4346-85a5-bbb979f20ab1', '/productos/d66bcd19-e249-4346-85a5-bbb979f20ab1.webp'), -- Fabre Montmayor | Fabre M RESERVA MALBEC 2019 | 750ml
  ('d6d6307d-d23b-44fe-b829-a1afa64e7b32', '/productos/d6d6307d-d23b-44fe-b829-a1afa64e7b32.webp'), -- Chateau subsonico | Chateau subsonico MALBEC CABERNET SAUVIGNON | 750ml
  ('d99e20c7-e356-40cd-af06-fc1483ee9460', '/productos/d99e20c7-e356-40cd-af06-fc1483ee9460.webp'), -- Legui | Legui | 750ml
  ('dc31cf93-652b-4589-b34f-a718a0ce4b4c', '/productos/dc31cf93-652b-4589-b34f-a718a0ce4b4c.webp'), -- Aristides | Aristides AMISTELADO | 750ml
  ('dd906f01-488f-434f-bf86-4de4da40d693', '/productos/dd906f01-488f-434f-bf86-4de4da40d693.webp'), -- Alzamora | Alzamora Malbec 750cc | 750ml
  ('df0da25c-d69f-43b9-9660-0e3bfcd15613', '/productos/df0da25c-d69f-43b9-9660-0e3bfcd15613.webp'), -- La Puerta | La Puerta MALBEC | 750ml
  ('e3698f0d-000c-4f55-9f46-ce73ef394f59', '/productos/e3698f0d-000c-4f55-9f46-ce73ef394f59.webp'), -- Fabre Montmayor | Fabre montmayor GRAN RESERVA MALBEC | 750ml
  ('e3e36915-4cc0-49ee-b99c-7f2e159fd646', '/productos/e3e36915-4cc0-49ee-b99c-7f2e159fd646.webp'), -- 4 Gatos locos | 4 Gatos locos MALBEC | 750ml
  ('e5826f16-957f-4538-b655-f977d1db7ad4', '/productos/e5826f16-957f-4538-b655-f977d1db7ad4.webp'), -- Bar pubs | Bar pus FRUTILLA | 1l
  ('e5ca5c61-e45c-4d13-9075-8928892af4e1', '/productos/e5ca5c61-e45c-4d13-9075-8928892af4e1.webp'), -- Dada | Dada malbec cabernet | 750ml
  ('e8e7c342-a3f0-4426-a5dd-e43469eac366', '/productos/e8e7c342-a3f0-4426-a5dd-e43469eac366.webp'), -- Cocoliche | Cocoliche Cabernet Sauvignon 750cc | 750ml
  ('e8ededa3-40ce-451f-beee-3102e3cbdf7d', '/productos/e8ededa3-40ce-451f-beee-3102e3cbdf7d.webp'), -- Salentein | Salentein primus MALBEC | 750ml
  ('e91c834a-990c-4e03-a0f5-de1593aad468', '/productos/e91c834a-990c-4e03-a0f5-de1593aad468.webp'), -- Jorge Rubio | Marginal JR | 750ml
  ('ea9c2ea8-5b5f-421a-adaa-c9e67823bcda', '/productos/ea9c2ea8-5b5f-421a-adaa-c9e67823bcda.webp'), -- Penitente | Penitente MALBEC CABERNET FRAN | 750ml
  ('ead8f903-ed3e-4bb7-a8ab-2d96c8480864', '/productos/ead8f903-ed3e-4bb7-a8ab-2d96c8480864.webp'), -- Finca Gabriel | Finca Gabriel CHARDONNAY | 750ml
  ('eb1dc5d2-3b25-4720-8732-117663b7df81', '/productos/eb1dc5d2-3b25-4720-8732-117663b7df81.webp'), -- Argentina Wild | Argentina Wild Flores Salvajes 750cc | 750ml
  ('eb5aa628-f2c5-457b-b5f4-f2fe1b7497ef', '/productos/eb5aa628-f2c5-457b-b5f4-f2fe1b7497ef.webp'), -- Aristides | Aristides MERLOT | 750ml
  ('ed0a6f6e-ef6c-4afd-9af6-31d23136f874', '/productos/ed0a6f6e-ef6c-4afd-9af6-31d23136f874.webp'), -- DF | DF CHILLANGOS dorado | 750ml
  ('edc41b42-d34a-4d8b-835b-8efac0185290', '/productos/edc41b42-d34a-4d8b-835b-8efac0185290.webp'), -- Pokhara | Pokhara CABERNET MERLOT | 750ml
  ('ee28f3ae-cf6e-410c-ae2f-353e3ff7ed34', '/productos/ee28f3ae-cf6e-410c-ae2f-353e3ff7ed34.webp'), -- Santa Julia | Tintillo MALBEC BONARDA | 750ml
  ('f466a2ec-dee7-4a21-b621-8060c9a48017', '/productos/f466a2ec-dee7-4a21-b621-8060c9a48017.webp'), -- Cafayate | Cafayate MALBEC | 750ml
  ('f5821995-ca82-4dfb-beac-f2d071326dce', '/productos/f5821995-ca82-4dfb-beac-f2d071326dce.webp'), -- Nieto Senetiner | Nieto senetiner BRUT NATURE GRAND CUVEE | 750ml
  ('f6e74727-2bd5-463b-9f93-e06fe645c439', '/productos/f6e74727-2bd5-463b-9f93-e06fe645c439.webp'), -- Mosquita Muerta | Mosquita Muerta Black BLEND DE CABERNET | 750ml
  ('f795d1f5-37b2-4469-8ebe-87d6f30c81ac', '/productos/f795d1f5-37b2-4469-8ebe-87d6f30c81ac.webp'), -- Cafayate | Cafayate RESERVA MALBEC | 750ml
  ('fda6bde6-a154-4a71-ab59-f767fe2c6ebb', '/productos/fda6bde6-a154-4a71-ab59-f767fe2c6ebb.webp')  -- Tute | Tute MALBEC | 750ml
) as v(id, url)
where s.id = v.id::uuid
  and s.imagen_url is null;
