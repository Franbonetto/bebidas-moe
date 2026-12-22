-- Tienda online: freno a las consultas de pedidos ("Mis pedidos", 2026-12-22).
--
-- La pantalla "Mis pedidos" deja volver a un pedido con su numero y el telefono
-- de la compra. El numero es correlativo, asi que lo unico que protege los datos
-- de otros clientes es el telefono y un limite de intentos. Este es el limite:
-- cada consulta registra un intento con una clave (por IP, por numero de pedido,
-- por telefono) y tienda_consulta_permitida() dice si esa clave todavia puede
-- consultar en la ventana de tiempo.
--
-- Si esta migracion todavia no se corrio, la tienda usa un freno en memoria (mas
-- flojo: cada instancia del servidor lleva su propia cuenta). Corrida, el freno
-- vale para todas.

create table if not exists tienda_consultas_intentos (
  id bigint generated always as identity primary key,
  clave text not null,
  creado_en timestamptz not null default now()
);

create index if not exists tienda_consultas_intentos_clave_idx
  on tienda_consultas_intentos (clave, creado_en desc);
create index if not exists tienda_consultas_intentos_fecha_idx
  on tienda_consultas_intentos (creado_en);

-- Sin politicas ni grants: nadie la lee ni la escribe directo. La toca solo la
-- funcion de abajo (SECURITY DEFINER), que corre como duena de la tabla.
alter table tienda_consultas_intentos enable row level security;

create or replace function tienda_consulta_permitida(
  p_clave text,
  p_max integer,
  p_ventana_segundos integer
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_recientes integer;
begin
  if coalesce(trim(p_clave), '') = '' or p_max < 1 or p_ventana_segundos < 1 then
    return false;
  end if;

  -- Limpieza barata: ninguna ventana usada por la tienda pasa de un dia.
  delete from tienda_consultas_intentos where creado_en < now() - interval '1 day';

  select count(*) into v_recientes
  from tienda_consultas_intentos
  where clave = p_clave
    and creado_en > now() - make_interval(secs => p_ventana_segundos);

  if v_recientes >= p_max then
    return false;
  end if;

  insert into tienda_consultas_intentos (clave) values (p_clave);
  return true;
end;
$$;

-- Solo el servidor de la app (service role) la llama.
revoke all on function tienda_consulta_permitida(text, integer, integer)
  from public, anon, authenticated;
grant execute on function tienda_consulta_permitida(text, integer, integer)
  to service_role;
