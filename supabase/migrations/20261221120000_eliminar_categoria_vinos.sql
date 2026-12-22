-- Eliminar la categoría "Vinos" (pedido del usuario 2026-12-21).
-- Quedan solo: Vinos tintos, Vinos blancos, Vinos rosados y Vinos naranjos.
--
-- Estado al 2026-12-21 (verificado en la base antes de escribir esto):
--   * "Vinos" ya estaba desactivada (desde la migración 20261005090000).
--   * Sin categorías hijas, sin recargo de Laprida (recargos_sucursal) y sin
--     descuento por efectivo cargado (descuentos_efectivo). Las cuatro
--     categorías de vino ya tienen su propio 10% en las dos sucursales.
--   * Le quedaban 14 productos, TODOS SIN SKU (son cáscaras vacías: sin
--     stock, sin precio, sin movimientos). La mayoría tiene un gemelo con SKU
--     en tintos/blancos (ej. "Callia Malbec"). Son: Alma Mora Chardonnay,
--     Colón Durazno, Alambrado Caja, Finca Gabriel Dulce, Callia Malbec,
--     Altos Las Hormigas, Cafayate Malbec, Finca Gabriel Cabernet, Civit 757,
--     DV Catena Malbec, Fuego Blanco Syrah Malbec, Las Perdices Red Blend,
--     Las Perdices Malbec y Patridge.
--
-- Qué hace, con frenos para no romper trazabilidad:
--   1. Borra los productos de "Vinos" que NO tienen ningún SKU. Un producto
--      con SKU nunca se borra: si apareciera alguno, todo se cancela y no se
--      cambia nada (hay que reasignarlo a mano a tinto/blanco/rosado/naranjo).
--   2. Si algún inventario de tipo "categoría" se hizo sobre "Vinos", la
--      categoría NO se borra (los inventarios cerrados son inmutables):
--      queda desactivada y la migración avisa.
--   3. Si no, borra la categoría.

begin;

do $$
declare
  v_vinos uuid;
  v_borrados integer;
  v_con_sku integer;
  v_hijas integer;
  v_inventarios integer;
begin
  select id into v_vinos
  from categorias
  where lower(trim(nombre)) = 'vinos';

  if v_vinos is null then
    raise notice 'No existe la categoría "Vinos": no hay nada para hacer.';
    return;
  end if;

  select count(*) into v_hijas
  from categorias
  where categoria_padre_id = v_vinos;

  if v_hijas > 0 then
    raise exception '"Vinos" tiene % categoría(s) hija(s): reasignalas antes de eliminarla.', v_hijas;
  end if;

  -- 1) Productos vacíos (sin SKU).
  delete from productos p
  where p.categoria_id = v_vinos
    and not exists (select 1 from skus s where s.producto_id = p.id);
  get diagnostics v_borrados = row_count;

  select count(*) into v_con_sku
  from productos
  where categoria_id = v_vinos;

  if v_con_sku > 0 then
    raise exception
      '"Vinos" todavía tiene % producto(s) con SKU: reasignalos a tintos/blancos/rosados/naranjos y volvé a correr. No se cambió nada.',
      v_con_sku;
  end if;

  -- Configuración por categoría que quedara colgada (hoy no hay ninguna).
  delete from recargos_sucursal where categoria_id = v_vinos;
  delete from descuentos_efectivo where categoria_id = v_vinos;

  -- 2) Inventarios históricos hechos sobre "Vinos".
  select count(*) into v_inventarios
  from inventarios
  where categoria_id = v_vinos;

  if v_inventarios > 0 then
    update categorias set activo = false where id = v_vinos;
    raise notice
      'Se borraron % producto(s) vacío(s). "Vinos" NO se eliminó: la usan % inventario(s) históricos (inmutables). Quedó desactivada.',
      v_borrados, v_inventarios;
    return;
  end if;

  -- 3) Eliminar la categoría.
  delete from categorias where id = v_vinos;

  raise notice 'Listo: se borraron % producto(s) vacío(s) y se eliminó "Vinos". Quedan tintos, blancos, rosados y naranjos.', v_borrados;
end $$;

commit;

-- Verificación: debe devolver solo las 4 categorías de vino, sin "Vinos".
-- select nombre, activo from categorias where nombre ilike 'vinos%' order by nombre;
