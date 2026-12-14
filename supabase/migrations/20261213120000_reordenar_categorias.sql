-- Reordenar categorías: fusiones y renombres (ya aplicados a mano desde el SQL Editor).
-- Este archivo deja constancia versionada de los cambios.

-- Encendedores -> Tabaco (luego renombrada a Tabaquería)
update productos
set categoria_id = '6f8f3373-6c8b-464e-acb9-cbcb4588e6f6' -- Tabaco
where categoria_id = 'a482947b-3ed1-4de8-9053-867510295182'; -- Encendedores

delete from categorias
where id = 'a482947b-3ed1-4de8-9053-867510295182'; -- Encendedores

update categorias
set nombre = 'Tabaquería'
where id = '6f8f3373-6c8b-464e-acb9-cbcb4588e6f6'; -- Tabaco

-- Fiambres -> Embutidos (rename)
update categorias
set nombre = 'Embutidos'
where id = '82bc4449-6832-4950-a9fc-db576babd0fa'; -- Fiambres

-- Otros -> Snacks (rename)
update categorias
set nombre = 'Snacks'
where id = 'f18aec44-21bb-4a9b-b88e-124205b37d7a'; -- Otros

-- Cuchillos -> Regalería
update productos
set categoria_id = 'f2cb8d6e-60c1-4ab7-9514-8a3607fd55cd' -- Regalería
where categoria_id = '06e93a76-efb3-435a-834a-ead0034aeb58'; -- Cuchillos

delete from categorias
where id = '06e93a76-efb3-435a-834a-ead0034aeb58'; -- Cuchillos
