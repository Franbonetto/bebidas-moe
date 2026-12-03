-- Tienda online: tope de pedidos sin despachar por sucursal (2026-11-28).
--
-- El freno por telefono (3 pedidos "nuevos" por hora) no alcanza si alguien
-- cambia de telefono en cada pedido: llena la bandeja con pedidos truchos y la
-- cajera pierde tiempo filtrando. Este tope es el segundo freno.
--
-- Regla (la definio el usuario): una sucursal tiene como maximo 15 pedidos web
-- SIN DESPACHAR a la vez. Cuando uno se despacha, se libera un lugar y entra
-- otro pedido, y asi.
--
--   * "Sin despachar" = estado 'nuevo' o 'aceptado'.
--   * Se libera al pasar a 'en_camino' (envio cargado en el POS),
--     'listo_para_retirar', 'entregado' o 'cancelado'.
--   * Cuenta tambien los pedidos programados para la proxima apertura: son
--     pedidos reales que la cajera va a tener que atender.
--
-- El tope vive en tienda_config para poder cambiarlo sin tocar codigo:
--   update tienda_config set tope_pedidos_sin_despachar = 25, actualizado_en = now()
--   where sucursal_id = (select id from sucursales where nombre = 'Olavarría');
--
-- Cuando se llega al tope, la tienda le dice al cliente que pruebe en unos
-- minutos. No se pierde nada: el carrito queda armado en su navegador.
--
-- Esta migracion reemplaza crear_pedido_web() (misma firma que la de
-- 20261123090000_tienda_fase1.sql) y solo agrega el control del tope.

alter table tienda_config
  add column if not exists tope_pedidos_sin_despachar integer not null default 15
    check (tope_pedidos_sin_despachar > 0);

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
  v_sin_despachar integer;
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

  -- Antispam por telefono.
  select count(*) into v_pendientes
  from pedidos_web
  where telefono = p_telefono
    and estado = 'nuevo'
    and creado_en > now() - interval '1 hour';
  if v_pendientes >= 3 then
    raise exception 'Ya tenes pedidos esperando confirmacion. Espera que te contactemos';
  end if;

  -- Antispam por sucursal: tope de pedidos sin despachar. El lock evita que
  -- dos pedidos simultaneos pasen los dos con el contador en 14.
  perform pg_advisory_xact_lock(hashtext('pedidos_web_tope:' || p_sucursal_id::text));
  select count(*) into v_sin_despachar
  from pedidos_web
  where sucursal_id = p_sucursal_id
    and estado in ('nuevo', 'aceptado');
  if v_sin_despachar >= v_config.tope_pedidos_sin_despachar then
    -- Sin las palabras "stock" ni "disponible": la app las usa para decidir si
    -- recarga el carrito, y aca no hay nada que recargar.
    raise exception 'Estamos con muchos pedidos en este momento. Proba de nuevo en unos minutos';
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

-- Mismos permisos que antes: solo el servidor de la app (service role).
revoke all on function crear_pedido_web(uuid, text, text, text, text, text, timestamptz, boolean, text, jsonb)
  from public, anon, authenticated;
grant execute on function crear_pedido_web(uuid, text, text, text, text, text, timestamptz, boolean, text, jsonb)
  to service_role;

-- tienda_config no se escribe desde la app (el tope se cambia desde el SQL
-- Editor): no hace falta ningun grant de escritura. El SELECT ya lo tiene.
