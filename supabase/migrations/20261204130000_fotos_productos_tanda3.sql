-- Fotos de producto para la tienda online: tanda 3 (productos con stock y resto del catalogo).
--
-- 330 SKUs. Las imagenes ya estan en public/productos/<sku_id>.webp, dentro del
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
  ('662303fa-7295-41be-a0a1-9eba61c2f4a4', '/productos/662303fa-7295-41be-a0a1-9eba61c2f4a4.webp'), -- The Mula | The Mula BLUEBERRY Botellin 500 | 500ml
  ('7840bc9a-fd10-44c0-8462-0043a9f9f435', '/productos/7840bc9a-fd10-44c0-8462-0043a9f9f435.webp'), -- Las Perdices | Partridge CHARDONNAY DULCE N | 750ml
  ('9d41c4fa-2cd2-4c67-9841-fe7d669f7566', '/productos/9d41c4fa-2cd2-4c67-9841-fe7d669f7566.webp'), -- Salentein | Salentein  Blanc de Noirs | 750ml
  ('ab18f8a5-5366-46ed-9395-22ef7e87c528', '/productos/ab18f8a5-5366-46ed-9395-22ef7e87c528.webp'), -- Lay's | Lays queso crema y cebolla | 77g
  ('d6e921a4-3b7d-4a7a-976e-e946b9a5e0c5', '/productos/d6e921a4-3b7d-4a7a-976e-e946b9a5e0c5.webp'), -- Merle | Merle Pink 750cc | 750ml
  ('e054b502-eadc-4979-a5fa-97e3aa26fbdb', '/productos/e054b502-eadc-4979-a5fa-97e3aa26fbdb.webp'), -- Portillo | Portillo Naranjo Dulce 750cc | 750ml
  ('07a021f1-9596-406f-b537-ec4b7727bc8f', '/productos/07a021f1-9596-406f-b537-ec4b7727bc8f.webp'), -- Estrella Galicia | Estrella Galicia Porron | 355ml
  ('0fa46f1e-b1a7-458b-9c6e-3f3912e47729', '/productos/0fa46f1e-b1a7-458b-9c6e-3f3912e47729.webp'), -- Aquarius | Aquarius Limonada | 1.5l
  ('14a86b1b-6bfc-419f-a265-92daf05b05dd', '/productos/14a86b1b-6bfc-419f-a265-92daf05b05dd.webp'), -- Killka | Killka Chardonnay 750cc | 750ml
  ('1582f7e1-b52b-43f2-b9af-0a1ee8eaf048', '/productos/1582f7e1-b52b-43f2-b9af-0a1ee8eaf048.webp'), -- Monster | Monster Ultra Sunrise | 473ml
  ('2109b320-4f3e-4a8a-8fa5-d6e68475028a', '/productos/2109b320-4f3e-4a8a-8fa5-d6e68475028a.webp'), -- Aristides | Aristides CABERNET SAUVIGNON | 750ml
  ('380a88d8-8d9b-42fe-8f62-f2e3fe3c812b', '/productos/380a88d8-8d9b-42fe-8f62-f2e3fe3c812b.webp'), -- Faxe | Faxe 10% Lata 1L | 1000ml
  ('5aebb3a8-797d-4c3f-85d7-9e77642116f5', '/productos/5aebb3a8-797d-4c3f-85d7-9e77642116f5.webp'), -- Angelica zapata | Angelica zapata CABERNET FRANC | 750ml
  ('6b7fff03-65fc-45cf-8679-9ad132b77be7', '/productos/6b7fff03-65fc-45cf-8679-9ad132b77be7.webp'), -- 1888 | Sidra 1888 750cc | 750ml
  ('79a36794-d67f-4490-a92f-ea5d1e691de5', '/productos/79a36794-d67f-4490-a92f-ea5d1e691de5.webp'), -- Santa Julia | Santa Julia PINOT NOIR | 750ml
  ('7d45c824-6b32-4dcc-84f4-f6aa15c0dcb6', '/productos/7d45c824-6b32-4dcc-84f4-f6aa15c0dcb6.webp'), -- Chateau subsonico | Chateau subsonico MALBEC ANCELOTTA | 750ml
  ('7ea595ef-2a4b-4d23-ba7d-424dc655252d', '/productos/7ea595ef-2a4b-4d23-ba7d-424dc655252d.webp'), -- Las Perdices | Las Perdices Sauvignon Blanc 750cc | 750ml
  ('80989066-dae0-40a2-b0b4-3079d62d0716', '/productos/80989066-dae0-40a2-b0b4-3079d62d0716.webp'), -- Mosquita Muerta | Pispi BLEND DE TINTAS | 750ml
  ('8b3edfb4-a763-407c-806d-c9cc4d1d9c47', '/productos/8b3edfb4-a763-407c-806d-c9cc4d1d9c47.webp'), -- Callia | Callia TINTO DULCE | 750ml
  ('8ba1987e-faae-4a7f-9ab5-c23b564d850d', '/productos/8ba1987e-faae-4a7f-9ab5-c23b564d850d.webp'), -- Skyy | Skyy Clásico 750cc | 750ml
  ('a118aaab-53f6-44af-b5ed-3b98e6fd8edc', '/productos/a118aaab-53f6-44af-b5ed-3b98e6fd8edc.webp'), -- Antares | Antares LAGER | 473ml
  ('d6ebdbeb-4df6-4748-9519-02b77423dab9', '/productos/d6ebdbeb-4df6-4748-9519-02b77423dab9.webp'), -- Abrasado | Abrasado MALBEC TERROIR S | 750ml
  ('e4228fb1-4369-457f-8f9c-8e4d2ad418c5', '/productos/e4228fb1-4369-457f-8f9c-8e4d2ad418c5.webp'), -- Las Perdices | Partridge CABERNET SAUVIGNON | 750ml
  ('ece9de91-ad06-4828-81bb-cd1b5c7d21e3', '/productos/ece9de91-ad06-4828-81bb-cd1b5c7d21e3.webp'), -- Benjamín | Benjamín Dulce 750cc | 750ml
  ('ff00c2d8-77fa-4915-86a6-995af4b9bd0d', '/productos/ff00c2d8-77fa-4915-86a6-995af4b9bd0d.webp'), -- Rutini | Rutini Malbec 750cc | 750ml
  ('04188e3a-54e6-4469-9f95-a9143537b574', '/productos/04188e3a-54e6-4469-9f95-a9143537b574.webp'), -- Colomé | Colomé Malbec 750cc | 750ml
  ('061121ba-0119-4831-a05c-88e009cc2109', '/productos/061121ba-0119-4831-a05c-88e009cc2109.webp'), -- Aconcagua | Aconcagua Rosa (Frutos Rojos) 750cc | 750ml
  ('16bb2405-2e22-418d-94d3-6d80b0a66159', '/productos/16bb2405-2e22-418d-94d3-6d80b0a66159.webp'), -- Coca-Cola | Coca Cola 500cc | 500ml
  ('2926a912-1f60-4339-966a-ecd532ec24dd', '/productos/2926a912-1f60-4339-966a-ecd532ec24dd.webp'), -- Alambrado | Alambrado Cabernet Franc 750cc | 750ml
  ('35e1b402-2ddb-4a4f-b1b6-1a41eb678006', '/productos/35e1b402-2ddb-4a4f-b1b6-1a41eb678006.webp'), -- Falasco | Hermandad MALBEC | 750ml
  ('39c61a3d-ebf1-4184-a5db-5af00ea2d655', '/productos/39c61a3d-ebf1-4184-a5db-5af00ea2d655.webp'), -- Gancia | Gancia lata sin alcohol | 473ml
  ('3e0d8a22-360d-4eba-9c28-009808ab3054', '/productos/3e0d8a22-360d-4eba-9c28-009808ab3054.webp'), -- Monster | Monster White Pineaple | 473ml
  ('4c43f5f4-669d-4821-86d0-c8c71bcb1d13', '/productos/4c43f5f4-669d-4821-86d0-c8c71bcb1d13.webp'), -- Jorge Rubio | Privado RESERVA CABERNET SAUVIGNON | 750ml
  ('522bc2e1-3e53-4c94-ad9d-95639962e45e', '/productos/522bc2e1-3e53-4c94-ad9d-95639962e45e.webp'), -- Jorge Rubio | Privado RESERVA CABERNET FRANC | 750ml
  ('5625efac-3876-46df-99d3-c19d96fb0d2a', '/productos/5625efac-3876-46df-99d3-c19d96fb0d2a.webp'), -- Aquarius | Aquarius PERA | 1.5l
  ('56fac9ab-5de7-48b8-951f-cc939da20949', '/productos/56fac9ab-5de7-48b8-951f-cc939da20949.webp'), -- Sernova | Sernova SWEET APPLE PEAR | 700ml
  ('5a908307-3e89-4d3c-80d7-26273e6b3fcc', '/productos/5a908307-3e89-4d3c-80d7-26273e6b3fcc.webp'), -- Cynar | Cynar ORIGINAL | 750ml
  ('5c3b7b0e-2049-42d6-b06b-5cb91c30238b', '/productos/5c3b7b0e-2049-42d6-b06b-5cb91c30238b.webp'), -- Stones | Stones Maracuyá Lata 473cc | 473ml
  ('5d79bf99-116a-4a4d-aee0-1cdd750288cb', '/productos/5d79bf99-116a-4a4d-aee0-1cdd750288cb.webp'), -- Emilia | Emilia Extra Brut 750cc | 750ml
  ('62445a5f-def7-43b1-b779-5830d1d8dba6', '/productos/62445a5f-def7-43b1-b779-5830d1d8dba6.webp'), -- Padrillo | Padrillos PINOT NOIRE | 750ml
  ('635d792f-20c5-4343-9904-3e206db9b370', '/productos/635d792f-20c5-4343-9904-3e206db9b370.webp'), -- Salentein | Portillo SAUVIGNON BLANC | 750ml
  ('7aa76ab8-92ff-4d8b-9c65-202023e544a3', '/productos/7aa76ab8-92ff-4d8b-9c65-202023e544a3.webp'), -- Patagonia | Patagonia Amber Lager 710cc | 710ml
  ('8497d515-dccc-4b1f-8797-141ded06aae8', '/productos/8497d515-dccc-4b1f-8797-141ded06aae8.webp'), -- Aristides | Aristides BLEND ROSE | 750ml
  ('92a7a381-27b0-4a33-be18-e5ed3eea309b', '/productos/92a7a381-27b0-4a33-be18-e5ed3eea309b.webp'), -- Smirnoff | Smirnoff TROPICAL FRUITS | 700ml
  ('9653ce86-8a9e-4389-b871-cae27883783b', '/productos/9653ce86-8a9e-4389-b871-cae27883783b.webp'), -- viñas de balbo | Viñas de balbo | 750ml
  ('983f8800-55d2-467b-9d24-c1e6a74016c1', '/productos/983f8800-55d2-467b-9d24-c1e6a74016c1.webp'), -- Buhero Negro | Fernet Buhero Negro 450cc | 450ml
  ('9b0ec9d3-1573-4121-a9ec-120213a07ac6', '/productos/9b0ec9d3-1573-4121-a9ec-120213a07ac6.webp'), -- Lay's | Lays Jamon Serrano | 77g
  ('9d9da25d-e24a-4176-a729-3911c2db7c7e', '/productos/9d9da25d-e24a-4176-a729-3911c2db7c7e.webp'), -- Abside | Abside MALBEC | 750ml
  ('a13e1771-9340-4a96-b4df-e08b7afbb5a3', '/productos/a13e1771-9340-4a96-b4df-e08b7afbb5a3.webp'), -- Gran Tonel 137 | Gran Tonel 137 MALBEC | 750ml
  ('b270d609-094b-43ad-8da9-a24fab9e7b16', '/productos/b270d609-094b-43ad-8da9-a24fab9e7b16.webp'), -- Salentein | Salentein Malbec Cabernet | 750ml
  ('c494c0ea-a6f2-445d-9839-e039a726796c', '/productos/c494c0ea-a6f2-445d-9839-e039a726796c.webp'), -- Schweppes | Scheweppes POMELO LATA 310 | 310ml
  ('cc1f9516-26d0-4e89-994b-bc6c0b356af3', '/productos/cc1f9516-26d0-4e89-994b-bc6c0b356af3.webp'), -- Aquarius | Aquarius Naranja 2.25 | 2.25ml
  ('d27b465a-fd98-4fc6-b5d4-f88d2dae375f', '/productos/d27b465a-fd98-4fc6-b5d4-f88d2dae375f.webp'), -- Chateau subsonico | Chateau subsonico MALBEC MERLOT | 750ml
  ('d82e457f-464f-4307-8dd1-17289cef9512', '/productos/d82e457f-464f-4307-8dd1-17289cef9512.webp'), -- Uma | Uma MALBEC | 750ml
  ('d8efc185-ddf6-4a2c-8e27-270c94a71871', '/productos/d8efc185-ddf6-4a2c-8e27-270c94a71871.webp'), -- auge | Auge MALBEC ROSE DULCE NATURAL | 750ml
  ('daa7372a-1c7e-445f-a98b-55a7748de3c9', '/productos/daa7372a-1c7e-445f-a98b-55a7748de3c9.webp'), -- Skyy | Skyy JUNGLE | 700ml
  ('ebaa96ba-a6a8-4480-b292-e5e30a4e322e', '/productos/ebaa96ba-a6a8-4480-b292-e5e30a4e322e.webp'), -- Powerade | Powerade AZUL | 500ml
  ('f1450a3d-9e34-4b81-a39c-56b817e6b193', '/productos/f1450a3d-9e34-4b81-a39c-56b817e6b193.webp'), -- Johnnie Walker | Johnnie Walker Blonde 750cc | 750ml
  ('f18ef9c4-e925-4ce9-9e37-9a5c550e0f22', '/productos/f18ef9c4-e925-4ce9-9e37-9a5c550e0f22.webp'), -- Falasco | Hermandad BLEND | 750ml
  ('f8347c65-9311-4006-afb6-cea7af474d6e', '/productos/f8347c65-9311-4006-afb6-cea7af474d6e.webp'), -- Sernova | Sernova CLASICO | 700ml
  ('fa284b89-e3d4-4e9d-a095-a89ebdcfc653', '/productos/fa284b89-e3d4-4e9d-a095-a89ebdcfc653.webp'), -- Sur de los Andes | Sur de los Andes MALBEC | 750ml
  ('fbff48c5-ba97-4ddb-9ffe-0d9a04c5eaf9', '/productos/fbff48c5-ba97-4ddb-9ffe-0d9a04c5eaf9.webp'), -- La Máquina | La Maquina Malbec 750cc | 750ml
  ('027ef387-cae2-4244-b35b-779014cb1212', '/productos/027ef387-cae2-4244-b35b-779014cb1212.webp'), -- Bacardí | Bacardi carta blanca | 700ml
  ('0599c9d2-cc28-4c1e-b0c1-103a43813d7b', '/productos/0599c9d2-cc28-4c1e-b0c1-103a43813d7b.webp'), -- Amstel | Amstel Retornable 1L | 1000ml
  ('0e2e3ccd-86d3-4acf-b9a2-dfd6176f0ab2', '/productos/0e2e3ccd-86d3-4acf-b9a2-dfd6176f0ab2.webp'), -- Portillo | Portillo TEMPRANILLO | 750ml
  ('1fe388b0-eac8-4750-982d-41ad6a24af30', '/productos/1fe388b0-eac8-4750-982d-41ad6a24af30.webp'), -- Andes | Andes ROJA RETORNABLE | 1l
  ('21509a5e-661b-4507-828e-5ea2d0494716', '/productos/21509a5e-661b-4507-828e-5ea2d0494716.webp'), -- Restinga | Restinga Cerámica 750cc | 750ml
  ('247ad682-f780-4281-9353-0d03ce496714', '/productos/247ad682-f780-4281-9353-0d03ce496714.webp'), -- Chacabuco | Chacabuco MALBEC | 750ml
  ('266c58c8-bf7a-4dbe-88b7-d9dd0839af22', '/productos/266c58c8-bf7a-4dbe-88b7-d9dd0839af22.webp'), -- Animal | Animal Malbec 750cc | 750ml
  ('29a78124-6b5c-423c-ae94-73c132c5fb67', '/productos/29a78124-6b5c-423c-ae94-73c132c5fb67.webp'), -- Las Perdices | Las Perdices RED BLEND | 750ml
  ('2a77a468-08b1-4b0a-b7de-424f1c87fb7b', '/productos/2a77a468-08b1-4b0a-b7de-424f1c87fb7b.webp'), -- Aristides | Aristides MALBEC | 750ml
  ('2f3e18b0-a47b-4dda-9571-70714aac0957', '/productos/2f3e18b0-a47b-4dda-9571-70714aac0957.webp'), -- Bulldog | Bulldog LONDON DRY | 700ml
  ('3d0d6c91-3148-4ed1-a0b8-f3e17df6bfca', '/productos/3d0d6c91-3148-4ed1-a0b8-f3e17df6bfca.webp'), -- Jack Daniel's | Jack Daniel´s BlackBerry | 700ml
  ('4840a1fa-82bb-495f-b809-03735d09eb7f', '/productos/4840a1fa-82bb-495f-b809-03735d09eb7f.webp'), -- Ades | Ades Soja Naranja | 200ml
  ('4c3e14a4-07ee-4e9d-9c1a-b7eadb19e314', '/productos/4c3e14a4-07ee-4e9d-9c1a-b7eadb19e314.webp'), -- Sernova | Sernova ICE POP | 700ml
  ('575bee09-e26a-4e35-b7e2-97011bbf3c4c', '/productos/575bee09-e26a-4e35-b7e2-97011bbf3c4c.webp'), -- Lay's | Lays LIMON Y HIERBAS | 77g
  ('5828b7b4-8255-4899-9366-4983fdd1a17f', '/productos/5828b7b4-8255-4899-9366-4983fdd1a17f.webp'), -- Jorge Rubio | Privado RESERVA TEMPRANILLO | 750ml
  ('5e6c8ddb-2cea-4b6c-84b4-f366aceafcd0', '/productos/5e6c8ddb-2cea-4b6c-84b4-f366aceafcd0.webp'), -- Cordero | BAG IN BOX CORDERO CON PIEL DE LOBO | 3l
  ('63f68bed-6667-41f7-8978-8a1289b6b3b4', '/productos/63f68bed-6667-41f7-8978-8a1289b6b3b4.webp'), -- Malaria | Malaria ORIGINAL | 700ml
  ('681a9e6f-0318-4f87-b5eb-2d57e67af432', '/productos/681a9e6f-0318-4f87-b5eb-2d57e67af432.webp'), -- Callia | Callia EXTRA BRUT | 750ml
  ('6986e45f-f1c5-4b40-8820-2c84a5154e60', '/productos/6986e45f-f1c5-4b40-8820-2c84a5154e60.webp'), -- Pasaron Cosas | Pasaron cosas MANGO AND PEACH 750 | 750ml
  ('6f3f2304-a3f5-4614-8cd3-7e00d321f149', '/productos/6f3f2304-a3f5-4614-8cd3-7e00d321f149.webp'), -- Luigi Bosca | Luigi Bosca CORTE | 750ml
  ('6f49f520-aafa-4b34-b556-4fc8c0239310', '/productos/6f49f520-aafa-4b34-b556-4fc8c0239310.webp'), -- Johnnie Walker | Johnnie Walker Red Label 750cc | 750ml
  ('7d596751-cd58-44b4-ab18-239ac9602a2d', '/productos/7d596751-cd58-44b4-ab18-239ac9602a2d.webp'), -- Las Perdices | BAG IN BOX Las perdices red blend | 3l
  ('7f0177d7-9eff-405e-9a79-e9242e31700e', '/productos/7f0177d7-9eff-405e-9a79-e9242e31700e.webp'), -- Absolut | Absolut raspberri | 700ml
  ('8359a43c-5f71-429d-811a-7780db8348ac', '/productos/8359a43c-5f71-429d-811a-7780db8348ac.webp'), -- Sprite | Sprite 500cc | 500ml
  ('8965044f-a9d2-4f9e-a6a0-835ece5f87c5', '/productos/8965044f-a9d2-4f9e-a6a0-835ece5f87c5.webp'), -- Coca-Cola | Coca Cola ZERO LATA 354 | 354ml
  ('8c9654e5-93e5-4ab5-8c0e-189cd4c04e09', '/productos/8c9654e5-93e5-4ab5-8c0e-189cd4c04e09.webp'), -- Fabre Montmayor | Fabre Montmayor RESERVA CHARDONNAY | 750ml
  ('9491527f-d000-4e90-9b0f-fe593046019a', '/productos/9491527f-d000-4e90-9b0f-fe593046019a.webp'), -- Escorihuela gascon | Escorihuela Gascon CABERNET SAUVIGNON | 750ml
  ('96806878-a3fe-46b6-8ea3-27dc80d3a969', '/productos/96806878-a3fe-46b6-8ea3-27dc80d3a969.webp'), -- Sernova | Sernova WILD BERRIES | 700ml
  ('97a586f8-4211-42fd-933b-ac5abf1166bc', '/productos/97a586f8-4211-42fd-933b-ac5abf1166bc.webp'), -- Callia | Callia Blanco Dulce 750cc | 750ml
  ('a23529e5-f39d-4320-811c-898b856cbe9c', '/productos/a23529e5-f39d-4320-811c-898b856cbe9c.webp'), -- Monster | Monster Pipeline punch | 473ml
  ('ad83f73d-4eb4-4a5f-aa30-9c166fa097f6', '/productos/ad83f73d-4eb4-4a5f-aa30-9c166fa097f6.webp'), -- Heredero | Heredero TANGERINE/MANDARINA | 700ml
  ('ba75a37e-7381-4899-857a-26ec736852d7', '/productos/ba75a37e-7381-4899-857a-26ec736852d7.webp'), -- Emilia | Emilia CHARDONNAY | 750ml
  ('bb876a49-aba9-4184-82dc-162f9c144b2e', '/productos/bb876a49-aba9-4184-82dc-162f9c144b2e.webp'), -- Absolut | Absolut Vainilla | 750ml
  ('bf9eeb5a-5190-4f62-82ae-6aa284f8984c', '/productos/bf9eeb5a-5190-4f62-82ae-6aa284f8984c.webp'), -- Civit 757 | Civit 757 malbec 2022 | 750ml
  ('c0e04a8c-de98-410c-976d-7f0d76f95869', '/productos/c0e04a8c-de98-410c-976d-7f0d76f95869.webp'), -- Emilia | Emilia CABERNET SAUVIGNON | 750ml
  ('c1c2d319-b9eb-4131-87e0-39e4d3b16d98', '/productos/c1c2d319-b9eb-4131-87e0-39e4d3b16d98.webp'), -- Privado | Privado RESERVA BONARDA | 750ml
  ('c5526453-72a6-4d6c-ac67-6ca3c890627f', '/productos/c5526453-72a6-4d6c-ac67-6ca3c890627f.webp'), -- Aconcagua | Aconcagua Azul 750cc | 750ml
  ('c79c4c05-a5cc-488b-a9d8-a63120b9493e', '/productos/c79c4c05-a5cc-488b-a9d8-a63120b9493e.webp'), -- Trumpeter | Trumpeter Chardonnay 750cc | 750ml
  ('c9456024-27f1-4272-a409-16fa5df1065a', '/productos/c9456024-27f1-4272-a409-16fa5df1065a.webp'), -- Aquarius | Aquarius PERA 500 | 500ml
  ('c972ddd7-0020-4e11-9a48-94a580e76d37', '/productos/c972ddd7-0020-4e11-9a48-94a580e76d37.webp'), -- Portillo | Portillo Dulce Natural 750cc | 750ml
  ('d61ff0d1-b28a-4f5a-88db-704a96964aaf', '/productos/d61ff0d1-b28a-4f5a-88db-704a96964aaf.webp'), -- Ades | Ades Soja Frutas Tropicales | 200ml
  ('df1c859c-4513-4b8b-9332-76565a09c767', '/productos/df1c859c-4513-4b8b-9332-76565a09c767.webp'), -- Nieto Senetiner | Nieto Senetiner Extra Brut mango negro | 750ml
  ('e01d0e09-12b1-4d30-9f28-1c8471b3d9e1', '/productos/e01d0e09-12b1-4d30-9f28-1c8471b3d9e1.webp'), -- Monster | Monster THE DOCTOR | 473ml
  ('e6dccf82-7dc8-4a80-9a7e-a887e6d36c07', '/productos/e6dccf82-7dc8-4a80-9a7e-a887e6d36c07.webp'), -- Dr. Lemon | Dr Lemon POMELO | 1l
  ('e7d42a01-b4b5-439d-95ea-7c901558c18d', '/productos/e7d42a01-b4b5-439d-95ea-7c901558c18d.webp'), -- Cepita | Cepita Multifruta | 200ml
  ('ec095f11-1d7c-41a8-abfe-759fbe9aafef', '/productos/ec095f11-1d7c-41a8-abfe-759fbe9aafef.webp'), -- Tucumen | Tucumen MALBEC | 750ml
  ('ed664832-c19d-4250-9f2e-c4fd5bbaffcf', '/productos/ed664832-c19d-4250-9f2e-c4fd5bbaffcf.webp'), -- Amarula | Amarula Cream | 750ml
  ('ef6a47ec-00ea-40fe-9305-709b02a32e43', '/productos/ef6a47ec-00ea-40fe-9305-709b02a32e43.webp'), -- Cutty Sark | Cutty Sark 750cc | 750ml
  ('f4b8d680-7746-4684-a4c9-4e670766a0df', '/productos/f4b8d680-7746-4684-a4c9-4e670766a0df.webp'), -- Emilia | Emilia ROSE MALBEC D NATURAL | 750ml
  ('03166edd-cc10-41e2-b022-8bf7a96f5867', '/productos/03166edd-cc10-41e2-b022-8bf7a96f5867.webp'), -- Heredero | Heredero POMELO ROSADO | 700ml
  ('036d5d50-dd44-41fb-93e6-addde0eb13d5', '/productos/036d5d50-dd44-41fb-93e6-addde0eb13d5.webp'), -- Ajenjo | Ajenjo Vermut Rosso | 750ml
  ('050cc125-25cc-4795-9cfe-820bed88b94e', '/productos/050cc125-25cc-4795-9cfe-820bed88b94e.webp'), -- Origen | Origen MALBEC | 750ml
  ('07b7a7bd-17de-4aea-86ad-c92f95402fb4', '/productos/07b7a7bd-17de-4aea-86ad-c92f95402fb4.webp'), -- Las Perdices | Las Perdices TORRONTES DULCE | 750ml
  ('0922033f-4151-4004-95ab-ceac0ff041ee', '/productos/0922033f-4151-4004-95ab-ceac0ff041ee.webp'), -- Santa Julia | Santa Julia CABERNET SAUVIGNON | 750ml
  ('0a2fa812-b22d-419f-b8f6-f08bac5b2ab1', '/productos/0a2fa812-b22d-419f-b8f6-f08bac5b2ab1.webp'), -- Fuego Blanco | Contraviento BLEND DE TINTAS | 750ml
  ('0ad5c2c5-2ec8-4d29-bde4-a92f188e7810', '/productos/0ad5c2c5-2ec8-4d29-bde4-a92f188e7810.webp'), -- Finca Gabriel | Finca Gabriel Dulce Natural 750cc | 750ml
  ('1376cc6b-5ac2-4543-b43f-72e8034a0cb7', '/productos/1376cc6b-5ac2-4543-b43f-72e8034a0cb7.webp'), -- Mosquita Muerta | Mosquita Muerta BLEND DE TINTAS | 750ml
  ('1430bec1-8fa3-4d0d-89e2-4e69a61a920d', '/productos/1430bec1-8fa3-4d0d-89e2-4e69a61a920d.webp'), -- Puna | Puna RESERVA MALBEC | 750ml
  ('151c5167-56f6-465e-b155-096a52645593', '/productos/151c5167-56f6-465e-b155-096a52645593.webp'), -- Ajenjo | Ajenjo Vermut Rojo | 750ml
  ('15e8f21e-0a9e-4307-861f-1b606016117f', '/productos/15e8f21e-0a9e-4307-861f-1b606016117f.webp'), -- Ajenjo | Ajenjo vermut dry | 750ml
  ('1837c48c-c8a3-4de3-b382-6d9cc3c53ff1', '/productos/1837c48c-c8a3-4de3-b382-6d9cc3c53ff1.webp'), -- Chandon | Chandon Delice | 750ml
  ('1cbd9fa0-c254-450e-9f30-bc3554e2f92c', '/productos/1cbd9fa0-c254-450e-9f30-bc3554e2f92c.webp'), -- La Celia | La Celia RESERVA MALBEC | 750ml
  ('225399b3-fb06-49fa-8b04-36b6570c5f3e', '/productos/225399b3-fb06-49fa-8b04-36b6570c5f3e.webp'), -- Campari | Campari 450cc | 450ml
  ('225a783c-e899-4181-8436-c9b4d73462c1', '/productos/225a783c-e899-4181-8436-c9b4d73462c1.webp'), -- Alma Mora | Alma mora CHARDONNAY BLANCO | 750ml
  ('2c526468-1cde-4ca0-a754-b2edbb16e4fc', '/productos/2c526468-1cde-4ca0-a754-b2edbb16e4fc.webp'), -- Circus | Circus MALBEC | 750ml
  ('2d7106b9-4dfe-4e2c-8b1a-a708884f4f8b', '/productos/2d7106b9-4dfe-4e2c-8b1a-a708884f4f8b.webp'), -- Coco Bongo | Coco Bongo 750cc | 750ml
  ('2ecafdfb-a53c-47b6-8a7d-830b2553dd7e', '/productos/2ecafdfb-a53c-47b6-8a7d-830b2553dd7e.webp'), -- Smirnoff | Smirnoff CITRUS | 700ml
  ('2f04ff8d-cf19-4cd3-8ecc-1bcb5bc1d9f3', '/productos/2f04ff8d-cf19-4cd3-8ecc-1bcb5bc1d9f3.webp'), -- Tía María | Tía María Crema 750cc | 690ml
  ('30bf1f8c-e865-418a-94b5-0de9ae693415', '/productos/30bf1f8c-e865-418a-94b5-0de9ae693415.webp'), -- Schweppes | Schweppes CITRUS | 1.5l
  ('3140fc05-74df-4159-9c45-eb7ab0f1733c', '/productos/3140fc05-74df-4159-9c45-eb7ab0f1733c.webp'), -- Cordero | Cordero EXTRA BRUT | 750ml
  ('3a878bf9-6457-4bc0-ae87-ee84df940e62', '/productos/3a878bf9-6457-4bc0-ae87-ee84df940e62.webp'), -- Novecento Raices | Novecento Raices MALBEC | 750ml
  ('41528e7e-f7fb-43e7-a537-62bbd2015cfc', '/productos/41528e7e-f7fb-43e7-a537-62bbd2015cfc.webp'), -- Grant's | Grant's Litro | 1000ml
  ('48261a13-e531-4edb-95f5-e254bae2f5e7', '/productos/48261a13-e531-4edb-95f5-e254bae2f5e7.webp'), -- Salentein | Salentein Extra Brut | 750ml
  ('496f4963-f9fc-4bf0-a8f3-1da5145761d8', '/productos/496f4963-f9fc-4bf0-a8f3-1da5145761d8.webp'), -- Portillo | Portillo SYRAH | 750ml
  ('4a43c87a-2bde-4de7-8b01-7ab9ebd4c607', '/productos/4a43c87a-2bde-4de7-8b01-7ab9ebd4c607.webp'), -- Lay's | Lays Panceta | 77g
  ('4a85a898-f5a2-4413-8629-32960c6a356a', '/productos/4a85a898-f5a2-4413-8629-32960c6a356a.webp'), -- El Buscador Obstinado | El Buscador Obstinado 750cc | 750ml
  ('52934347-1057-4d55-bdbb-cf53a5315a51', '/productos/52934347-1057-4d55-bdbb-cf53a5315a51.webp'), -- Killka | Killka CORTE DE TINTAS | 750ml
  ('603e9010-b53f-4399-9b27-6c600d87f089', '/productos/603e9010-b53f-4399-9b27-6c600d87f089.webp'), -- Burnett's | Burnetts 1L | 1l
  ('631bcaf1-5842-47c7-b7fd-03ad0fdfb1b9', '/productos/631bcaf1-5842-47c7-b7fd-03ad0fdfb1b9.webp'), -- Ricardo Santos | Ricardo Santos MALBEC | 750ml
  ('65683fc4-6c4f-4fee-8f3b-fe0fdcf1a72c', '/productos/65683fc4-6c4f-4fee-8f3b-fe0fdcf1a72c.webp'), -- Tres Plumas | Tres plumas melon | 700ml
  ('658cebc0-67fe-4ec1-ac42-ab2a9dcc739d', '/productos/658cebc0-67fe-4ec1-ac42-ab2a9dcc739d.webp'), -- Malaria | Malaria LONDON DRY | 700ml
  ('68af94d7-0e9c-4c65-b337-66a81497c768', '/productos/68af94d7-0e9c-4c65-b337-66a81497c768.webp'), -- Terrier | Terrier CITRIC | 750ml
  ('68cecec5-ea1c-4c4a-8f91-3b8fcb46aefa', '/productos/68cecec5-ea1c-4c4a-8f91-3b8fcb46aefa.webp'), -- Tres Plumas | Tres plumas FRUTILLA | 700ml
  ('6afe1ff9-440f-41b0-8996-54f01910d889', '/productos/6afe1ff9-440f-41b0-8996-54f01910d889.webp'), -- Havana Club | Havana club ESPECIAL | 750ml
  ('701d4612-b8c3-490b-906d-a87d9b6cdbd4', '/productos/701d4612-b8c3-490b-906d-a87d9b6cdbd4.webp'), -- Santa Julia | Santa Julia TORRONTES | 750ml
  ('705acd0e-fb79-4175-88a2-cfc0c70a0e3e', '/productos/705acd0e-fb79-4175-88a2-cfc0c70a0e3e.webp'), -- Absolut | Absolut Peach Durazno | 700ml
  ('7258bfbc-02b5-4b85-b961-43f8a15d7f59', '/productos/7258bfbc-02b5-4b85-b961-43f8a15d7f59.webp'), -- Sprite | Sprite LATA 354 | 354ml
  ('74c241ef-cfa1-48ec-8666-a592963e35d7', '/productos/74c241ef-cfa1-48ec-8666-a592963e35d7.webp'), -- Jameson | Jameson 1Lts | 1000ml
  ('764c2990-f952-4f69-af5c-c4ee980a92ef', '/productos/764c2990-f952-4f69-af5c-c4ee980a92ef.webp'), -- Pringles | Pringles Original | 104g
  ('79306c0b-ec74-4471-a61b-28a80be9671b', '/productos/79306c0b-ec74-4471-a61b-28a80be9671b.webp'), -- Callia | Callia MALBEC | 750ml
  ('79ed64f7-7b6d-4196-9f6e-f9a842666ade', '/productos/79ed64f7-7b6d-4196-9f6e-f9a842666ade.webp'), -- Santa Julia | Santa Julia CUVEE | 750ml
  ('79f0e76e-5fb1-4b49-9327-9134b35b243c', '/productos/79f0e76e-5fb1-4b49-9327-9134b35b243c.webp'), -- Mosquita Muerta | Mosquita Muerta Black MALBEC | 750ml
  ('7a31f466-019d-425b-b22e-a1ba8bd7aeb4', '/productos/7a31f466-019d-425b-b22e-a1ba8bd7aeb4.webp'), -- Bodegas Bianchi | Boca 1905 MALBEC | 750ml
  ('7a61fe49-91ad-413f-9dfd-fab9e4a696ef', '/productos/7a61fe49-91ad-413f-9dfd-fab9e4a696ef.webp'), -- Zaha | Zaha CABERNET FRANC | 750ml
  ('7a6f1e9b-917e-439c-acc1-dc71e2e20a7a', '/productos/7a6f1e9b-917e-439c-acc1-dc71e2e20a7a.webp'), -- Dr. Lemon | Dr lemon 1L | 1l
  ('7f3241f7-2300-4796-a9e6-ad10ba174fad', '/productos/7f3241f7-2300-4796-a9e6-ad10ba174fad.webp'), -- Quilmes | Quilmes Clásica RETORNABLE | 1000ml
  ('8a5364d0-d2b8-408d-9984-276e6c96c6a9', '/productos/8a5364d0-d2b8-408d-9984-276e6c96c6a9.webp'), -- Beefeater | Beefeater Orange 750cc | 750ml
  ('8c4bde12-afeb-4b76-ac01-858a2ab84eec', '/productos/8c4bde12-afeb-4b76-ac01-858a2ab84eec.webp'), -- Civit 757 | Civit 757 CABERNET SAUVIGNON | 750ml
  ('8e31f789-bcfc-4574-9d43-a9a8c8890d75', '/productos/8e31f789-bcfc-4574-9d43-a9a8c8890d75.webp'), -- Tinto Negro | Tinto Negro CABERNET FRANC | 750ml
  ('926067a1-aa87-4131-85b7-765011778192', '/productos/926067a1-aa87-4131-85b7-765011778192.webp'), -- Baggio | Baggio naranja premium | 1l
  ('96dcf708-f9a9-4b14-a785-2fb1e3a7ec80', '/productos/96dcf708-f9a9-4b14-a785-2fb1e3a7ec80.webp'), -- Johnnie Walker | Johnnie Walker Red Label Litro | 1000ml
  ('970841e9-a94b-465b-9937-62233dce94c2', '/productos/970841e9-a94b-465b-9937-62233dce94c2.webp'), -- Patagonia | Patagonia Lager del Sur | 473ml
  ('978b5afa-a822-4ae8-ad82-526ad52d804a', '/productos/978b5afa-a822-4ae8-ad82-526ad52d804a.webp'), -- Las Perdices | Partridge RED BLEND | 750ml
  ('9d3c5642-a849-4c80-9cc9-1a6d4ac09534', '/productos/9d3c5642-a849-4c80-9cc9-1a6d4ac09534.webp'), -- Absolut | Absolut PERA | 700ml
  ('a1e77618-a72f-42b7-85fc-b7ec631daab0', '/productos/a1e77618-a72f-42b7-85fc-b7ec631daab0.webp'), -- José Cuervo | Jose cuervo silver azul | 750ml
  ('a2aaa2a5-fae2-4eb8-bd24-0c265b782f58', '/productos/a2aaa2a5-fae2-4eb8-bd24-0c265b782f58.webp'), -- Las Perdices | Las perdices extra brut | 750ml
  ('a5d3d947-e06e-4b4a-b475-82b955fe4fb9', '/productos/a5d3d947-e06e-4b4a-b475-82b955fe4fb9.webp'), -- Los intocables | Los intocables RED BLEND | 750ml
  ('a5f2bf4d-5b81-41ab-9813-485d7bc12523', '/productos/a5f2bf4d-5b81-41ab-9813-485d7bc12523.webp'), -- Golden Drak | Golden Draak Brewmaster | 330ml
  ('a629338d-ccc2-4b1d-bc1d-bcc70b84445d', '/productos/a629338d-ccc2-4b1d-bc1d-bcc70b84445d.webp'), -- Padrillo | Padrillo Malbec 750cc | 750ml
  ('a63b2e21-a44f-4494-bc6b-5a5aa73db4ec', '/productos/a63b2e21-a44f-4494-bc6b-5a5aa73db4ec.webp'), -- Schweppes | Schweppes GINGER ALE | 310ml
  ('a73cffb0-90d4-45c4-9e31-da15a47229c9', '/productos/a73cffb0-90d4-45c4-9e31-da15a47229c9.webp'), -- José Cuervo | Jose cuervo especial | 750ml
  ('ac3de1f6-b244-4fa2-ae9b-f7a30782e36e', '/productos/ac3de1f6-b244-4fa2-ae9b-f7a30782e36e.webp'), -- Cusenier | Cusenier DULCE DE LECHE | 700ml
  ('b5a4de65-4128-4d8f-888b-d47435ac050c', '/productos/b5a4de65-4128-4d8f-888b-d47435ac050c.webp'), -- Las Perdices | Ala colorada ANCELLOTTA | 750ml
  ('bc8a8019-3df2-433f-8969-c9d71d098e34', '/productos/bc8a8019-3df2-433f-8969-c9d71d098e34.webp'), -- Portillo | Portillo CABERNET SAUVIGNON | 750ml
  ('c1578322-c56c-4c4b-ab97-cc1e759a804c', '/productos/c1578322-c56c-4c4b-ab97-cc1e759a804c.webp'), -- Aconcagua | Aconcagua Naranja (Pomelo Rosado) 750cc | 750ml
  ('cbf16a31-432c-477b-8714-9bc32ed4d673', '/productos/cbf16a31-432c-477b-8714-9bc32ed4d673.webp'), -- Dr. Lemon | Dr Lemon Clasic Limon | 473ml
  ('ce2e9569-956e-49fa-9adf-f9ce81234ac1', '/productos/ce2e9569-956e-49fa-9adf-f9ce81234ac1.webp'), -- Cordero | Cordero BLANCO DULCE | 750ml
  ('d07061fa-0ef3-4bbb-af96-714bae6bd7cd', '/productos/d07061fa-0ef3-4bbb-af96-714bae6bd7cd.webp'), -- Tanqueray | Tanqueray LONDON DRY | 700ml
  ('d2d6d504-d15f-471c-bcc6-89511f7d410e', '/productos/d2d6d504-d15f-471c-bcc6-89511f7d410e.webp'), -- Aconcagua | Aconcagua Blanco (Cardamomo) 750cc | 750ml
  ('d3fe6e21-aca5-47a2-8e0e-93c570618ca6', '/productos/d3fe6e21-aca5-47a2-8e0e-93c570618ca6.webp'), -- Gordon's | Gordons PINK | 700ml
  ('d5c5c529-27d3-40a2-b916-04aee0057939', '/productos/d5c5c529-27d3-40a2-b916-04aee0057939.webp'), -- Lay's | Lay's Ketchup | 77g
  ('d7334e78-3783-42a0-9125-b5847655212a', '/productos/d7334e78-3783-42a0-9125-b5847655212a.webp'), -- Cardu | Cardhu 12 years | 700ml
  ('dd8fe666-9f29-48eb-9183-fd0104a0f10a', '/productos/dd8fe666-9f29-48eb-9183-fd0104a0f10a.webp'), -- Rutini | Rutini MERLOT | 750ml
  ('e197d708-ad5c-4069-83b9-91690e5a6254', '/productos/e197d708-ad5c-4069-83b9-91690e5a6254.webp'), -- Fuego Blanco | Fuego Blanco MALBEC SYRAH | 750ml
  ('edb1e315-21bb-4829-86d3-9911bb247772', '/productos/edb1e315-21bb-4829-86d3-9911bb247772.webp'), -- Salentein | Salentein MALBEC ORGÁNICO | 750ml
  ('efbeecfa-0da6-47f6-814c-87dcb26ba6d0', '/productos/efbeecfa-0da6-47f6-814c-87dcb26ba6d0.webp'), -- New Age | New Age blanco dulce | 750ml
  ('f11704f9-e84f-426c-bc82-eb0d3cbfd12b', '/productos/f11704f9-e84f-426c-bc82-eb0d3cbfd12b.webp'), -- Killka | Killka CABERNET SAUVIGNON | 750ml
  ('f3faa4ca-b43b-40d1-bcfd-a8d8c8e2beea', '/productos/f3faa4ca-b43b-40d1-bcfd-a8d8c8e2beea.webp'), -- Sheridans | Sheridans | 750ml
  ('f5975dae-dcb6-4007-ac29-8a4fce019033', '/productos/f5975dae-dcb6-4007-ac29-8a4fce019033.webp'), -- Gancia | Dr Lemon POMELO VODKA LATA | 473ml
  ('f8ff032e-9510-41ce-a868-fa8a594dfa5c', '/productos/f8ff032e-9510-41ce-a868-fa8a594dfa5c.webp'), -- Malibú | Malibú 750cc | 750ml
  ('fa86c48a-7137-47bb-841a-ff0d51f1709b', '/productos/fa86c48a-7137-47bb-841a-ff0d51f1709b.webp'), -- Chateau subsonico | Chateau Subsonico NARANJO | 750ml
  ('fbe3e3e6-f03c-47e8-9543-f70a37ed218a', '/productos/fbe3e3e6-f03c-47e8-9543-f70a37ed218a.webp'), -- Chandon | Chandon | 750ml
  ('0112ec2f-0658-447a-b151-8504ba1a2be9', '/productos/0112ec2f-0658-447a-b151-8504ba1a2be9.webp'), -- Abrasado | Abrsado Historic Blends MAL BONAR | 750ml
  ('0334c152-d3a8-40eb-b552-58603887fcbd', '/productos/0334c152-d3a8-40eb-b552-58603887fcbd.webp'), -- Alma telteca | Alma Telteca CABERNET SAUVIGNON | 750ml
  ('03929d38-9e73-4d35-8e8f-dcd1bd72f3a4', '/productos/03929d38-9e73-4d35-8e8f-dcd1bd72f3a4.webp'), -- Heredero | Heredero Boysenberry 750cc | 750ml
  ('06266e6f-654c-4275-954a-85307e11c154', '/productos/06266e6f-654c-4275-954a-85307e11c154.webp'), -- Siempre tengo un plan B | Siempre tengo un plan B DULCE NATURAL TORRONTES | 750ml
  ('06b157e2-1f88-4189-b6b4-6705a0c14b33', '/productos/06b157e2-1f88-4189-b6b4-6705a0c14b33.webp'), -- Doña Paula | Doña Paula MALBEC | 750ml
  ('06d05895-ada4-4710-9da3-43141cc98fb2', '/productos/06d05895-ada4-4710-9da3-43141cc98fb2.webp'), -- Dilema | Dilema MALBEC | 750ml
  ('07f68340-01c0-4170-b1cb-e5e710613e86', '/productos/07f68340-01c0-4170-b1cb-e5e710613e86.webp'), -- Pyros | Pyros MALBEC B N4 | 750ml
  ('0897a838-b4cc-44d1-9789-6176445c4b44', '/productos/0897a838-b4cc-44d1-9789-6176445c4b44.webp'), -- Altos Las Hormigas | Altos Las Hormigas MALBEC ORGANIC | 750ml
  ('08d023a4-d8f0-4e10-93b1-2d1182e180bf', '/productos/08d023a4-d8f0-4e10-93b1-2d1182e180bf.webp'), -- Cuesta del Madero | Cuesta del Madero CLASICO | 750ml
  ('0977c0ed-0b01-4a0a-9f66-bf8f520b6587', '/productos/0977c0ed-0b01-4a0a-9f66-bf8f520b6587.webp'), -- Alma telteca | Alma Telteca MALBEC | 750ml
  ('0ebfdb65-302c-48a0-ab89-25992139c04b', '/productos/0ebfdb65-302c-48a0-ab89-25992139c04b.webp'), -- Toneles | Tonel 46 Malbec private selection 2021 | 750ml
  ('0fb48fea-afaa-4035-a761-94db3add1835', '/productos/0fb48fea-afaa-4035-a761-94db3add1835.webp'), -- Whyte y Mackay | Whyte y Mackay 750cc | 750ml
  ('10ef8e41-6208-49ac-a10c-68ab5d2cbf97', '/productos/10ef8e41-6208-49ac-a10c-68ab5d2cbf97.webp'), -- zunzun | Zunzun MALBEC BONARDA | 750ml
  ('128b22b1-2289-4576-a2dd-3084305cf34f', '/productos/128b22b1-2289-4576-a2dd-3084305cf34f.webp'), -- Havana Club | Havana Club 750cc | 750ml
  ('171d4316-1cb8-4b9e-8ef8-fd46be01c95d', '/productos/171d4316-1cb8-4b9e-8ef8-fd46be01c95d.webp'), -- Tonel 46 | Tonel 46 CABERNET SAUVIGNON RESERVA | 750ml
  ('17375911-605f-4ced-a946-58726a07c9b3', '/productos/17375911-605f-4ced-a946-58726a07c9b3.webp'), -- Branca | Branca menta 450 | 450ml
  ('175fc124-ed8e-4d29-9295-6d44bc0c8edb', '/productos/175fc124-ed8e-4d29-9295-6d44bc0c8edb.webp'), -- Gancia | Gancia Hibiscus | 750ml
  ('17877683-7bc4-4991-8dad-43350a79cbb8', '/productos/17877683-7bc4-4991-8dad-43350a79cbb8.webp'), -- Sapo de otro pozo | Sapo de otro pozo BLEND DE TINTAS | 750ml
  ('17b6a865-4add-44cb-a97f-158ab79ca7cf', '/productos/17b6a865-4add-44cb-a97f-158ab79ca7cf.webp'), -- Singleton | The Singleton 15 YEARS | 700ml
  ('181cbf03-38e2-4d75-9257-c0e9cc7b8349', '/productos/181cbf03-38e2-4d75-9257-c0e9cc7b8349.webp'), -- Aime | Aime BLANCO DULCE | 750ml
  ('1af020ca-9d8e-4101-864b-4010eec8e9c5', '/productos/1af020ca-9d8e-4101-864b-4010eec8e9c5.webp'), -- Dada | Dada MALBEC SANGIOVESE | 750ml
  ('1b256a7d-9fdf-44c9-b859-e0f52e56f86f', '/productos/1b256a7d-9fdf-44c9-b859-e0f52e56f86f.webp'), -- Strega | Strega Limoncello 700cc | 700ml
  ('1fbd8136-10d9-4b63-9b89-39b625190102', '/productos/1fbd8136-10d9-4b63-9b89-39b625190102.webp'), -- Marcelo Pelleriti | Marcelo Pellereti BLEND | 750ml
  ('209cad82-631c-42c4-9c30-b0a732e835fd', '/productos/209cad82-631c-42c4-9c30-b0a732e835fd.webp'), -- Barceló | Barceló blanco añejado | 750ml
  ('2817f6ff-eb57-402d-91e7-a95e815fbff0', '/productos/2817f6ff-eb57-402d-91e7-a95e815fbff0.webp'), -- Jack Daniel's | Jack Daniel's 1.75Lts | 1750ml
  ('2a184cfa-6f82-46a7-8f5c-fd2a3313041d', '/productos/2a184cfa-6f82-46a7-8f5c-fd2a3313041d.webp'), -- Santa Julia | Tensión La Ribera CABERNET SAUVIGNON - FRANC | 750ml
  ('2afef337-05e6-4457-9044-d1f6545638cb', '/productos/2afef337-05e6-4457-9044-d1f6545638cb.webp'), -- Amarula | Amarula Café 750cc | 750ml
  ('2da0dd1a-392c-4dce-88cf-d53ce0a43874', '/productos/2da0dd1a-392c-4dce-88cf-d53ce0a43874.webp'), -- Terrier | Terrier SPÍCY | 750ml
  ('2e819c5c-25ce-462f-aabb-8287a2389269', '/productos/2e819c5c-25ce-462f-aabb-8287a2389269.webp'), -- Pyros | Pyros CABERNET FRANC B N2 | 750ml
  ('2fd86014-ad24-46dd-b269-d2d1ab9cfd8a', '/productos/2fd86014-ad24-46dd-b269-d2d1ab9cfd8a.webp'), -- Ballantines | Ballantines | 700ml
  ('307725d8-cbb9-414c-8a20-72bd3cb91d7a', '/productos/307725d8-cbb9-414c-8a20-72bd3cb91d7a.webp'), -- El Bautismo | El bautismo MALBEC | 750ml
  ('31b8c5d8-eb68-4a82-aa26-afaa37327a35', '/productos/31b8c5d8-eb68-4a82-aa26-afaa37327a35.webp'), -- Callia | Callia SYRAH MALBEC | 750ml
  ('31ec1f2a-f731-4cb1-9648-d6496553f44a', '/productos/31ec1f2a-f731-4cb1-9648-d6496553f44a.webp'), -- Del Valle | Fresa Fizz del Valle 750cc | 750ml
  ('350136de-deaf-46cc-9b20-9607675cafb3', '/productos/350136de-deaf-46cc-9b20-9607675cafb3.webp'), -- Portillo | Portillo MERLOT | 750ml
  ('3746d3f5-d4ac-4770-b99a-e53d7ff58840', '/productos/3746d3f5-d4ac-4770-b99a-e53d7ff58840.webp'), -- Golden Drak | Golden draak clasic | 330ml
  ('37f94275-ba89-4c76-b6b0-a02de9cf7ae7', '/productos/37f94275-ba89-4c76-b6b0-a02de9cf7ae7.webp'), -- Trapiche | Trapiche PURO ROSÉ | 750ml
  ('39e97d50-2495-4ddf-91a7-eebd0178575d', '/productos/39e97d50-2495-4ddf-91a7-eebd0178575d.webp'), -- Restinga | Restinga London Dry | 750ml
  ('3ba84e7e-e0c6-442d-8555-dd4ac52dff58', '/productos/3ba84e7e-e0c6-442d-8555-dd4ac52dff58.webp'), -- Tanqueray | Tanqueray SEVILLA | 700ml
  ('3cc8810a-efe6-4f8a-b02b-dcca498f12e9', '/productos/3cc8810a-efe6-4f8a-b02b-dcca498f12e9.webp'), -- Salentein | Alyda BRUT NATURE | 750ml
  ('3fa55ad5-2767-4149-ad8e-876c90a527c4', '/productos/3fa55ad5-2767-4149-ad8e-876c90a527c4.webp'), -- Falasco | Antonieta ROSE | 750ml
  ('401d2bc2-5be0-4364-b063-6e0f36ecd1fc', '/productos/401d2bc2-5be0-4364-b063-6e0f36ecd1fc.webp'), -- LUI | Lui Reserva CABERNET SAUVIGNON | 750ml
  ('41b5a005-c2b0-4c67-861c-2a6e25d4e625', '/productos/41b5a005-c2b0-4c67-861c-2a6e25d4e625.webp'), -- Anisette | Anisette 8 HERMANOS | 1l
  ('41dbfe00-8b8f-4075-899d-2fe5d227541f', '/productos/41dbfe00-8b8f-4075-899d-2fe5d227541f.webp'), -- Bombay | Bombay SAPHIRE | 750ml
  ('4227d9ef-30f4-40df-b7e9-1eda6736b5ec', '/productos/4227d9ef-30f4-40df-b7e9-1eda6736b5ec.webp'), -- Johnnie Walker | Johnnie walker black 200 años | 700ml
  ('43a2d5f5-c3ef-4364-996b-be1fdea036c9', '/productos/43a2d5f5-c3ef-4364-996b-be1fdea036c9.webp'), -- Finca Gabriel | Finca gabriel CABERNET SAUVIGNON | 750ml
  ('44792fd0-be74-422c-90ab-fe0996cae34d', '/productos/44792fd0-be74-422c-90ab-fe0996cae34d.webp'), -- VAT 69 | VAT 69 750cc | 750ml
  ('46f0aadc-c786-459e-8c3c-68702e5b65a0', '/productos/46f0aadc-c786-459e-8c3c-68702e5b65a0.webp'), -- Jim Beam | Jim Beam Vainilla 750cc | 750ml
  ('4a082c90-c923-496c-b652-ec88042c4677', '/productos/4a082c90-c923-496c-b652-ec88042c4677.webp'), -- Dellepiane | Granadina Dellepiane | 750ml
  ('4bd28362-ba9f-4d2d-a8ee-9f5917c72524', '/productos/4bd28362-ba9f-4d2d-a8ee-9f5917c72524.webp'), -- Tres Plumas | Tres plumas DURAZNO | 700ml
  ('4d6d23fd-9fea-4167-b6fe-e1b3150ca0a1', '/productos/4d6d23fd-9fea-4167-b6fe-e1b3150ca0a1.webp'), -- Danzka | DANZKA Vodka | 1l
  ('508e51d9-df50-4e43-a0b4-89c9cba6357c', '/productos/508e51d9-df50-4e43-a0b4-89c9cba6357c.webp'), -- Jägermeister | Jagermeister MANIFEST | 1l
  ('512a39f7-a244-4165-a3dc-4ad208230b4b', '/productos/512a39f7-a244-4165-a3dc-4ad208230b4b.webp'), -- Johnnie Walker | Johnnie Walker Blue Label 750cc | 750ml
  ('51bef913-fc65-4e07-8ff1-f74a629e14e6', '/productos/51bef913-fc65-4e07-8ff1-f74a629e14e6.webp'), -- Beefeater | Beefeater 750cc | 750ml
  ('51d86eb7-15de-4136-bf99-760a27ae7662', '/productos/51d86eb7-15de-4136-bf99-760a27ae7662.webp'), -- Skyy | Skyy passion fruit | 750ml
  ('52113fa0-ffce-46d9-9548-9f7b146474b8', '/productos/52113fa0-ffce-46d9-9548-9f7b146474b8.webp'), -- La Fuerza | La Fuerza 750cc | 750ml
  ('5292bcac-4933-4609-a1ce-399a12151944', '/productos/5292bcac-4933-4609-a1ce-399a12151944.webp'), -- Malbecaster | Malbecaster MALBEC | 750ml
  ('548ebfe7-cc93-4f83-9002-c7d2bf93ae2a', '/productos/548ebfe7-cc93-4f83-9002-c7d2bf93ae2a.webp'), -- Fuego Blanco | Fuego Blanco CABERNET FRANC MALBEC | 750ml
  ('54a5aff2-a9f4-4747-a8c4-09d63c4bb26e', '/productos/54a5aff2-a9f4-4747-a8c4-09d63c4bb26e.webp'), -- Aguijón de Abeja | Aguijon de Abeja Reina CABERNET FRANC | 750ml
  ('54da9eac-10c8-4070-8df1-762209286d03', '/productos/54da9eac-10c8-4070-8df1-762209286d03.webp'), -- Terrier | Terrier PINK | 750ml
  ('5649e63b-d405-472c-8a3a-6586e656081f', '/productos/5649e63b-d405-472c-8a3a-6586e656081f.webp'), -- Pasaron Cosas | Pasaron cosas DOUBLE COLOR 750 | 750ml
  ('564c677a-7e65-4bcf-8678-9761b4a99dcc', '/productos/564c677a-7e65-4bcf-8678-9761b4a99dcc.webp'), -- Johnnie Walker | Johnie Walker gold label | 750ml
  ('598c3bbf-226d-4e71-a22c-b2782907310d', '/productos/598c3bbf-226d-4e71-a22c-b2782907310d.webp'), -- Pasaron Cosas | Pasaron cosas PINK STRAWBERRY | 750ml
  ('5a8af8a2-652a-428e-9577-bd0c33511eed', '/productos/5a8af8a2-652a-428e-9577-bd0c33511eed.webp'), -- Colón | Colon EXTRA BRUT | 750ml
  ('5d197901-0f2f-4cc6-b768-5fa8195afdd7', '/productos/5d197901-0f2f-4cc6-b768-5fa8195afdd7.webp'), -- Branca | Fernet branca MENTA | 750ml
  ('6367e728-eebc-4e48-a58a-262a6f83b6ca', '/productos/6367e728-eebc-4e48-a58a-262a6f83b6ca.webp'), -- Skyy | Skyy COCONUT | 750ml
  ('65182776-bc55-431b-b49d-e9ede96d234e', '/productos/65182776-bc55-431b-b49d-e9ede96d234e.webp'), -- Absolut | Absolut 700cc | 700ml
  ('66305580-e61e-4cb5-afa4-8e523738df63', '/productos/66305580-e61e-4cb5-afa4-8e523738df63.webp'), -- Finca Las Moras | Finca Las Moras MALBEC | 750ml
  ('68cc584f-fc1e-418b-a9f6-b0ff333c24b9', '/productos/68cc584f-fc1e-418b-a9f6-b0ff333c24b9.webp'), -- Evan William | Evan William 750cc | 750ml
  ('6c2d21fc-9071-4d16-beb9-66fbb690946c', '/productos/6c2d21fc-9071-4d16-beb9-66fbb690946c.webp'), -- Jägermeister | Jäger Cold Brew 700cc | 700ml
  ('6c8ddd1f-afc2-4fa5-bc8b-1211426232c2', '/productos/6c8ddd1f-afc2-4fa5-bc8b-1211426232c2.webp'), -- White Horse | White Horse 750cc | 750ml
  ('6e111e1d-9c2b-452f-be19-be73927c4bfb', '/productos/6e111e1d-9c2b-452f-be19-be73927c4bfb.webp'), -- Dr. Lemon | Dr Lemon TROPICAL GIN | 473ml
  ('6f0ac0f3-69e7-405b-96a5-3b0f1d223ae8', '/productos/6f0ac0f3-69e7-405b-96a5-3b0f1d223ae8.webp'), -- Beefeater | Beefeater Litro | 1000ml
  ('711a5061-919b-491b-bc5a-acb00320d0f8', '/productos/711a5061-919b-491b-bc5a-acb00320d0f8.webp'), -- La Scala | La Scala Licor DULCE DE LECHE | 750ml
  ('736649e5-9fa7-4ce7-9af7-fa1bd633e2d6', '/productos/736649e5-9fa7-4ce7-9af7-fa1bd633e2d6.webp'), -- Bailey's | Bailey's Classic 750cc | 750ml
  ('7402dd45-0769-4eb3-bad7-61f0c4064450', '/productos/7402dd45-0769-4eb3-bad7-61f0c4064450.webp'), -- Fabre Montmayor | Fabre M Reserva merlot 2019 | 750ml
  ('761d72c6-0ac0-47e4-87b7-22fb22b3564d', '/productos/761d72c6-0ac0-47e4-87b7-22fb22b3564d.webp'), -- Dr. Lemon | Dr Lemon RED BERRIES | 1l
  ('7666c9ae-c781-445f-b10c-1e3b37a79b02', '/productos/7666c9ae-c781-445f-b10c-1e3b37a79b02.webp'), -- Cynar | Cynar proof negro | 750ml
  ('7a4972eb-b3b2-488b-a858-5321bd2ba63b', '/productos/7a4972eb-b3b2-488b-a858-5321bd2ba63b.webp'), -- Bailey's | Bailey's Caramelo 750cc | 750ml
  ('7eef9c78-bc1f-4a16-9f95-d3a42ff4698e', '/productos/7eef9c78-bc1f-4a16-9f95-d3a42ff4698e.webp'), -- Dr. Lemon | Dr lemon mojito | 473ml
  ('83455911-7afe-4cfc-ab8b-4adc71c25f6d', '/productos/83455911-7afe-4cfc-ab8b-4adc71c25f6d.webp'), -- Ron Rico | Ron Rico PLATA | 750ml
  ('83772615-dede-4b43-9c1b-8f9e9d00257f', '/productos/83772615-dede-4b43-9c1b-8f9e9d00257f.webp'), -- Johnnie Walker | Johnnie Walker 18 Años 750cc | 750ml
  ('84f56933-382d-452b-a639-06d49e3dc5b7', '/productos/84f56933-382d-452b-a639-06d49e3dc5b7.webp'), -- Tanqueray | Tanqueray ROYALE | 700ml
  ('852df0cd-d317-45c9-8bbd-bfd0cf730b2a', '/productos/852df0cd-d317-45c9-8bbd-bfd0cf730b2a.webp'), -- Sernova | Sernova tropical | 700ml
  ('860b8c0c-4c0a-4538-adee-561db62a6148', '/productos/860b8c0c-4c0a-4538-adee-561db62a6148.webp'), -- Tres Plumas | Tres plumas LIMONCELLO | 700ml
  ('88cbc3d1-9573-4ba8-8633-76bad3fca816', '/productos/88cbc3d1-9573-4ba8-8633-76bad3fca816.webp'), -- Andes | Andes RUBIA RETORNABLE | 1000ml
  ('89628f3a-77b3-402d-92ae-0680942f045e', '/productos/89628f3a-77b3-402d-92ae-0680942f045e.webp'), -- Jack Daniel's | Jack Daniel's Fire Litro | 1000ml
  ('8d5564e4-8236-4b67-a704-90cf9c50b38c', '/productos/8d5564e4-8236-4b67-a704-90cf9c50b38c.webp'), -- Fireball | Fireball 750cc | 750ml
  ('8de34803-909d-4a51-b803-b023f0532d57', '/productos/8de34803-909d-4a51-b803-b023f0532d57.webp'), -- Conejo Verde | Conejo Verde Malbec | 750ml
  ('8f6120c5-07c3-432a-ad05-e94ac9a4b445', '/productos/8f6120c5-07c3-432a-ad05-e94ac9a4b445.webp'), -- Heraclito | Heraclito 750cc | 750ml
  ('927aa31c-5f4d-476f-bc51-757dbe633ea6', '/productos/927aa31c-5f4d-476f-bc51-757dbe633ea6.webp'), -- 1 de Agosto | 1 de Agosto Caña 930cc | 930ml
  ('949700a8-cfdc-43be-b419-265c4923c032', '/productos/949700a8-cfdc-43be-b419-265c4923c032.webp'), -- Vittone | Fernet vittone | 750ml
  ('962a1de6-43a7-4f94-b36c-67ddef17156b', '/productos/962a1de6-43a7-4f94-b36c-67ddef17156b.webp'), -- Singleton | The Singleton 18 YEARS | 700ml
  ('96c01dd6-0b18-466a-bc28-0a47b828f5b6', '/productos/96c01dd6-0b18-466a-bc28-0a47b828f5b6.webp'), -- Nuvo | Nuvo 750cc | 750ml
  ('9768e829-8b40-495e-8a3c-81bc23d4ca5e', '/productos/9768e829-8b40-495e-8a3c-81bc23d4ca5e.webp'), -- J&B | J&B 750cc | 750ml
  ('985f6cff-0071-481d-8b17-ebbe96ae3daa', '/productos/985f6cff-0071-481d-8b17-ebbe96ae3daa.webp'), -- Jim Beam | Jim Beam Honey 750cc | 750ml
  ('9979d621-dd1a-4959-809e-f26042158389', '/productos/9979d621-dd1a-4959-809e-f26042158389.webp'), -- Cestari | Fernet Cestari 750cc | 750ml
  ('9a7777f2-7f1d-4d99-8b79-6f558dd4f3ce', '/productos/9a7777f2-7f1d-4d99-8b79-6f558dd4f3ce.webp'), -- Tres Plumas | Tres plumas triple sec | 700ml
  ('9d259e7e-4480-4f98-9524-24205eb273b9', '/productos/9d259e7e-4480-4f98-9524-24205eb273b9.webp'), -- Absolut | Absolut watermelon | 700ml
  ('a05c0bbc-9b3a-4a9c-86ff-a8ffce00c3e7', '/productos/a05c0bbc-9b3a-4a9c-86ff-a8ffce00c3e7.webp'), -- Chivas Regal | Chivas Regal 12 Años Litro | 1000ml
  ('a0942270-4f23-45a9-a62b-3725ad086d42', '/productos/a0942270-4f23-45a9-a62b-3725ad086d42.webp'), -- Bacardí | Bacardi carta oro | 1l
  ('a5002326-c083-43ae-9bab-76c3c5d52aa8', '/productos/a5002326-c083-43ae-9bab-76c3c5d52aa8.webp'), -- Bacardí | Bacardi gold | 750ml
  ('ae101757-c761-4f79-b3b8-331057de4eea', '/productos/ae101757-c761-4f79-b3b8-331057de4eea.webp'), -- Conejo Verde | Conejo Verde Chenin Dulce | 750ml
  ('b662929c-9d28-4f4e-a902-3d462212c26b', '/productos/b662929c-9d28-4f4e-a902-3d462212c26b.webp'), -- Amarula | Amarula Raspberry 750cc | 750ml
  ('b69d159d-360a-49e7-afd8-1e35ad8af058', '/productos/b69d159d-360a-49e7-afd8-1e35ad8af058.webp'), -- Monster | Monster MANGO LOCO | 473ml
  ('b7b3d59a-864b-4eba-b48a-4d27b766b6c9', '/productos/b7b3d59a-864b-4eba-b48a-4d27b766b6c9.webp'), -- Monster | Monster Ultra Watermelon | 473ml
  ('b9884b2a-253f-494d-837e-d34854ce3f19', '/productos/b9884b2a-253f-494d-837e-d34854ce3f19.webp'), -- Carpano | Carpano bianco | 750ml
  ('b9c778cc-5e90-458f-8ba5-ba1f3385c357', '/productos/b9c778cc-5e90-458f-8ba5-ba1f3385c357.webp'), -- Chivas Regal | Chivas Regal Extra 750cc | 750ml
  ('b9d1845c-78f6-486e-a8bf-dfaf94917a43', '/productos/b9d1845c-78f6-486e-a8bf-dfaf94917a43.webp'), -- Martini | Martini ROSSO | 1l
  ('be1043f2-377d-474c-a36e-12cea22fa569', '/productos/be1043f2-377d-474c-a36e-12cea22fa569.webp'), -- Chivas Regal | Chivas Regal 12 Años 750cc | 750ml
  ('c83c1698-b108-4b87-902e-bd0a88022c9d', '/productos/c83c1698-b108-4b87-902e-bd0a88022c9d.webp'), -- Ciroc | Ciroc 750cc | 750ml
  ('c9c4ddb7-0a6e-4c98-b747-f0f54f6bd658', '/productos/c9c4ddb7-0a6e-4c98-b747-f0f54f6bd658.webp'), -- Johnnie Walker | Johnnie Walker Green Label 750cc | 750ml
  ('ca299ed3-5112-4059-aec3-18672edfde30', '/productos/ca299ed3-5112-4059-aec3-18672edfde30.webp'), -- Tres Plumas | Tres plumas chocolate | 700ml
  ('cac32b44-c5ae-421a-b796-ea4697ff0ab9', '/productos/cac32b44-c5ae-421a-b796-ea4697ff0ab9.webp'), -- Faxe | Faxe Premium Lata 1L | 1000ml
  ('cb01d3c1-ec8e-4444-8a59-310ee332df80', '/productos/cb01d3c1-ec8e-4444-8a59-310ee332df80.webp'), -- Grey Goose | Grey Goose 750cc | 750ml
  ('cb5d2b5b-2d5e-469f-bb41-b03bae754dc6', '/productos/cb5d2b5b-2d5e-469f-bb41-b03bae754dc6.webp'), -- Santa Julia | Santa Julia Lata 269cc | 269ml
  ('d0590211-1e82-4473-9f35-1a3ed328d359', '/productos/d0590211-1e82-4473-9f35-1a3ed328d359.webp'), -- Borghetti | Borghetti cafe | 700ml
  ('d62383b9-d3b9-4741-9b51-f3dbb45b0d3e', '/productos/d62383b9-d3b9-4741-9b51-f3dbb45b0d3e.webp'), -- Jack Daniel's | Jack Daniel's Apple Litro | 1000ml
  ('d8359fe7-1f1e-4666-b6f6-7bc83e156e2a', '/productos/d8359fe7-1f1e-4666-b6f6-7bc83e156e2a.webp'), -- Bulleit | Bulleit Bourbon 750cc | 750ml
  ('d85e4c27-7cfd-4da5-944c-20641aab2225', '/productos/d85e4c27-7cfd-4da5-944c-20641aab2225.webp'), -- Grant's | Grant's 750cc | 750ml
  ('de1bd9a7-5e10-4d79-b7a4-9151e2520111', '/productos/de1bd9a7-5e10-4d79-b7a4-9151e2520111.webp'), -- Blu Spirito | Blu SPIRITO | 700ml
  ('dfd68a69-d17e-4a07-8485-c96eb6092cb3', '/productos/dfd68a69-d17e-4a07-8485-c96eb6092cb3.webp'), -- Label 5 | Label 5 750cc | 750ml
  ('e0b0033b-7387-483b-8f24-c4b691717173', '/productos/e0b0033b-7387-483b-8f24-c4b691717173.webp'), -- Macallan | Macallan 12 years | 700ml
  ('eb38ba95-d1dd-4870-baee-7cc8a5bf000d', '/productos/eb38ba95-d1dd-4870-baee-7cc8a5bf000d.webp'), -- Tres Plumas | Tres plumas manzana | 700ml
  ('ed129b79-239c-466c-90ff-f8fa37c0459c', '/productos/ed129b79-239c-466c-90ff-f8fa37c0459c.webp'), -- Tres Plumas | Tres plumas BANANA | 700ml
  ('ed6edf9f-0227-465b-b51a-9813c90289f0', '/productos/ed6edf9f-0227-465b-b51a-9813c90289f0.webp'), -- Old Parr | Old Parr 750cc | 750ml
  ('ef093087-1ef1-44aa-8658-90bd09e27cc3', '/productos/ef093087-1ef1-44aa-8658-90bd09e27cc3.webp'), -- Ron Rico | Ron Rico Dorado | 750ml
  ('f2712ee1-b940-4328-a2c5-ceffb4488ce1', '/productos/f2712ee1-b940-4328-a2c5-ceffb4488ce1.webp'), -- Coca-Cola | Fanta LATA 354 | 1un
  ('f98c0c02-26c9-4253-bc9f-e7d3c4c38e85', '/productos/f98c0c02-26c9-4253-bc9f-e7d3c4c38e85.webp'), -- Heraclito | Heraclito 40 Botánicos 750cc | 750ml
  ('fc68162a-c9fe-4b60-919b-9c1ee40b5177', '/productos/fc68162a-c9fe-4b60-919b-9c1ee40b5177.webp'), -- Tres Plumas | Tres Plumas BLUE CURACAO | 700ml
  ('fc831373-69c5-47cf-b522-4d2f5a593f8d', '/productos/fc831373-69c5-47cf-b522-4d2f5a593f8d.webp'), -- Cusenier | Cusenier HUEVO | 700ml
  ('fcb78682-b199-4e82-9656-e47fc1f25c42', '/productos/fcb78682-b199-4e82-9656-e47fc1f25c42.webp'), -- Terrier | Terrier WILD | 750ml
  ('14537c1b-12e0-4582-ab24-ef03621c42e0', '/productos/14537c1b-12e0-4582-ab24-ef03621c42e0.webp'), -- pack/cajon que copia la foto de su unidad
  ('224c2926-3697-4d04-822d-4b73482ef178', '/productos/224c2926-3697-4d04-822d-4b73482ef178.webp'), -- pack/cajon que copia la foto de su unidad
  ('8c3f13ed-0e7e-44a8-ba34-dfca7b842f5b', '/productos/8c3f13ed-0e7e-44a8-ba34-dfca7b842f5b.webp'), -- pack/cajon que copia la foto de su unidad
  ('a23458bc-e120-4ef0-8f87-c2b48b8fbbbe', '/productos/a23458bc-e120-4ef0-8f87-c2b48b8fbbbe.webp'), -- pack/cajon que copia la foto de su unidad
  ('e23761c3-688f-4dbc-a3a6-9c9e36137fa0', '/productos/e23761c3-688f-4dbc-a3a6-9c9e36137fa0.webp')  -- pack/cajon que copia la foto de su unidad
) as v(id, url)
where s.id = v.id::uuid
  and s.imagen_url is null;
