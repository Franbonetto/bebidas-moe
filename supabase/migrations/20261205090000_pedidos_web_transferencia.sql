-- Tienda online: pago por transferencia en pedidos web (2026-12-05).
--
-- Decisiones del dueño (Mercado Pago quedó descartado):
--
--   * El cliente elige al pedir: efectivo o transferencia.
--   * Efectivo: todo se paga al repartidor (o en el local). Todo sigue como antes.
--   * Transferencia: los PRODUCTOS se transfieren al alias de la empresa a
--     precio de lista (las promos son solo para efectivo). El ENVIO nunca
--     entra en la transferencia: se paga siempre en efectivo al repartidor.
--   * El cliente NO transfiere al hacer el pedido: primero una empleada
--     confirma que hay stock de todo y recien ahi le pide la transferencia
--     (asi nadie paga por algo que no podemos entregar).
--   * El cliente manda el comprobante por WhatsApp; la empleada verifica que
--     entro la plata y marca "pago recibido": ahi el pedido pasa a aceptado.
--
-- Estado del pago (pago_estado), solo para transferencia:
--
--   pendiente  -> el cliente pidio; nadie le escribio todavia
--   solicitado -> una empleada confirmo stock y le pidio la transferencia
--   recibido   -> la empleada verifico que la plata entro (y acepto el pedido)
--
-- Reglas que se mantienen: un pedido web NO mueve stock (lo mueve el cobro en
-- el POS) y todo cambio queda en pedidos_web_historial, que es insert-only.
-- Los reembolsos (pago recibido y pedido cancelado despues) se hacen a mano
-- por el banco: el sistema solo guarda el motivo de la cancelacion.
--
-- Orden de despliegue: correr este SQL ANTES de subir el codigo nuevo. El
-- codigo viejo sigue andando con esto aplicado (crear_pedido_web de 10
-- parametros se mantiene, ahora como atajo de la nueva).

-- =========================================================
-- Columnas
-- =========================================================

alter table pedidos_web drop constraint if exists pedidos_web_medio_pago_previsto_check;
alter table pedidos_web
  add constraint pedidos_web_medio_pago_previsto_check
  check (medio_pago_previsto in ('efectivo', 'transferencia'));

alter table pedidos_web
  add column if not exists pago_estado text not null default 'no_aplica'
    check (pago_estado in ('no_aplica', 'pendiente', 'solicitado', 'recibido')),
  -- Lo que la empleada pidio transferir (por defecto el total de productos).
  add column if not exists monto_transferencia numeric(12, 2)
    check (monto_transferencia is null or monto_transferencia > 0),
  add column if not exists pago_solicitado_en timestamptz,
  add column if not exists pago_solicitado_por uuid references usuarios (id),
  add column if not exists pago_confirmado_en timestamptz,
  add column if not exists pago_confirmado_por uuid references usuarios (id),
  -- Solo efectivo: "¿con cuanto pagas?", para que el repartidor lleve vuelto.
  add column if not exists paga_con numeric(12, 2)
    check (paga_con is null or paga_con > 0);

-- Transferencia <-> tiene estado de pago. Efectivo nunca lo tiene.
alter table pedidos_web
  add constraint pedidos_web_pago_coherente
  check ((medio_pago_previsto = 'transferencia') = (pago_estado <> 'no_aplica'));

-- =========================================================
-- crear_pedido_web(): version con medio de pago
-- =========================================================
-- Misma logica que la de 20261128200000_tienda_tope_pedidos.sql, mas el medio
-- de pago y el "con cuanto pagas". La app calcula los items al precio que
-- corresponde al medio (lista si es transferencia) y la funcion suma el
-- subtotal a partir de ellos.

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
  p_items jsonb,
  p_medio_pago text,
  p_paga_con numeric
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
  if p_medio_pago not in ('efectivo', 'transferencia') then
    raise exception 'Elegi como queres pagar: efectivo o transferencia';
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
  if p_paga_con is not null and p_paga_con <= 0 then
    raise exception 'Revisa con cuanto vas a pagar';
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
    direccion, notas, subtotal, costo_envio, mayor_de_edad, clave_idempotencia,
    medio_pago_previsto, pago_estado, paga_con
  ) values (
    substr(replace(gen_random_uuid()::text, '-', ''), 1, 16),
    p_sucursal_id, p_modalidad, p_programado_para, trim(p_nombre), trim(p_telefono),
    nullif(trim(coalesce(p_direccion, '')), ''), nullif(trim(coalesce(p_notas, '')), ''),
    v_subtotal,
    case when p_modalidad = 'envio' then v_config.costo_envio else 0 end,
    true, p_clave,
    p_medio_pago,
    case when p_medio_pago = 'transferencia' then 'pendiente' else 'no_aplica' end,
    -- "Con cuanto pagas" solo tiene sentido en efectivo.
    case when p_medio_pago = 'efectivo' then p_paga_con else null end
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

revoke all on function crear_pedido_web(uuid, text, text, text, text, text, timestamptz, boolean, text, jsonb, text, numeric)
  from public, anon, authenticated;
grant execute on function crear_pedido_web(uuid, text, text, text, text, text, timestamptz, boolean, text, jsonb, text, numeric)
  to service_role;

-- La firma vieja (10 parametros) sigue existiendo para que el codigo que
-- todavia no se actualizo no falle: pide siempre efectivo. Los permisos se
-- conservan (create or replace no los toca).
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
begin
  return crear_pedido_web(
    p_sucursal_id, p_modalidad, p_nombre, p_telefono, p_direccion, p_notas,
    p_programado_para, p_mayor_de_edad, p_clave, p_items, 'efectivo', null
  );
end;
$$;

-- =========================================================
-- cambiar_estado_pedido_web(): la transferencia no se acepta sola
-- =========================================================
-- Igual que la de 20261123100000_pedidos_web_bandeja.sql, con un control mas:
-- un pedido por transferencia pasa a "aceptado" solamente al confirmar el
-- pago (confirmar_pago_pedido_web, abajo), nunca con el boton de aceptar.

create or replace function cambiar_estado_pedido_web(
  p_pedido_id uuid,
  p_estado text,
  p_motivo text default null
)
returns pedidos_web
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pedido pedidos_web;
  v_permitido boolean;
  v_estado_anterior text;
begin
  if not usuario_activo() then
    raise exception 'Usuario inactivo o no autenticado';
  end if;

  -- Bloquea la fila: dos personas tocando el mismo pedido a la vez no se pisan.
  select * into v_pedido from pedidos_web where id = p_pedido_id for update;
  if not found then
    raise exception 'No existe ese pedido';
  end if;

  if not opera_sucursal(v_pedido.sucursal_id) then
    raise exception 'No tenes permiso para manejar los pedidos de esta sucursal';
  end if;

  v_permitido := case
    when v_pedido.estado = 'nuevo' and p_estado in ('aceptado', 'cancelado') then true
    when v_pedido.estado = 'aceptado' and p_estado = 'cancelado' then true
    when v_pedido.estado = 'aceptado' and p_estado = 'listo_para_retirar' and v_pedido.modalidad = 'retiro' then true
    when v_pedido.estado = 'listo_para_retirar' and p_estado = 'cancelado' then true
    when v_pedido.estado = 'en_camino' and p_estado = 'entregado' then true
    else false
  end;

  if not v_permitido then
    raise exception 'No se puede pasar el pedido de "%" a "%"', v_pedido.estado, p_estado;
  end if;

  if p_estado = 'aceptado' and v_pedido.pago_estado <> 'no_aplica' then
    raise exception 'Un pedido por transferencia se acepta al confirmar que entro el pago';
  end if;

  if p_estado = 'cancelado' then
    if v_pedido.venta_id is not null then
      raise exception 'El pedido ya tiene una venta: no se puede cancelar';
    end if;
    if coalesce(trim(p_motivo), '') = '' then
      raise exception 'Para cancelar un pedido hay que indicar el motivo';
    end if;
  end if;

  v_estado_anterior := v_pedido.estado;

  update pedidos_web
  set estado = p_estado,
      cancelado_motivo = case when p_estado = 'cancelado' then trim(p_motivo) else cancelado_motivo end,
      actualizado_en = now()
  where id = p_pedido_id
  returning * into v_pedido;

  insert into pedidos_web_historial (pedido_web_id, sucursal_id, estado_anterior, estado_nuevo, usuario_id, motivo)
  values (
    v_pedido.id, v_pedido.sucursal_id, v_estado_anterior,
    p_estado, auth.uid(), nullif(trim(coalesce(p_motivo, '')), '')
  );

  return v_pedido;
end;
$$;

-- =========================================================
-- solicitar_transferencia_pedido_web()
-- =========================================================
-- La empleada ya confirmo que hay stock de todo y le pide la transferencia al
-- cliente. Se puede volver a llamar (por ejemplo para corregir el monto o
-- reenviar el mensaje) mientras el pago no se haya recibido.

create or replace function solicitar_transferencia_pedido_web(
  p_pedido_id uuid,
  p_monto numeric
)
returns pedidos_web
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pedido pedidos_web;
begin
  if not usuario_activo() then
    raise exception 'Usuario inactivo o no autenticado';
  end if;

  select * into v_pedido from pedidos_web where id = p_pedido_id for update;
  if not found then
    raise exception 'No existe ese pedido';
  end if;

  if not opera_sucursal(v_pedido.sucursal_id) then
    raise exception 'No tenes permiso para manejar los pedidos de esta sucursal';
  end if;

  if v_pedido.medio_pago_previsto <> 'transferencia' then
    raise exception 'Este pedido se paga en efectivo: no lleva transferencia';
  end if;
  if v_pedido.estado <> 'nuevo' or v_pedido.pago_estado not in ('pendiente', 'solicitado') then
    raise exception 'A este pedido ya no se le puede pedir la transferencia';
  end if;
  if p_monto is null or p_monto <= 0 then
    raise exception 'El monto a transferir tiene que ser mayor a cero';
  end if;

  update pedidos_web
  set pago_estado = 'solicitado',
      monto_transferencia = round(p_monto, 2),
      pago_solicitado_en = coalesce(pago_solicitado_en, now()),
      pago_solicitado_por = coalesce(pago_solicitado_por, auth.uid()),
      actualizado_en = now()
  where id = p_pedido_id
  returning * into v_pedido;

  insert into pedidos_web_historial (pedido_web_id, sucursal_id, estado_anterior, estado_nuevo, usuario_id, motivo)
  values (
    v_pedido.id, v_pedido.sucursal_id, v_pedido.estado, v_pedido.estado, auth.uid(),
    'Se pidio la transferencia de $' || to_char(v_pedido.monto_transferencia, 'FM999G999G990D00')
  );

  return v_pedido;
end;
$$;

-- =========================================================
-- confirmar_pago_pedido_web()
-- =========================================================
-- La empleada verifico que la plata entro. Deja quien y cuando, y acepta el
-- pedido (nuevo -> aceptado) en la misma transaccion.

create or replace function confirmar_pago_pedido_web(
  p_pedido_id uuid
)
returns pedidos_web
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pedido pedidos_web;
begin
  if not usuario_activo() then
    raise exception 'Usuario inactivo o no autenticado';
  end if;

  select * into v_pedido from pedidos_web where id = p_pedido_id for update;
  if not found then
    raise exception 'No existe ese pedido';
  end if;

  if not opera_sucursal(v_pedido.sucursal_id) then
    raise exception 'No tenes permiso para manejar los pedidos de esta sucursal';
  end if;

  -- Reintento (doble toque): ya esta confirmado.
  if v_pedido.pago_estado = 'recibido' then
    return v_pedido;
  end if;

  if v_pedido.estado <> 'nuevo' or v_pedido.pago_estado <> 'solicitado' then
    raise exception 'Primero hay que pedirle la transferencia al cliente';
  end if;

  update pedidos_web
  set pago_estado = 'recibido',
      pago_confirmado_en = now(),
      pago_confirmado_por = auth.uid(),
      estado = 'aceptado',
      actualizado_en = now()
  where id = p_pedido_id
  returning * into v_pedido;

  insert into pedidos_web_historial (pedido_web_id, sucursal_id, estado_anterior, estado_nuevo, usuario_id, motivo)
  values (
    v_pedido.id, v_pedido.sucursal_id, 'nuevo', 'aceptado', auth.uid(),
    'Pago por transferencia recibido ($' || to_char(v_pedido.monto_transferencia, 'FM999G999G990D00') || ')'
  );

  return v_pedido;
end;
$$;

-- =========================================================
-- Permisos
-- =========================================================
-- Las dos funciones nuevas son SECURITY DEFINER (no necesitan GRANT). Las
-- columnas nuevas viven en una tabla que ya tiene SELECT para authenticated.
-- Por las dudas, igual que en cada migracion de tablas:
grant select on all tables in schema public to authenticated;
