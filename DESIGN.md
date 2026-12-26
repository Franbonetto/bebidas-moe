---
name: Bebidas Moe, tienda online
description: Tienda de delivery estándar ejecutada a máximo nivel. Blanco, tinta casi negra, rojo Moe solo para acción y estado activo.
colors:
  moe: "#c8201a"
  moe-deep: "#a81812"
  moe-soft: "#fdf2f2"
  bg: "#ffffff"
  bg-2: "#f7f7f8"
  border: "#e5e5e7"
  border-strong: "#d4d4d8"
  borde-campo: "#85858f"
  text: "#18181b"
  text-2: "#71717a"
  ink-2: "#52525b"
  ok: "#15803d"
  ok-bg: "#f0fdf4"
  warn: "#a16207"
  warn-bg: "#fefce8"
  err: "#b91c1c"
  err-bg: "#fef2f2"
  tint-1: "#fbedea"
  tint-2: "#f7f0e3"
  tint-3: "#eaf3ea"
  tint-4: "#e8f1f8"
  tint-5: "#f1ecf8"
  tint-6: "#ededf0"
typography:
  display-hero:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "clamp(44px, 8vw, 72px)"
    fontWeight: 800
    lineHeight: 0.94
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "22px (28px en md+)"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  hero:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "23px (30px en sm, 36px en lg, 40px en xl)"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  section-title:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "20px (26px en md+)"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  caption:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: 1.25
  brand-tile:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "clamp(1.15rem, 5vw, 1.65rem)"
    fontWeight: 800
    lineHeight: 0.96
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  product-name:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "14.5px"
    fontWeight: 500
    lineHeight: 1.375
  price:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 600
    lineHeight: 1
    fontFeature: "tabular-nums"
  label:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.25
rounded:
  md: "12px"
  lg: "16px"
  pill: "999px"
spacing:
  page-x-mobile: "12px"
  page-x-sm: "16px"
  grid-gap: "12px"
  touch-target: "44px"
components:
  button-primary:
    backgroundColor: "{colors.moe}"
    textColor: "{colors.bg}"
    rounded: "{rounded.md}"
    height: "48px"
    padding: "0 24px"
  button-primary-hover:
    backgroundColor: "{colors.moe-deep}"
  button-on-red:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.moe}"
    rounded: "{rounded.md}"
    height: "48px"
    padding: "0 24px"
  button-add:
    backgroundColor: "{colors.moe}"
    textColor: "{colors.bg}"
    rounded: "{rounded.pill}"
    size: "44px"
  chip:
    backgroundColor: "{colors.bg-2}"
    textColor: "{colors.text}"
    rounded: "{rounded.pill}"
    height: "44px"
    padding: "0 16px"
  chip-active:
    backgroundColor: "{colors.text}"
    textColor: "{colors.bg}"
  hero:
    backgroundColor: "{colors.moe}"
    textColor: "{colors.bg}"
    rounded: "{rounded.lg}"
    padding: "20px"
  product-tile:
    backgroundColor: "{colors.tint-1}"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    padding: "14px"
  search-field:
    backgroundColor: "{colors.bg-2}"
    textColor: "{colors.text}"
    rounded: "{rounded.pill}"
    height: "44px"
  promo-badge:
    backgroundColor: "{colors.moe-soft}"
    textColor: "{colors.moe}"
    rounded: "8px"
---

# Design System: Bebidas Moe, tienda online

**Frontera.** Este archivo describe SOLO la tienda pública (`app/(tienda)/tienda/`). El sistema interno (ERP/POS, Inter, rojo solo como acento, radio 8px, ver `docs/identidad-visual.md`) es otro sistema y no hereda nada de acá: el hero rojo plano, Bricolage, los radios de 12/16/píldora y los mosaicos tintados no existen adentro. Los tokens base (`--moe`, `--bg`, `--text`, estados) se comparten por nombre en `app/globals.css`; los de la tienda (`moe-deep`, `ink-2`, `borde-campo`, `tint-1..6`, `font-display`, `font-ui`) viven en el mismo `@theme` pero solo los usa la tienda.

## Overview

**Creative North Star: "El mostrador de la esquina, a un pulgar de distancia"**

La tienda es una tienda de delivery estándar, ejecutada con oficio: blanco dominante, tinta casi negra, un único rojo que significa "tocá acá" o "esto está activo". Se piensa para un vecino con el celular en una mano, de noche, que quiere bebidas ya y no quiere registrarse. Rechaza la grilla de fotos vacías y el checkout de doce campos.

Como no hay fotos de producto, la identidad la llevan la tipografía y el color: un hero rojo plano con titular grande, y mosaicos donde la marca va en grande sobre un tinte suave por categoría. Se ve intencional y se reemplaza solo cuando el SKU tenga `imagen_url`.

**Key Characteristics:**
- Blanco y tinta casi negra; rojo Moe reservado a acción, foco y estado activo, más el hero como única gran superficie roja.
- Plano: sin sombras, salvo hojas modales (y una excepción no canonizada, ver Elevation).
- Radios 12 / 16 / píldora; todo lo tocable de 44px como mínimo.
- Bricolage Grotesque para títulos y marca; Geist para interfaz y precios tabulares.
- Movimiento solo de entrada, corto, con respuesta al dedo (`scale(0.97)`).
- Español rioplatense, voseo ("Pedí", "Buscá", "Sumalos").

## Colors

Estrategia de paleta: restringida con un único acento. Neutros fríos casi sin croma, un rojo, seis tintes pastel solo para mosaicos.

### Primary
- **Rojo Moe** (`{colors.moe}`): botón primario, botón de agregar, hero, barra inferior del pedido, selección de texto, anillo de foco, links de acción ("Ver todo"). Sobre blanco da 5.7:1.
- **Rojo Moe apretado** (`{colors.moe-deep}`): solo estado hover/pulsado de lo rojo.
- **Rojo Moe suave** (`{colors.moe-soft}`): fondo de la insignia de promo ("2x $...") y hover de links rojos.

### Neutral
- **Blanco** (`{colors.bg}`): fondo de página, hojas, tarjetas.
- **Gris papel** (`{colors.bg-2}`): campo de búsqueda, chips sin activar, hover.
- **Tinta** (`{colors.text}`): texto, chip activo, insignia de pack.
- **Tinta secundaria** (`{colors.text-2}`): presentación, notas. **`{colors.ink-2}`** la reemplaza sobre los tintes de categoría (6.5:1; `text-2` ahí no llega a 4.5).
- **Bordes** (`{colors.border}`, `{colors.border-strong}`): divisores y bordes decorativos. **`{colors.borde-campo}`** (3.5:1) es el borde de campos, stepper y selectores: `border-strong` no llega a 2:1 y no sirve para controles.
- **Estados** (`ok`, `warn`, `err` con su `-bg`): abierto/cerrado de la sucursal, avisos, "Sin stock", errores de formulario. Siempre fondo claro más texto de color.

### Tintes de categoría
`tint-1` a `tint-6` (rosado, crema, verde, celeste, lila, gris) en hex a propósito (oklch no existe en los Chrome viejos del mostrador). Un tinte por categoría, asignado por posición (`n % 6`). Solo fondo de mosaico sin foto; nunca texto, borde ni botón.

### Named Rules
**The Una Sola Orden Rule.** El rojo dice "acción o activo". Lo único rojo grande es el hero y la barra del pedido; en cualquier otro lado el rojo es un botón, un foco o un link.
**The Tinte No Es Estado Rule.** Los tintes pastel identifican categoría, no significado. Estado (ok, aviso, error) usa solo los colores universales con su fondo claro.

## Typography

**Display Font:** Bricolage Grotesque (eje óptico `opsz`, fallback system-ui)
**Body Font:** Geist (fallback system-ui)

**Character:** Bricolage firme y apretada para titulares y marcas; Geist neutra y limpia para todo lo que se lee o se paga. Distintas de Inter, que es del sistema interno.

### Hierarchy
- **Hero** (500, 22px en celular, 28px en sm, 30px en md, 36px en lg y 40px en xl, 1.1, -0.02em; simplificado 2026-12-21): una vez, "Tus bebidas, directo a casa" (título del 2026-12-22), sin punto final y más liviano que antes (500, no 600). Sin subtítulo: lo acompañan solo el botón "Ver productos" y el estado de la sucursal.
- **Headline de página** (700, 32px a 40px md, -0.025em): títulos de checkout y seguimiento.
- **Headline de sección** (600, 20px a 26px md): nombre de categoría en el catálogo, "Más vendidos". Títulos del carrito, de las hojas y estados vacíos: 700, 22px.
- **Marca del mosaico** (800, clamp 1.15 a 1.65rem, 0.96): marca en grande sobre el tinte; debajo la variante en 13.5px `ink-2`.
- **Nombre de producto** (500, 14.5px, dos líneas máx.) y **presentación** (400, 13px, `text-2`).
- **Precio** (600, 18px, tabular): "$ efectivo" con la palabra "efectivo" en 12px; el precio de otro medio debajo en 12.5px. Total del carrito 26px, del checkout 24px.
- **Cuerpo** (400, 15px). **Label/chip** (500, 13 a 14.5px). Inputs en 16px para que iOS no haga zoom.

### Named Rules
**The Números Tabulares Rule.** `.tienda` activa `tabular-nums` globalmente; todo importe y cantidad se alinea en columna.
**The Un Solo Display Rule.** Bricolage solo para títulos y marca; precios, botones y etiquetas siempre Geist.

## Layout

Contenedor `max-w-[1240px]` (checkout 1040px), margen lateral 12px en celular y 16px desde `sm`. Encabezado fijo de 56px (64px en md): logo, búsqueda, sucursal (md+) y carrito. Debajo, barra de categorías pegajosa con chips en riel horizontal. Catálogo en grilla de 2 columnas en celular, 3 en `sm`, 4 en `lg`, 5 en `xl`, con separación 12px horizontal y 24 a 32px vertical. La vista "Todo" usa rieles de scroll con imán (`scroll-snap`, sin barra en celular, barra fina en escritorio) que pasan a grilla desde `sm`. Hero en dos columnas desde md (1.25fr / 1fr); las tres garantías van en fila de tres en celular y apiladas en md+. En celular la barra inferior "Ver pedido" fija el carrito al pulgar; en md+ el carrito vive en el encabezado y se abre como hoja lateral de 440px. Checkout en dos columnas desde `lg` (formulario + resumen de 380px). Respeta `safe-area-inset-bottom`.

## Elevation & Depth

Plano por defecto: la profundidad se logra con bordes de 1px, el gris papel y el hero rojo. La única elevación real son las hojas modales (`<dialog>` nativo: carrito y mayoría de edad), que se separan con un velo `rgba(24,24,27,0.5)` y una animación de entrada.

### Named Rules
**The Plano Salvo Hoja Rule.** Una superficie flotante se anuncia con el velo del `<dialog>`, no con sombra.

## Shapes

Tres formas: **píldora** (999px) para búsqueda, chips, botón de agregar, stepper, insignias de estado y de pack; **12px** (`rounded-xl`) para botones de texto, campos y mosaicos de producto; **16px** (`rounded-2xl`) para el hero, la barra inferior y la hoja del carrito en celular (solo esquinas superiores). Insignias de promo y avisos en 8px. Bordes de 1px; los controles de formulario con `borde-campo`.

## Components

### Buttons
- **Primario:** rojo Moe, texto blanco, 48px de alto, radio 12px, 15 a 16px semibold; hover `moe-deep`. El carrito/checkout usa 56px.
- **Sobre rojo:** blanco con texto rojo; el foco es blanco dentro de `.sobre-rojo`. Link secundario en el hero: texto blanco subrayado.
- **Agregar:** círculo rojo de 44px con "+" en la esquina inferior derecha del mosaico; al sumar se reemplaza por el stepper.
- **Secundario:** borde `border-strong`, fondo blanco, hover `bg-2`.
- **Respuesta:** toda acción lleva la clase `press`: `scale(0.97)`, 160ms, `cubic-bezier(0.23,1,0.32,1)`.

### Chips
Píldora de 44px (36px en subcategorías); inactivo gris papel con hover `border`; activo tinta con texto blanco (`aria-pressed`). El chip activo es tinta, no rojo. La barra fija de categorías muestra solo "Todo", las cinco prioritarias (Cerveza, Vinos, Fernet, Gin, Gaseosas) y la elegida si es otra; el resto se alcanza desde "Todas las categorías". Ese botón va en contorno (no relleno) para que el único relleno oscuro de la barra sea la categoría activa.

### Cards / Containers (tarjeta de producto)
Sin caja: mosaico + texto. Mosaico `aspect-[5/4]` (3/2 en lg) con tinte de categoría, marca en Bricolage, variante en `ink-2`; con foto, `aspect-square` sobre gris papel y `object-contain`. Insignia inferior izquierda: "Pack x6" (tinta, texto blanco) o "Sin stock" (blanca, texto de error; el mosaico baja a 50%). Debajo, nombre, presentación y precio en efectivo; el precio de otro medio y la promo en insignia `moe-soft`. No se avisa "quedan pocas": el mínimo cargado es nivel de reposición, no escasez.

### Inputs / Fields
Búsqueda: píldora gris papel de 44px sin borde, ícono a la izquierda, sin la cruz nativa. Campos de formulario: radio 12px, borde `borde-campo`, texto 16px, error con `err`. Foco global: anillo de 2px rojo Moe con offset 2px (blanco sobre rojo).

### Navigation
Encabezado blanco con borde inferior, una sola fila. Celular: logo, píldora de sucursal (pin, nombre, flecha), lupa y bolsa; la lupa cambia la fila por el campo de búsqueda con "Cancelar". Desde md: logo con el nombre (visible desde `sm`), búsqueda siempre visible, sucursal y bolsa con contador y total.

### Todas las categorías (`menu-categorias.tsx`)
Listado completo de las categorías reales de la sucursal, con la cantidad de productos de cada una y "Vinos" abierto en sus cuatro tipos (Vinos tintos a dos toques). Celular y tablet: hoja inferior (`<dialog>`, hasta 88dvh, filas de 48px, máximo 560px de ancho desde md). Desde `lg`: panel desplegable bajo el botón (820px máximo, tres columnas, cierra con clic afuera o Escape; borde, sin sombra). Es solo navegación: la selección vive en `CatalogoTienda` y la leen los accesos, el listado y los chips de la barra fija, así que siempre coinciden.

### Hoja del carrito (`<dialog>` nativo)
Celular: hoja inferior de hasta 88dvh con esquinas superiores de 16px; md+: panel lateral de 440px a toda la altura. Líneas separadas por divisores, total en efectivo a 26px, CTA rojo de 56px. Mientras está abierta la página de atrás no se desplaza. La zona con scroll de las tres hojas (carrito, categorías, filtros) usa `flex-auto` con un alto mínimo, **no** `flex-1`: en Safari de iPhone un `flex-1` (`flex-basis: 0%`) dentro de un `<dialog>` de alto automático puede colapsar a 0px y la lista queda oculta. En el encabezado hay un "Vaciar pedido" subrayado que pide confirmación en el lugar ("Sí, vaciar" / "No"); solo aparece si hay productos.

### Barra inferior del pedido
Solo celular. Rojo Moe, 56px, radio 16px: contador en círculo blanco, "Ver pedido" y total en efectivo. Aparece al sumar el primer producto; se oculta en checkout, seguimiento y con el carrito abierto.

### Botón de WhatsApp (`boton-whatsapp.tsx`)
Círculo verde `ok` de 56px, flotante, con el ícono de WhatsApp; abre `wa.me/<teléfono de la sucursal>?text=Hola%20Bebidas%20Moe` en otra pestaña (el teléfono sale de `lib/tienda/contacto.ts`, así que cambia con la sucursal elegida). Abajo a la izquierda hasta 1399px —a la derecha quedaría sobre los "+" de las tarjetas— y a la derecha desde 1400px, donde sobra margen. En celular sube 5rem cuando aparece la barra del pedido. **Se esconde mientras se baja por la página y vuelve al subir** (o arriba de todo) para no tapar precios ni botones de compra; escondido sale del orden de tabulación (el número está también en el pie). Desde 1400px, fuera del contenido, se muestra siempre. 48px en celular, 56px desde md. No se muestra en checkout ni en el seguimiento del pedido. Tiene `aria-label` con la sucursal y el aviso de que abre otra pestaña. Es el único elemento verde fuera de los estados OK: es el color que la gente reconoce como WhatsApp.

### Hero de Olavarría (con foto)
Solo la sucursal Olavarría (`slug === "olavarria"`, ver `hero-olavarria.tsx`) cambia el hero rojo por la foto de su fachada de noche; Laprida conserva el rojo. El cartel iluminado es el protagonista y el frente del local se ve debajo: fondo casi negro `#010103` (el mismo de los bordes de la foto, así no hay costura), radio 16px, borde `border`. Título "Tus bebidas, directo a casa", botón y estado; nada más. Dos composiciones (2026-12-22): **celular (< md)**: foto arriba de lado a lado, sin recortar los costados, a 1.9:1 (2.4:1 desde sm) —se ve el cartel, el alero, la vidriera y la puerta; solo se corta la vereda— con un degradado corto al negro, y debajo el título en una línea y, en otro renglón, el botón con el estado (si el aviso de "cerrado" no entra al lado del botón, baja solo). Título y botón nunca comparten renglón. ~330px. **Desde md**: texto a la izquierda sobre el negro y foto a la derecha al 62% del ancho (64% desde xl), alto fijo de 280/320/340px (md/lg/xl) y degradado en el borde izquierdo de la foto; título arriba y, debajo, botón y estado. La foto nunca se estira: siempre `object-cover` anclada arriba (el cartel no se corta jamás). Botón "Ver productos" (44px) rojo Moe (acción), estado en píldora de vidrio (`variante="sobre-foto"`) y foco blanco (`.sobre-oscuro`). Las imágenes (WebP en tres anchos, saturación −18% horneada) salen de `scripts/hero-olavarria/generar.mjs`. Excepción a "Una Sola Orden": acá el hero grande no es rojo, y el rojo queda solo en el botón.

### Estado de sucursal
Píldora de 32px con punto: verde (abierto) o amarillo (cerrado), con variante blanca sobre el hero rojo y variante de vidrio sobre la foto de Olavarría.

### Named Rules
**The Pulgar Rule.** Todo lo tocable mide 44px o más, y la acción principal vive en la mitad inferior de la pantalla en celular.
**The Efectivo Primero Rule.** El precio grande es siempre el de efectivo; el de otro medio va chico debajo.

## Do's and Don'ts

### Do:
- **Do** usar rojo Moe solo en botón primario, agregar, foco, links de acción, hero y barra del pedido.
- **Do** usar `borde-campo` en cualquier control interactivo y `ink-2` sobre los tintes.
- **Do** asignar un tinte por categoría y mostrar la marca en Bricolage sobre él mientras no haya foto.
- **Do** animar solo entradas (240 a 480ms, ease-out fuerte), respetar `prefers-reduced-motion` y mantener la salida instantánea.
- **Do** escribir en voseo rioplatense y dar estados vacíos con un próximo paso.

### Don't:
- **Don't** llevar Inter, el radio de 8px del ERP ni su regla de "rojo solo como acento" a la tienda, ni Bricolage o el hero rojo al sistema interno.
- **Don't** usar rojo como fondo de áreas grandes fuera del hero y la barra del pedido.
- **Don't** mostrar dos totales con el mismo peso ni etiquetar escasez con el stock mínimo.
- **Don't** pedir registro, cuenta ni DNI para pedir.
- **Don't** usar `color-mix()` ni `oklch()` (Chrome viejos del mostrador): hex y `rgba()` escritos a mano.

## Decisiones abiertas del dueño

- Orden de las categorías por relevancia comercial (hoy sin criterio fijado).
- Monto del envío (hoy no se muestra ninguno: "Se abona aparte", al repartidor, al momento de la entrega).
- Retornables en la tienda.
- Fotos de producto (el mosaico tintado es el sustituto; `imagen_url` ya está soportado).

## No canonizado

La barra inferior del pedido lleva una sombra (`0 8px 24px rgba(24,24,27,0.22)`) que contradice el contrato "sin sombras salvo hojas modales": es una desviación de la build, no una regla para superficies futuras.


## Rediseño de portada y navegación (2026-12-21)

Evolución, no reemplazo: la tienda mantiene blanco, tinta y rojo Moe.

- **Portada compacta** (340 a 360px en escritorio) y **franja de beneficios** aparte, debajo (`beneficios-tienda.tsx`): tres ítems en una fila baja, sin fondo.
- **Header**: logo con el slogan "Te conviene" debajo (desde `sm`), buscador de 420px máximo con borde rojo solo en foco (`.campo-busqueda`), selector de sucursal con pin y flecha.
- **Accesos por categoría** (`accesos-categorias.tsx`): Cervezas, Vinos, Fernet, Gin, Gaseosas y Promociones, con la foto real del producto más vendido de la categoría (o el primero alfabético si todavía no hay ranking).
- **Vinos** es una categoría de navegación que agrupa Vinos tintos/blancos/rosados/naranjos (`lib/tienda/navegacion.ts`). La base no cambia: las cuatro siguen siendo categorías propias con su precio y descuento. Los vinos muestran precio de lista y el 10% por contado efectivo se avisa en la categoría.
- **Más vendidos**: ranking real de la sucursal (últimos 90 días) por la función `ranking_mas_vendidos()`; sin la función, la sección no aparece.
- **Filtros** (`filtros-catalogo.tsx`): marca, precio, volumen y formato, solo con datos reales; no hay "variedad" porque el catálogo no la tiene.
- **Tarjetas**: foto siempre cuadrada, nombre a dos líneas de alto fijo, promo por cantidad sobre la foto (el precio queda alineado). Medidas y formatos se muestran de una sola forma (`lib/tienda/texto.ts`), sin tocar los datos.

## Segunda pasada: simplificar y comprar más rápido (2026-12-21)

Pedido del dueño: la portada seguía demasiado cargada. Se quitó, no se agregó.

- **Portada mínima**: título, botón "Ver productos", estado de la sucursal y foto. Sin subtítulo ni el párrafo de "podés armar tu pedido". La información de pedidos fuera de horario sigue disponible donde importa: la píldora de estado ("Cerrado · abrimos mañana a las 10:00"), un aviso compacto sobre el total en el carrito (`carrito-sheet.tsx`) y el checkout/seguimiento, que ya la explicaban.
- **Beneficios**: una fila liviana de tres ítems con ícono y texto corto, sin caja ni bajadas.
- **Precios de las tarjetas** (2026-12-22): el precio grande es siempre el de lista, el que dice el sistema. No hay línea general sobre medios de pago ni rótulo "efectivo" en las tarjetas. Si el producto tiene descuento pagando con billete lleva la etiqueta "N% OFF en efectivo" debajo del precio (ver abajo) y nada más; el carrito cobra el precio con descuento al elegir efectivo en el checkout (efectivo viene marcado; con transferencia se cobra la lista). Los vinos conservan además el aviso de la categoría.
- **Accesos por categoría** (`accesos-categorias.tsx`): chicos, con foto `object-contain` centrada y con aire. Hasta `xl`, cuadrito de 68–72px con el nombre abajo; desde `xl`, tarjeta baja con foto a la izquierda. El primero es "Todas las categorías" (el único relleno oscuro). La foto es la del más vendido que se pueda pedir **y cuya foto muestre un solo envase entero**: `lib/tienda/fotos-limpias.json` (generado por `scripts/fotos-productos/fotos-limpias.mjs`, descarta las fotos con cartel o banner al costado midiendo el aspecto del envase) llega al cliente como `SkuTienda.fotoLimpia`. Si se cargan fotos nuevas, volver a correr el script.
- **Catálogo**: en celular, las secciones de la vista "Todo" son una grilla de dos columnas con los primeros cuatro productos y un botón "Ver los N productos" (antes, un carrusel). Con más ancho, filas completas: 6 con tres columnas, 8 con cuatro y 10 con cinco. "Más vendidos" y "Promociones y combos" siguen siendo carruseles.
- **Celular con muesca**: `viewport-fit=cover`; el contenido y la barra del pedido respetan `env(safe-area-inset-*)`.
- Menos aire vertical (secciones de 32px en celular, títulos de 20px a 600) y rojo solo para acciones y promos.

## Ajustes del 2026-12-22

- **Modal de mayoría de edad**: tarjeta centrada con 20px de aire a cada lado (más la muesca en horizontal), máximo 400px y nunca más alta que la pantalla visible (`dvh`); padding interno de 24px, logo de 48px, título de 24px, botones de 48px separados 12px. El padding va en un div interno, no en el `<dialog>`: `.tienda dialog { padding: 0 }` no está en una capa y le gana a cualquier clase de Tailwind (por eso antes los botones tocaban los bordes). El botón rojo, con foco de teclado, muestra un contorno oscuro (`.foco-sobre-rojo`), no uno rojo: el rojo separado sobre un botón rojo se leía como doble borde. La lógica de la pregunta no cambió.
- **Orden de los vinos**: tintos, blancos, rosados, naranjos, siempre (`ordenTipoVino` en `lib/tienda/navegacion.ts`), en el menú, los chips y las listas de "Vinos". La base no se toca.
- **Etiqueta "N% OFF en efectivo"** (`tarjeta-producto.tsx`, campo `SkuTienda.descuentoEfectivoPct`): en todo producto con descuento pagando con billete, no solo en los vinos. Debajo del precio de lista, nunca sobre la foto. Píldora de 20px, 12px a 600, fondo `moe-soft` y texto `moe-deep` (7:1), radio 6px. Solo si el descuento pesa (2% o más, el mismo criterio que el "Ahorrás" de los combos): unos pesos de diferencia, como en las cervezas en pack (~1%), no llevan etiqueta. El porcentaje es el de la categoría cuando el precio en efectivo lo cumple (±1,5 puntos por el redondeo a pesos); si el SKU tiene un efectivo cargado a mano, muestra el suyo (`descuentoEfectivoEtiqueta` en `lib/tienda/navegacion.ts`). En una lista donde solo algunas tarjetas la llevan, las demás guardan el lugar para que los precios queden alineados.
- **Promociones y combos** (`combos-riel.tsx`; antes "Combos y promos"): arriba va el aviso "Promos válidas pagando contado efectivo. Con transferencia, los productos se cobran por separado." En celular es una grilla de dos columnas con tarjetas compactas (foto, nombre, precio, ahorro y botón de 44px a todo el ancho; sin el detalle del combo, que queda para lectores de pantalla): 4 tarjetas por pantalla en un teléfono de 844px. Desde sm vuelve el riel horizontal de tarjetas anchas; "Ver todas" abre la grilla completa.

## Envío, pago y seguimiento (2026-12-22)

- **Envío sin monto en pantalla.** En ningún lugar de la tienda (carrito, checkout, seguimiento, pie, términos) se muestra un monto ni un "a confirmar". La frase es una sola, **"El envío se abona al repartidor al momento de la entrega."**, y en los resúmenes de montos es la fila **"Envío: Se abona aparte"**. Con envío el monto de los productos se llama **"Subtotal"** (nunca "Total", porque el envío no está adentro); con retiro es **"Total"** y no aparece ninguna línea de envío. `sucursal.costoEnvio` sigue en el modelo pero la interfaz lo ignora. Los textos viven en `_components/textos-pedido.ts`.
- **Efectivo y transferencia.** Efectivo: "Aboná tu compra en efectivo al repartidor." / "…al retirar.", y el campo opcional "¿Con cuánto abonás? (Opcional)" solo con envío. Los subtítulos de las dos opciones son "Con promos" y "Precio de lista". La única condición comercial que se repite es la de la transferencia: "Todavía no transfieras. Te escribimos por WhatsApp…" y, si hay diferencia, "Rige el precio de lista, sin promos. En efectivo: $X." Ya no hay avisos de precios del lado del efectivo.
- **Mis pedidos** (`/tienda/<sucursal>/mis-pedidos`, `mis-pedidos.tsx`): sin cuenta. Arriba, **un solo campo** de una fila ("N° de pedido o teléfono" + "Buscar"; con el número o con el teléfono, cualquiera de los dos, 2026-12-26) cuyo resultado es una tarjeta de estado por pedido (barra de avance de 4 tramos). Debajo, los pedidos hechos desde el dispositivo con su estado al día, que sí abren el detalle completo. Acceso permanente: el paquete (`IconoPaquete`) en el header, solo el ícono de 44px en celular y con el texto desde `lg`, y en la hoja del carrito (ícono en el encabezado y, con el carrito vacío, un enlace de texto). Si no tiene el número, enlace a WhatsApp de la sucursal.
- **Seguridad de la búsqueda.** Como no se puede verificar que quien consulta es el dueño, la búsqueda por número o por teléfono devuelve **solo el estado** (número, sucursal, envío o retiro, fecha y paso): nunca dirección, productos, montos, nombre ni el código del pedido; el detalle completo queda para quien tiene el link o lo guardó en el dispositivo. El número es correlativo (se puede probar #1, #2…), por eso lo devuelto es tan poco. Se distingue número de teléfono por el largo (hasta 7 cifras o con "#" = pedido; 8 o más = teléfono; `interpretarDatoConsulta` en `lib/tienda/telefono.ts`). Un pedido inexistente y un teléfono sin pedidos dan el mismo mensaje; el teléfono se compara tolerando formatos y por teléfono se muestran los últimos 5 pedidos de 45 días. Cada intento pasa por un freno por IP, por número y por teléfono (`tienda_consulta_permitida()`, migración `20261222100000`; sin ella cae a un freno en memoria).
- **Recuperación.** Al confirmar, y cada vez que se abre un seguimiento, se guarda en el dispositivo `{código, número, sucursal, fecha}` (`lib/tienda/pedidos-locales.ts`, clave `moe-pedidos`, máx. 12, sin nombre, teléfono ni dirección; "Borrar de este dispositivo" lo limpia). "Compartir seguimiento" (`seguimiento-acciones.tsx`) abre el menú de compartir del celular, copia el link si no existe, y si tampoco se puede copiar muestra el link en un campo para copiarlo a mano. Nunca `window.prompt`: bloquea la pantalla.
- **Seguimiento.** Pasos reales del sistema, sin pasos inventados: envío "Pedido recibido · En preparación · En camino · Entregado"; retiro "Pedido recibido · En preparación · Listo para retirar · Retirado" (`lib/tienda/estados-pedido.ts`). Con transferencia, el estado del pago va en la fila "Medio de pago" y los paneles "Todavía no transfieras" / "Ya podés transferir" siguen arriba. Se actualiza sola cada 30 s. Las horas se formatean con `hourCycle: "h23"` (con `hour12: false` Safari puede mostrar "24:00").

## Promociones y combos, y aviso sonoro (2026-12-26)

- **"Promociones" pasó a llamarse "Promociones y combos"** y es la primera categoría de "Todas las categorías" (después de "Todo el catálogo"), el primer chip de la barra y el acceso de la portada; los tres abren la misma categoría. No hay categoría en la base: son los combos de Moe, agrupados en la pantalla (`useCombosTienda` en `combos-datos.ts`, `claveGrupoCombo` en `lib/tienda/navegacion.ts`). Orden fijo pedido por el usuario: **Felices Fiestas** (se reconoce por el nombre y va en su numeración), después **Fernet**, después **Vodka** (los dos se reconocen por la categoría de los productos del combo) y al final "Otras promos"; en cada grupo, los que más ahorran primero. El mismo orden vale para el carrusel "Promociones y combos" de la portada. Cada grupo es una subcategoría (chips y filas del menú, con su cantidad); sin elegir ninguna se ven los cuatro grupos con su título. Un grupo sin combos para pedir hoy no aparece.
- **Sonido de pedido web nuevo** (`aviso-pedidos-web.tsx`, `lib/alerta-sonora.ts`): 5 segundos de "ding-dong" repetido (ocho repeticiones, 880 y 1175 Hz), en vez de los dos pitidos cortos. Revisa cada 10 s. El audio se destraba con el primer toque o tecla de la sesión; si aún no hubo ninguno, queda el número del menú. El rol dueño no suena (decisión anterior: mira pero no atiende el mostrador).

## Horarios especiales por fecha (2026-12-26)

- **Fin de año en el selector de sucursal.** Debajo de los horarios de la semana, cada tarjeta de `/tienda` tiene un bloque "Horarios especiales" (caja gris suave, filas "Jueves 31 de diciembre" → "10 a 19 hs"). El mismo bloque, sin caja (`variante="pie"`, porque el pie ya es gris), va en el pie de cada tienda para que no contradiga los horarios de la semana. Componente: `_components/horarios-especiales.tsx`. El botón "Pedir desde…" queda siempre al pie de la tarjeta (`mt-auto`), aunque una sucursal tenga más filas.
- **Los datos viven en código, no en la base:** `HORARIOS_ESPECIALES` en `lib/tienda/horarios.ts`, por slug de sucursal (la tabla `tienda_horarios` es por día de la semana y no admite fechas). Hoy: Olavarría 31/12 10 a 19 y 1/1 18 a 21; Laprida 31/12 10 a 13 y 17 a 21 y 1/1 18 a 21. Para otra fecha (feriado, cierre) se agrega una entrada `{ fecha: "AAAA-MM-DD", tramos: [...] }`; sin tramos = cerrado todo el día. Pasada la fecha, el bloque deja de mostrarse solo (`horariosEspecialesProximos`, la página se regenera cada 60 s).
- **No es solo un cartel:** `estadoHorario(horarios, fecha, especiales)` reemplaza el horario de la semana en esa fecha, así que la etiqueta "Abierto hasta las…" / "Cerrado, abre…", el carrito, el checkout y la decisión del servidor entre "sale en el momento" y "pedido programado" (`crearPedidoWeb`) respetan los horarios especiales. Sin esto, el 31/12 a las 20 h la tienda diría abierto y aceptaría pedidos inmediatos con el local cerrado.

## Foto ampliable y WhatsApp de Olavarría (2026-12-26)

- **La foto del producto se abre en grande** (`visor-foto.tsx`, usado por `tarjeta-producto.tsx`). Un toque en la foto de una tarjeta abre un `<dialog>` modal centrado (clase `dialogo-foto` en `tienda.css`, hasta 30rem de ancho, 12px de aire en el celular): la foto cuadrada con `object-contain`, y debajo nombre, presentación y precio de lista (más "Sin stock" si corresponde). Se cierra con la X de 44px, con Escape o tocando el fondo oscuro; el foco vuelve a la foto. Con el celular acostado la foto se achica (`max-h-[62dvh]`) en vez de cortar el pie. Solo tarjetas **con foto** (los mosaicos de marca no son botón). Las etiquetas sobre la foto (promo "2x", "Sin stock", "Pack x6") llevan `pointer-events-none` para que un toque encima también abra la foto; el "+" / stepper queda por encima y sigue agregando sin abrirla.
- **El visor se monta solo mientras está abierto:** el catálogo tiene cientos de tarjetas y no hay un `<dialog>` por cada una. No agrega nada al peso visual de la tarjeta (sin ícono de lupa); en escritorio el cursor es `zoom-in`. Los combos (fotos de varios productos juntas) todavía no se amplían.
- **WhatsApp de Olavarría: 2284 23-6773** (`WHATSAPP_POR_SUCURSAL` en `lib/tienda/contacto.ts`, único lugar donde vive: pie, botón flotante, términos y arrepentimiento lo leen de ahí). Antes figuraba 2284 27-6773.
