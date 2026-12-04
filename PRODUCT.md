# Product

<!-- impeccable:product-schema 1 -->

> Alcance: la **tienda online pública** de Bebidas Moe (`/tienda`, grupo de rutas `app/(tienda)`). El sistema interno (POS, stock, bandeja de pedidos) tiene su propia identidad en `docs/identidad-visual.md` y NO se rediseña acá.

## Platform

web

## Users

Clientes de Olavarría y de Laprida (Buenos Aires), mayores de 18 años, que compran bebidas para consumir esa noche o ese fin de semana: la juntada, el asado, el cumpleaños, el fernet con amigos, la cerveza fría. **Casi todos piden desde el celular** (confirmado por el dueño, 2026-11-24), muchas veces de noche o con apuro, con una mano, a veces con poca luz o poco ancho de banda. Quieren saber tres cosas sin esfuerzo: si lo tienen, cuánto sale y cuándo les llega.

Audiencia posterior, todavía no construida: comercios locales (bares, kioscos) que repiten pedidos.

## Product Purpose

Que un vecino pida bebidas a su sucursal de Bebidas Moe en pocos toques y las reciba en el momento (o las retire), sin registrarse, sin DNI y sin pagar online en la primera versión. Éxito: pedidos completos y bien armados que la cajera puede cargar en el POS sin llamar al cliente.

## Positioning

Es la tienda **de acá**. La competencia directa en Olavarría (Maui) juega a nacional: envío gratis a todo el país desde $100.000, checkout de 12 campos con DNI y pago por WhatsApp. Bebidas Moe responde con lo que un competidor nacional no puede copiar de verdad: stock real de la sucursal más cercana, precios propios de cada sucursal, envío en el momento dentro del horario comercial, y un pedido de cinco campos.

Dos ideas diferenciales elegidas por el dueño: **"Fría en tu puerta"** (envío en el momento) y **"Armá tu juntada"** (compra por ocasión, todavía no construida).

## Operating Context

- Dos sucursales con **precios, stock y horarios distintos**. La tienda pregunta la sucursal al entrar.
- Horarios: Olavarría (San Martín 1820) lun-sáb 10-13 y 16-21, dom 10-13 y 17-21. Laprida lun-vie 18-22, sáb 10-13 y 18-22, dom 10-13 y 17-21. Fuera de horario el pedido queda **programado** para la próxima apertura.
- Los precios con promoción y el precio "en efectivo" valen **solo pagando con billete** (en el local o al repartidor). Con otro medio de pago se cobra el precio de lista.
- Un pedido web **no es una venta**: la cajera lo carga en el POS y recién ahí sale el stock. El cliente sigue el estado del pedido en una página propia.
- El costo del delivery lo paga el comprador. Todavía no hay monto definido: se muestra "a confirmar".

## Capabilities and Constraints

- Stack existente: Next.js 16 + Tailwind v4 + Supabase, Inter como tipografía del proyecto. Sin dependencias nuevas sin avisar (CLAUDE.md).
- Fases siguientes sin construir: pago online con Mercado Pago, envío a todo el país (compra mínima $100.000, costo a cargo del comprador), ocasiones/kits.
- Retornables (envases con depósito) quedan fuera de la web hasta decidir cómo se venden.
- Lo que figura sin stock no se puede pedir. No se muestran cantidades exactas de stock.
- Español rioplatense en toda la interfaz ("vos", "pedí", "tenés").
- La tienda es indexable (desde 2026-12-04). Checkout y seguimiento de pedido llevan `robots: noindex`: tienen datos personales.

## Brand Commitments

- **Rojo Moe `#C8201A`** como color de marca, fondo blanco dominante y texto negro (pedido explícito del dueño).
- **Logo actual** (`public/logo-moe.png`), usado tal cual.
- Hablarle al cliente de vos, tono de comercio de barrio, sin sonar a cadena ni a jerga técnica.
- **Dirección de diseño elegida por el dueño (2026-11-24): tienda estándar, ejecutada a máximo nivel.** Rechazó explícitamente las direcciones experimentales (talonario, cartel pintado). Vara de calidad: Maui Bebidas (superarla en claridad y velocidad), PedidosYa/Rappi (pedido desde el celular) y una tienda Shopify moderna (aire y tipografía). Sin fotos de producto, cada tarjeta lleva un mosaico con la marca y un tinte suave por categoría; cuando exista `imagen_url`, la foto lo reemplaza.

## Evidence on Hand

- El logo y nada más. **No hay fotos de producto cargadas, ni fotos del local, del equipo o del reparto, ni testimonios, ni reseñas, ni cifras de ventas.** Nada de eso se inventa: la tienda tiene que verse bien sin fotografía y dejar los lugares de imagen marcados como pendientes.
- Datos reales: horarios, direcciones de sucursal, catálogo con nombre/marca/presentación/precio, promos y combos cargados en el sistema.

## Product Principles

1. **El producto es el precio y la disponibilidad.** Sin fotos, la jerarquía la hacen el nombre, la presentación y el precio. Una lista escaneable le gana a una grilla de cuadros vacíos.
2. **Un pedido en pocos toques, con una mano.** Cada paso se puede hacer con el pulgar, y cada campo que se pide tiene que justificarse.
3. **Honestidad con el dinero.** Siempre queda claro qué precio rige según cómo se paga y qué costo falta confirmar. Nada de sorpresas en el total.
4. **Lo local es la ventaja.** Sucursal, horario y tiempo de entrega son parte del diseño, no del pie de página.
5. **No inventar.** Ni fotos, ni testimonios, ni promesas de tiempo que nadie hizo.

## Accessibility & Inclusion

- Confirmación de mayoría de edad antes de ver el catálogo y al confirmar el pedido (venta de alcohol).
- Uso en celular, de noche, con una mano: objetivos táctiles amplios, contraste alto (WCAG AA mínimo), sin depender del color solo para el estado.
- Funcionar con conexiones lentas y respetar `prefers-reduced-motion`.
