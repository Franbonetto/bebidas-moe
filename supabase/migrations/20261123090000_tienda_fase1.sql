-- Tienda online, fase 1: horarios, configuracion por sucursal y pedidos web.
--
-- Decisiones del usuario (2026-11-22):
--   * La tienda pregunta sucursal al entrar (Olavarria o Laprida): cada una
--     tiene sus precios, su stock y sus horarios.
--   * Envio "en el momento" dentro del horario comercial; fuera de horario el
--     pedido queda programado para cuando abre la sucursal.
--   * El costo del delivery lo paga el comprador.
--   * Promociones solo pagando en efectivo en el local o al repartidor. En la
--     fase 1 el unico medio previsto es efectivo (el pago online con Mercado
--     Pago es la fase 4).
--   * Lo que figura sin stock no se puede pedir.
--
-- Un pedido web NO es una venta y NO toca el stock. Es una intencion de
-- compra que la cajera carga en el POS (/envios) y recien ahi, con
-- confirmar_venta(), se mueve stock y caja. Por eso ninguna de estas tablas
-- escribe en stock_sucursal ni en movimientos_stock (CLAUDE.md, regla 1).
--
-- La tienda es publica y NO usa sesion de Supabase: el servidor de la app lee
-- y escribe con la service role, nunca el navegador. Por eso las tablas de
-- tienda no llevan politicas para anon y la funcion que crea pedidos queda
-- ejecutable solo por service_role.

-- =========================================================
-- Horarios de atencion por sucursal
-- =========================================================

create table tienda_horarios (
  id uuid primary key default gen_random_uuid(),
  sucursal_id uuid not null references sucursales (id),
  -- 0 = domingo ... 6 = sabado (igual que Date.getDay()).
  dia_semana smallint not null check (dia_semana between 0 and 6),
  desde time not null,
  hasta time not null,
  check (desde < hasta),
  unique (sucursal_id, dia_semana, desde)
);

create index tienda_horarios_sucursal_idx on tienda_horarios (sucursal_id);

-- =========================================================
-- Configuracion de la tienda por sucursal
-- =========================================================

create table tienda_config (
  sucursal_id uuid primary key references sucursales (id),
  -- Lo que paga el comprador por el delivery. NULL = todavia no esta
  -- definido: la tienda dice "te confirmamos el costo" en vez de mostrar
  -- envio gratis, que seria una promesa que nadie hizo.
  costo_envio numeric(12, 2) check (costo_envio is null or costo_envio >= 0),
  -- Interruptor para pausar los pedidos de una sucursal sin tocar codigo.
  acepta_pedidos boolean not null default true,
  actualizado_en timestamptz not null default now()
);

-- =========================================================
-- Pedidos web
-- =========================================================

create table pedidos_web (
  id uuid primary key default gen_random_uuid(),
  -- Numero legible para decirlo por telefono ("pedido 1042").
  numero bigint generated always as identity,
  -- Codigo no adivinable para la pagina de seguimiento del cliente.
  codigo text not null unique,
  sucursal_id uuid not null references sucursales (id),
  modalidad text not null check (modalidad in ('envio', 'retiro')),
  -- NULL = para ahora (la sucursal estaba abierta). Con fecha = programado
  -- para la proxima apertura.
  programado_para timestamptz,
  nombre text not null check (length(trim(nombre)) > 0),
  telefono text not null check (length(regexp_replace(telefono, '\D', '', 'g')) >= 8),
  direccion text,
  notas text,
  subtotal numeric(12, 2) not null check (subtotal >= 0),
  -- Lo que se cobra de envio al momento del pedido. NULL = a confirmar.
  costo_envio numeric(12, 2) check (costo_envio is null or costo_envio >= 0),
  medio_pago_previsto text not null default 'efectivo' check (medio_pago_previsto in ('efectivo')),
  -- Declaracion de mayoria de edad (venta de alcohol): queda como rastro.
  mayor_de_edad boolean not null check (mayor_de_edad),
  estado text not null default 'nuevo'
    check (estado in ('nuevo', 'aceptado', 'en_camino', 'listo_para_retirar', 'entregado', 'cancelado')),
  -- La venta que se genero en el POS al cobrarlo. NULL hasta que se carga.
  venta_id uuid references ventas (id),
  -- Un envio de formulario, un pedido: si el navegador reintenta con la
  -- misma clave, la funcion devuelve el pedido que ya existe.
  clave_idempotencia text not null unique,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  check (modalidad <> 'envio' or length(trim(coalesce(direccion, ''))) > 0)
);

create index pedidos_web_sucursal_estado_idx on pedidos_web (sucursal_id, estado, creado_en desc);
create index pedidos_web_telefono_idx on pedidos_web (telefono, creado_en desc);

create table pedidos_web_items (
  id uuid primary key default gen_random_uuid(),
  pedido_web_id uuid not null references pedidos_web (id),
  sku_id uuid not null references skus (id),
  cantidad integer not null check (cantidad > 0),
  -- Precio por unidad que vio el cliente (ya con la promo que corresponda).
  precio_unitario numeric(12, 2) not null check (precio_unitario >= 0),
  promocion_id uuid references promociones (id),
  promocion_nombre text
);

create index pedidos_web_items_pedido_idx on pedidos_web_items (pedido_web_id);

-- =========================================================
-- RLS: solo el personal ve los pedidos de su sucursal
-- =========================================================
-- La tienda publica no pasa por aca (usa la service role desde el servidor).
-- Estas politicas son para el personal logueado: el dueno ve todo, cada
-- encargado ve los pedidos de la sucursal que opera.

alter table tienda_horarios enable row level security;
alter table tienda_config enable row level security;
alter table pedidos_web enable row level security;
alter table pedidos_web_items enable row level security;

create policy tienda_horarios_select on tienda_horarios
  for select to authenticated using (usuario_activo());

create policy tienda_config_select on tienda_config
  for select to authenticated using (usuario_activo());

create policy pedidos_web_select on pedidos_web
  for select to authenticated
  using (usuario_activo() and (es_dueno() or opera_sucursal(sucursal_id)));

create policy pedidos_web_items_select on pedidos_web_items
  for select to authenticated
  using (
    exists (
      select 1
      from pedidos_web p
      where p.id = pedidos_web_items.pedido_web_id
        and usuario_activo()
        and (es_dueno() or opera_sucursal(p.sucursal_id))
    )
  );

-- Sin politicas de insert/update/delete para authenticated: en la fase 1 los
-- pedidos solo los crea crear_pedido_web(). El cambio de estado desde el POS
-- llega en la fase 2, con su propia funcion.

-- =========================================================
-- Datos iniciales: horarios que dio el usuario (2026-11-22)
-- =========================================================
-- Olavarria: lunes a sabado 10-13 y 16-21, domingo 10-13 y 17-21.
-- Laprida:   lunes a viernes 18-22, sabado 10-13 y 18-22, domingo 10-13 y 17-21.
-- Para cambiarlos: UPDATE/INSERT/DELETE sobre tienda_horarios desde el SQL
-- Editor (todavia no hay pantalla de administracion).

insert into tienda_horarios (sucursal_id, dia_semana, desde, hasta)
select s.id, h.dia, h.desde::time, h.hasta::time
from sucursales s
join (values
  (1, '10:00', '13:00'), (1, '16:00', '21:00'),
  (2, '10:00', '13:00'), (2, '16:00', '21:00'),
  (3, '10:00', '13:00'), (3, '16:00', '21:00'),
  (4, '10:00', '13:00'), (4, '16:00', '21:00'),
  (5, '10:00', '13:00'), (5, '16:00', '21:00'),
  (6, '10:00', '13:00'), (6, '16:00', '21:00'),
  (0, '10:00', '13:00'), (0, '17:00', '21:00')
) as h (dia, desde, hasta) on true
where s.nombre = 'Olavarría';

insert into tienda_horarios (sucursal_id, dia_semana, desde, hasta)
select s.id, h.dia, h.desde::time, h.hasta::time
from sucursales s
join (values
  (1, '18:00', '22:00'),
  (2, '18:00', '22:00'),
  (3, '18:00', '22:00'),
  (4, '18:00', '22:00'),
  (5, '18:00', '22:00'),
  (6, '10:00', '13:00'), (6, '18:00', '22:00'),
  (0, '10:00', '13:00'), (0, '17:00', '21:00')
) as h (dia, desde, hasta) on true
where s.nombre = 'Laprida';

-- costo_envio queda en NULL a proposito: el usuario dijo que el delivery lo
-- paga el comprador pero todavia no definio cuanto. Para cargarlo:
--   update tienda_config set costo_envio = 0000, actualizado_en = now()
--   where sucursal_id = (select id from sucursales where nombre = 'Olavarría');
insert into tienda_config (sucursal_id)
select id from sucursales where nombre in ('Olavarría', 'Laprida');

-- =========================================================
-- crear_pedido_web(): unica puerta de entrada de pedidos de la tienda
-- =========================================================
-- Los precios los calcula el servidor de la app con el mismo motor que el
-- POS (lib/precios.ts + lib/promociones.ts), que vive en TypeScript y no en
-- la base. Esta funcion no recalcula precios: valida todo lo demas (sucursal,
-- horario de pedidos, stock, datos, antispam) y guarda pedido e items en una
-- sola transaccion. Por eso solo la puede ejecutar service_role: si la
-- pudiera llamar cualquiera, cualquiera podria mandar el precio que quisiera.

create or replace function crear_pedido_web(
  p_sucursal_id uuid,
  p_modalidad text,
  p_nombre text,
  p_telefono text,
  p_direccion text,
  p_notas text,
  p_programado_para timestamptz,
  p_mayor_de_edad boolean,
  p_clave text,
  p_items jsonb
)
returns pedidos_web
language plpgsql
security definer
set search_path = public
as $$
declare
  v_existente pedidos_web;
  v_pedido pedidos_web;
  v_config tienda_config;
  v_item record;
  v_stock integer;
  v_nombre_sku text;
  v_subtotal numeric(12, 2);
  v_pendientes integer;
begin
  if coalesce(trim(p_clave), '') = '' then
    raise exception 'Falta la clave del pedido';
  end if;

  -- Reintento del mismo envio: devuelve el pedido que ya se grabo.
  select * into v_existente from pedidos_web where clave_idempotencia = p_clave;
  if found then
    return v_existente;
  end if;

  select c.* into v_config
  from tienda_config c
  join sucursales s on s.id = c.sucursal_id
  where c.sucursal_id = p_sucursal_id and s.activo;
  if not found then
    raise exception 'La sucursal no esta disponible para pedidos';
  end if;
  if not v_config.acepta_pedidos then
    raise exception 'Por el momento esta sucursal no esta tomando pedidos online';
  end if;

  if p_modalidad not in ('envio', 'retiro') then
    raise exception 'Elegi si lo queres con envio o para retirar';
  end if;
  if coalesce(trim(p_nombre), '') = '' then
    raise exception 'Falta tu nombre';
  end if;
  if length(regexp_replace(coalesce(p_telefono, ''), '\D', '', 'g')) < 8 then
    raise exception 'Revisa el telefono: tiene que tener al menos 8 numeros';
  end if;
  if p_modalidad = 'envio' and coalesce(trim(p_direccion), '') = '' then
    raise exception 'Falta la direccion de entrega';
  end if;
  if not coalesce(p_mayor_de_edad, false) then
    raise exception 'Tenes que confirmar que sos mayor de 18 anios';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'El pedido no tiene productos';
  end if;

  -- Antispam: sin pago online, lo unico que frena pedidos truchos es esto.
  select count(*) into v_pendientes
  from pedidos_web
  where telefono = p_telefono
    and estado = 'nuevo'
    and creado_en > now() - interval '1 hour';
  if v_pendientes >= 3 then
    raise exception 'Ya tenes pedidos esperando confirmacion. Espera que te contactemos';
  end if;

  -- Validacion de items y stock. Lo que figura sin stock no se puede pedir.
  -- Solo se LEE el stock: no se reserva ni se descuenta (eso pasa al cobrar
  -- la venta en el POS).
  for v_item in
    select x.sku_id, sum(x.cantidad)::integer as cantidad
    from jsonb_to_recordset(p_items) as x (
      sku_id uuid, cantidad integer, precio_unitario numeric
    )
    group by x.sku_id
  loop
    if v_item.cantidad is null or v_item.cantidad <= 0 then
      raise exception 'Hay un producto con cantidad invalida';
    end if;

    select nombre into v_nombre_sku
    from skus
    where id = v_item.sku_id and activo and not es_retornable;
    if not found then
      raise exception 'Hay un producto que ya no esta disponible en la tienda';
    end if;

    select coalesce(cantidad, 0) into v_stock
    from stock_sucursal
    where sku_id = v_item.sku_id and sucursal_id = p_sucursal_id;

    if coalesce(v_stock, 0) < v_item.cantidad then
      raise exception 'No hay stock suficiente de "%"', v_nombre_sku;
    end if;
  end loop;

  select coalesce(sum(x.cantidad * x.precio_unitario), 0) into v_subtotal
  from jsonb_to_recordset(p_items) as x (
    sku_id uuid, cantidad integer, precio_unitario numeric
  );

  insert into pedidos_web (
    codigo, sucursal_id, modalidad, programado_para, nombre, telefono,
    direccion, notas, subtotal, costo_envio, mayor_de_edad, clave_idempotencia
  ) values (
    substr(replace(gen_random_uuid()::text, '-', ''), 1, 16),
    p_sucursal_id, p_modalidad, p_programado_para, trim(p_nombre), trim(p_telefono),
    nullif(trim(coalesce(p_direccion, '')), ''), nullif(trim(coalesce(p_notas, '')), ''),
    v_subtotal,
    case when p_modalidad = 'envio' then v_config.costo_envio else 0 end,
    true, p_clave
  )
  returning * into v_pedido;

  insert into pedidos_web_items (pedido_web_id, sku_id, cantidad, precio_unitario, promocion_id, promocion_nombre)
  select v_pedido.id, x.sku_id, x.cantidad, x.precio_unitario, x.promocion_id, x.promocion_nombre
  from jsonb_to_recordset(p_items) as x (
    sku_id uuid, cantidad integer, precio_unitario numeric, promocion_id uuid, promocion_nombre text
  );

  return v_pedido;
end;
$$;

-- Solo el servidor de la app (service role) puede crear pedidos web.
revoke all on function crear_pedido_web(uuid, text, text, text, text, text, timestamptz, boolean, text, jsonb)
  from public, anon, authenticated;
grant execute on function crear_pedido_web(uuid, text, text, text, text, text, timestamptz, boolean, text, jsonb)
  to service_role;

-- =========================================================
-- Permisos
-- =========================================================
-- Estandar del proyecto: SELECT para authenticated en todas las tablas (RLS
-- decide que filas ve cada uno). Sin grants de escritura: nadie escribe estas
-- tablas directo desde la app en la fase 1.
grant select on all tables in schema public to authenticated;

-- La tienda lee con la service role. El proyecto tiene desactivado
-- "Automatically expose new tables", asi que se le da SELECT explicito solo
-- a lo que la tienda necesita leer (si ya lo tenia, no cambia nada).
grant select on
  sucursales, skus, productos, marcas, categorias,
  precios, precios_sucursal, precios_efectivo,
  recargos_sucursal, recargos_sku, descuentos_efectivo,
  stock_sucursal,
  promociones, promocion_items, promocion_precios,
  tienda_horarios, tienda_config, pedidos_web, pedidos_web_items
to service_role;
