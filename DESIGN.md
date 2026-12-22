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
- **Hero** (600, 28 a 48px según breakpoint, 1.05, -0.02em; rediseño 2026-12-21): una vez, "Bebidas para cada ocasión", sin punto final. Subtítulo, botón "Explorar tienda" y estado de la sucursal debajo.
- **Headline de página** (700, 32px a 40px md, -0.025em): títulos de checkout y seguimiento.
- **Headline de sección** (700, 22px a 28px md): nombre de categoría, título del carrito, estados vacíos.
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
Píldora de 44px (36px en subcategorías); inactivo gris papel con hover `border`; activo tinta con texto blanco (`aria-pressed`). El chip activo es tinta, no rojo.

### Cards / Containers (tarjeta de producto)
Sin caja: mosaico + texto. Mosaico `aspect-[5/4]` (3/2 en lg) con tinte de categoría, marca en Bricolage, variante en `ink-2`; con foto, `aspect-square` sobre gris papel y `object-contain`. Insignia inferior izquierda: "Pack x6" (tinta, texto blanco) o "Sin stock" (blanca, texto de error; el mosaico baja a 50%). Debajo, nombre, presentación y precio en efectivo; el precio de otro medio y la promo en insignia `moe-soft`. No se avisa "quedan pocas": el mínimo cargado es nivel de reposición, no escasez.

### Inputs / Fields
Búsqueda: píldora gris papel de 44px sin borde, ícono a la izquierda, sin la cruz nativa. Campos de formulario: radio 12px, borde `borde-campo`, texto 16px, error con `err`. Foco global: anillo de 2px rojo Moe con offset 2px (blanco sobre rojo).

### Navigation
Encabezado blanco con borde inferior; logo (marca visible desde `sm`), búsqueda, píldora de sucursal (md+), botón de bolsa circular con contador. Selector de sucursal en celular como píldora con ícono de pin junto a las categorías.

### Hoja del carrito (`<dialog>` nativo)
Celular: hoja inferior de hasta 88dvh con esquinas superiores de 16px; md+: panel lateral de 440px a toda la altura. Líneas separadas por divisores, total en efectivo a 26px, CTA rojo de 56px. Mientras está abierta la página de atrás no se desplaza.

### Barra inferior del pedido
Solo celular. Rojo Moe, 56px, radio 16px: contador en círculo blanco, "Ver pedido" y total en efectivo. Aparece al sumar el primer producto; se oculta en checkout, seguimiento y con el carrito abierto.

### Hero de Olavarría (con foto)
Solo la sucursal Olavarría (`slug === "olavarria"`, ver `hero-tienda.tsx`) cambia el hero rojo por la foto de su fachada de noche; Laprida conserva el rojo. El cartel iluminado es el protagonista: fondo casi negro `#010103` (el mismo de los bordes de la foto, así no hay costura), radio 16px, borde `border`. Tres composiciones: celular (foto 2,2:1 recortada a los costados, contenido abajo sobre el negro), tablet (foto 2,4:1, título y estado a la izquierda, botón a la derecha) y escritorio desde `lg` (texto a la izquierda, foto al 62% del ancho, 64% desde `xl`, alto fijo de 320/340px, degradado corto en el borde izquierdo de la foto). Las garantías van en una franja blanca pegada abajo, no sobre la foto. Botón "Ver productos" rojo Moe (acción), estado en píldora de vidrio (`variante="sobre-foto"`) y foco blanco (`.sobre-oscuro`). Las imágenes (WebP en tres anchos, saturación −18% horneada) salen de `scripts/hero-olavarria/generar.mjs`. Excepción a "Una Sola Orden": acá el hero grande no es rojo, y el rojo queda solo en el botón.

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
- Monto del envío (hoy "A confirmar" / a cargo del comprador).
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
