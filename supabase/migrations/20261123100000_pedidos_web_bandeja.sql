-- Tienda online, fase 2: bandeja de pedidos web en el sistema.
--
-- El personal ve los pedidos que entran por la web, los acepta, los prepara y
-- los carga en el POS. Reglas que se mantienen (CLAUDE.md):
--
--   * Un pedido web NO mueve stock. El stock lo mueve confirmar_venta() cuando
--     la cajera cobra el pedido en /envios (con envio) o en el Punto de venta
--     (para retirar). Estas funciones solo cambian el estado del pedido.
--   * Un pedido, una venta: el POS usa el id del pedido como clave de
--     idempotencia de confirmar_venta(), asi que cargar dos veces el mismo
--     pedido devuelve la misma venta en vez de grabar otra.
--   * Todo queda con rastro: cada cambio de estado se guarda en
--     pedidos_web_historial con quien lo hizo y cuando. El historial es
--     insert-only (nadie lo edita ni lo borra).
--
-- Circuito de estados:
--
--   nuevo -> aceptado -> (envio)  en_camino -> entregado
--                     -> (retiro) listo_para_retirar -> entregado
--   nuevo / aceptado / listo_para_retirar -> cancelado (con motivo)
--
-- en_camino y (para retiro) entregado los pone vincular_pedido_web_venta() al
-- cobrar: despachar un envio ES haberlo vendido (el stock sale en ese momento,
-- igual que en /envios hoy). "entregado" de un envio lo marca la cajera a mano
-- cuando vuelve el motomandado.

-- =========================================================
-- Columna de motivo de cancelacion
-- =========================================================

alter table pedidos_web add column cancelado_motivo text;

-- =========================================================
-- Historial de estados (insert-only)
-- =========================================================

create table pedidos_web_historial (
  id uuid primary key default gen_random_uuid(),
  pedido_web_id uuid not null references pedidos_web (id),
  -- Regla 3: todo lleva sucursal.
  sucursal_id uuid not null references sucursales (id),
  estado_anterior text,
  estado_nuevo text not null,
  usuario_id uuid references usuarios (id),
  fecha timestamptz not null default now(),
  motivo text,
  -- Solo cuando el cambio vino de cobrar el pedido en el POS.
  venta_id uuid references ventas (id)
);

create index pedidos_web_historial_pedido_idx on pedidos_web_historial (pedido_web_id, fecha);

alter table pedidos_web_historial enable row level security;

create policy pedidos_web_historial_select on pedidos_web_historial
  for select to authenticated
  using (usuario_activo() and (es_dueno() or opera_sucursal(sucursal_id)));

-- Sin politicas ni grants de insert/update/delete: solo las funciones de abajo
-- (SECURITY DEFINER) escriben el historial.

-- =========================================================
-- cambiar_estado_pedido_web()
-- =========================================================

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
-- vincular_pedido_web_venta()
-- =========================================================
-- Se llama justo despues de confirmar_venta(), desde el servidor de la app.
-- Es idempotente: si el pedido ya esta vinculado a ESA venta, no hace nada
-- (el reintento del cobro devuelve la misma venta y vuelve a pasar por aca).

create or replace function vincular_pedido_web_venta(
  p_pedido_id uuid,
  p_venta_id uuid
)
returns pedidos_web
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pedido pedidos_web;
  v_venta ventas;
  v_estado_anterior text;
  v_estado_nuevo text;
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

  -- Reintento del mismo cobro: ya esta hecho.
  if v_pedido.venta_id is not null then
    if v_pedido.venta_id = p_venta_id then
      return v_pedido;
    end if;
    raise exception 'Este pedido ya tiene otra venta asociada';
  end if;

  if v_pedido.estado not in ('nuevo', 'aceptado', 'listo_para_retirar') then
    raise exception 'El pedido esta "%" y ya no se puede cobrar', v_pedido.estado;
  end if;

  select * into v_venta from ventas where id = p_venta_id;
  if not found or v_venta.estado <> 'confirmada' then
    raise exception 'La venta no existe o no esta confirmada';
  end if;
  if v_venta.sucursal_id <> v_pedido.sucursal_id then
    raise exception 'La venta es de otra sucursal que el pedido';
  end if;
  if v_pedido.modalidad = 'envio' and not v_venta.es_envio then
    raise exception 'Un pedido con envio se carga desde Envios';
  end if;
  if v_pedido.modalidad = 'retiro' and v_venta.es_envio then
    raise exception 'Un pedido para retirar se carga desde el Punto de venta';
  end if;

  v_estado_anterior := v_pedido.estado;
  v_estado_nuevo := case when v_pedido.modalidad = 'envio' then 'en_camino' else 'entregado' end;

  update pedidos_web
  set estado = v_estado_nuevo, venta_id = p_venta_id, actualizado_en = now()
  where id = p_pedido_id
  returning * into v_pedido;

  insert into pedidos_web_historial (
    pedido_web_id, sucursal_id, estado_anterior, estado_nuevo, usuario_id, venta_id
  ) values (
    v_pedido.id, v_pedido.sucursal_id, v_estado_anterior, v_estado_nuevo, auth.uid(), p_venta_id
  );

  return v_pedido;
end;
$$;

-- =========================================================
-- Permisos
-- =========================================================
-- Tabla nueva: SELECT para authenticated (RLS decide que filas). Las dos
-- funciones son SECURITY DEFINER y no necesitan grants de escritura.
grant select on all tables in schema public to authenticated;
