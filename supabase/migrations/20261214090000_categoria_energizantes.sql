-- Categoria Energizantes: crearla y mover los energizantes que estaban mezclados en Gaseosas
-- (ya aplicado a mano desde el SQL Editor; este archivo deja constancia versionada).

insert into categorias (nombre) values ('Energizantes');

update productos
set categoria_id = (select id from categorias where nombre = 'Energizantes')
where categoria_id = (select id from categorias where nombre = 'Gaseosas')
  and nombre ilike '%monster%';

update productos
set categoria_id = (select id from categorias where nombre = 'Energizantes')
where categoria_id = (select id from categorias where nombre = 'Gaseosas')
  and nombre ilike '%red bull%';

update productos
set categoria_id = (select id from categorias where nombre = 'Energizantes')
where categoria_id = (select id from categorias where nombre = 'Gaseosas')
  and nombre ilike '%speed%';
