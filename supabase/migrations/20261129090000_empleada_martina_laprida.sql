-- Martina, nueva empleada de Laprida.
--
-- Pedido del usuario 2026-11-29: al abrir y al cerrar la caja de Laprida tiene
-- que poder elegirse a Martina. Los selectores de abrir/cerrar caja salen de
-- `empleados` filtrados por sucursal (ver 20261008090000_empleado_caja.sql),
-- así que alcanza con darla de alta: no hay cambios de código.
--
-- Como `empleados` es la misma lista que usan mermas y envíos, Martina también
-- va a aparecer ahí para Laprida.
--
-- Mismo patrón que 20261002090000_empleados_merma.sql: se busca la sucursal
-- satélite (es_central = false) en vez de hardcodear un id, y `on conflict`
-- hace que correrlo dos veces no duplique ni falle.

begin;

insert into empleados (nombre, sucursal_id)
select 'Martina', s.id
from sucursales s
where s.es_central = false
on conflict (sucursal_id, nombre) do nothing;

commit;

-- =========================================================
-- Permisos
-- =========================================================
-- Nada que agregar: no hay tablas nuevas, solo una fila. `empleados` ya tiene
-- su grant de select desde 20261002090000_empleados_merma.sql.
