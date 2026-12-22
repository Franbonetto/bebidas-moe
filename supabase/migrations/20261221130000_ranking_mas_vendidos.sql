-- Ranking de "Más vendidos" para la tienda online (pedido del usuario 2026-12-21).
--
-- La tienda pública lee con la service role y esa rol no tiene permisos sobre
-- ventas ni venta_items (y no hay que dárselos: son tablas internas). Por eso
-- el ranking sale de una función SECURITY DEFINER que devuelve SOLO ids de
-- SKU ordenados por popularidad. La tienda no recibe montos, ni cantidades,
-- ni quién compró: solo el orden.
--
-- Qué cuenta: cantidad de VENTAS DISTINTAS en las que aparece el SKU durante
-- los últimos p_dias días (no unidades: un pack x24 vendido una vez no tiene
-- que perder contra una lata vendida suelta tres veces). Las ventas anuladas
-- no cuentan.
--
-- Si esta función no existe, la tienda funciona igual y simplemente no
-- muestra la sección "Más vendidos".

create or replace function ranking_mas_vendidos(
  p_sucursal uuid,
  p_dias integer default 90,
  p_limite integer default 60
)
returns table (sku_id uuid, ventas bigint)
language sql
stable
security definer
set search_path = public
as $$
  select vi.sku_id, count(distinct vi.venta_id) as ventas
  from venta_items vi
  join ventas v on v.id = vi.venta_id
  where v.sucursal_id = p_sucursal
    and v.estado = 'confirmada'
    and v.fecha >= now() - make_interval(days => greatest(p_dias, 1))
  group by vi.sku_id
  order by ventas desc, vi.sku_id
  limit greatest(p_limite, 1)
$$;

-- Solo la tienda (service role) la puede llamar: el ranking de ventas no se
-- expone por la API pública.
revoke all on function ranking_mas_vendidos(uuid, integer, integer) from public;
revoke all on function ranking_mas_vendidos(uuid, integer, integer) from anon, authenticated;
grant execute on function ranking_mas_vendidos(uuid, integer, integer) to service_role;

-- Verificación (reemplazá el uuid por el de una sucursal):
-- select * from ranking_mas_vendidos('<sucursal_id>', 90, 10);
