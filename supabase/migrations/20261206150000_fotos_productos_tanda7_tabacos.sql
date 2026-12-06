-- Fotos de producto para la tienda online: tanda 7 (tabacos y papel).
--
-- 30 SKUs. Las imagenes ya estan en public/productos/<sku_id>.webp, dentro del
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
  ('809cfea4-9eb9-4171-894f-5aafa3348055', '/productos/809cfea4-9eb9-4171-894f-5aafa3348055.webp'), -- Argento | Tabaco Argento Natural #51
  ('264915f1-b7e3-4cbd-af5c-cd6953fcad39', '/productos/264915f1-b7e3-4cbd-af5c-cd6953fcad39.webp'), -- Argento | Tabaco Argento Vainilla #54
  ('460af2c3-82bf-41b0-b1fb-eba1868f9ed9', '/productos/460af2c3-82bf-41b0-b1fb-eba1868f9ed9.webp'), -- Argento | Tabaco Argento Chocolate #55
  ('e2040999-8f1b-428a-9cae-51f93bd60bec', '/productos/e2040999-8f1b-428a-9cae-51f93bd60bec.webp'), -- Argento | Tabaco Argento Manzana #52
  ('df21c630-f44c-4dd0-81c1-40239a771c40', '/productos/df21c630-f44c-4dd0-81c1-40239a771c40.webp'), -- Argento | Tabaco Argento Menta #58
  ('3b98c120-5d88-4e9e-85d0-d533fe6f7d5f', '/productos/3b98c120-5d88-4e9e-85d0-d533fe6f7d5f.webp'), -- Argento | Tabaco Argento Negro #53
  ('594fb864-dcd7-4f03-bbe1-98b127480572', '/productos/594fb864-dcd7-4f03-bbe1-98b127480572.webp'), -- Argento | Tabaco Argento Uva #59
  ('f0b8cec2-40d3-49f2-9d15-840f25659995', '/productos/f0b8cec2-40d3-49f2-9d15-840f25659995.webp'), -- Argento | Tabaco Argento Café a la Crema #56
  ('de274447-815a-41b2-9bfe-1cc6adf4c8db', '/productos/de274447-815a-41b2-9bfe-1cc6adf4c8db.webp'), -- Argento | Tabaco Argento Pipa Duo N°7
  ('b074bbba-dfed-4273-8855-e45952bdf537', '/productos/b074bbba-dfed-4273-8855-e45952bdf537.webp'), -- Argento | Tabaco Argento Pipa Layakia N°6
  ('e04b5f68-6b25-486a-b29d-8807a13d8c68', '/productos/e04b5f68-6b25-486a-b29d-8807a13d8c68.webp'), -- Argento | Tabaco Argento Pipa Natural N°3
  ('7070b251-76b1-4d13-95d3-440ddbcd69b7', '/productos/7070b251-76b1-4d13-95d3-440ddbcd69b7.webp'), -- Argento | Tabaco Argento Pipa Nougat N°5
  ('55451eec-5d88-4138-8819-77e8b3cb0d6d', '/productos/55451eec-5d88-4138-8819-77e8b3cb0d6d.webp'), -- Argento | Argento Lata Virginia Burley Criollo
  ('13e57a2f-1f2f-403d-85bd-476a9769f2c2', '/productos/13e57a2f-1f2f-403d-85bd-476a9769f2c2.webp'), -- Argento | Argento Lata Virginia Burley
  ('096bd06b-41aa-4c09-ba34-ead9b1ad9fce', '/productos/096bd06b-41aa-4c09-ba34-ead9b1ad9fce.webp'), -- Mac Barren | Tabaco Mac Barren #02 Vainilla
  ('6636320d-08e4-44aa-82c4-174869071cef', '/productos/6636320d-08e4-44aa-82c4-174869071cef.webp'), -- Mac Barren | Tabaco Mac Barren #05 Aromatic
  ('d23e7553-647f-4816-abea-44b9c000a734', '/productos/d23e7553-647f-4816-abea-44b9c000a734.webp'), -- Mac Barren | Tabaco Mac Barren #12 Manzana
  ('55bad6ce-ee0d-4eed-a937-db466cd032ce', '/productos/55bad6ce-ee0d-4eed-a937-db466cd032ce.webp'), -- Mac Barren | Tabaco Mac Barren #16 Chocolate
  ('103adaed-d0ed-490b-acc5-c681b0348f32', '/productos/103adaed-d0ed-490b-acc5-c681b0348f32.webp'), -- Mac Barren | Tabaco Mac Barren #225 Doble Vainilla
  ('7b9b0502-f25c-4316-a574-8b68df2c3386', '/productos/7b9b0502-f25c-4316-a574-8b68df2c3386.webp'), -- Mac Barren | Tabaco Mac Barren Original Virginia
  ('9c05c61c-57bf-4d68-a454-aa706d211487', '/productos/9c05c61c-57bf-4d68-a454-aa706d211487.webp'), -- Mac Barren | Tabaco Mac Barren #01 Original
  ('11fe3095-729a-42fa-8f1f-6dc5d4bc0ed9', '/productos/11fe3095-729a-42fa-8f1f-6dc5d4bc0ed9.webp'), -- Red Field | Tabaco Red Field 1 Natural
  ('9738a652-976d-4a8d-ae01-c6950c0ed7ed', '/productos/9738a652-976d-4a8d-ae01-c6950c0ed7ed.webp'), -- Red Field | Tabaco Red Field 2 Vainilla
  ('c533cbcb-f110-4c9a-bb42-464d525a3fbb', '/productos/c533cbcb-f110-4c9a-bb42-464d525a3fbb.webp'), -- Red Field | Tabaco Red Field 12 Virginia
  ('19cd9591-3e71-49f2-9016-e97f4c2e530c', '/productos/19cd9591-3e71-49f2-9016-e97f4c2e530c.webp'), -- Red Field | Tabaco Red Field 14 Premium Natural
  ('db5546d1-3ce1-48df-89b9-44111e622aa0', '/productos/db5546d1-3ce1-48df-89b9-44111e622aa0.webp'), -- Red Field | Tabaco Red Field 4 American
  ('5ec07e60-3b16-4e34-b8ac-f32c562e6732', '/productos/5ec07e60-3b16-4e34-b8ac-f32c562e6732.webp'), -- Sayri | Tabaco Sayri Amasado Nativo
  ('7e9ed59a-30e2-496a-aff6-2e5cd9916996', '/productos/7e9ed59a-30e2-496a-aff6-2e5cd9916996.webp'), -- Sayri | Tabaco Sayri Mezcla Fuerte
  ('a4cc11b0-34c3-4ae9-aa2b-842f2a4ec404', '/productos/a4cc11b0-34c3-4ae9-aa2b-842f2a4ec404.webp'), -- Sayri | Tabaco Sayri Negro
  ('11a93b88-b278-43c8-a5ef-33b6f238fdc4', '/productos/11a93b88-b278-43c8-a5ef-33b6f238fdc4.webp')  -- Gizeh | Gizen Extra Fine
) as v(id, url)
where s.id = v.id::uuid
  and s.imagen_url is null;
