-- =====================================================================
-- Lista de precios para publicar a otros comercios — SOLO LECTURA
-- =====================================================================
-- Un recargo del 15% y otro del 20% sobre el costo actual (con impuestos
-- adentro, arquitectura.md 1.6: skus.costo_actual ya es
-- coalesce(costo_con_impuestos, costo_unitario)). No escribe nada.
--
-- Trae todos los SKU activos que tienen costo cargado (si nunca entró
-- mercadería del SKU, costo_actual es NULL y no tiene sentido publicarlo
-- sin precio). Los dos precios se redondean al múltiplo de $10 más
-- cercano para que la lista salga prolija.
--
-- Para llevarlo a una planilla o a este chat: botón "Download CSV" abajo
-- del resultado.
-- =====================================================================

select
  c.nombre                                        as categoria,
  cp.nombre                                        as categoria_padre,
  m.nombre                                         as marca,
  p.nombre                                         as producto,
  s.nombre                                         as presentacion,
  s.volumen,
  s.unidad_volumen,
  s.codigo_interno,
  s.codigo_barras,
  s.costo_actual,
  round(s.costo_actual * 1.15 / 10) * 10           as precio_recargo_15,
  round(s.costo_actual * 1.20 / 10) * 10           as precio_recargo_20
from skus s
join productos p on p.id = s.producto_id
join marcas m on m.id = p.marca_id
join categorias c on c.id = p.categoria_id
left join categorias cp on cp.id = c.categoria_padre_id
where s.activo
  and s.costo_actual is not null
  -- Resultado grande: se manda por tandas de categorías. Para traer todo
  -- de una, comentar esta línea. Incluye subcategorías (ej. "Vino tinto"
  -- cuelga de "Vinos") mirando tanto el nombre de la categoría como el de
  -- su padre.
  and (c.nombre ilike '%vino%' or cp.nombre ilike '%vino%')
order by c.nombre, m.nombre, p.nombre, s.nombre;
