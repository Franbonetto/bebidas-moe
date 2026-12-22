"use client";

import { useMemo, useRef, useState } from "react";
import { formatoMoneda } from "@/app/(app)/vender/_lib/formato";
import { normalizarNombre } from "@/lib/tienda/texto";
import { IconoTilde } from "./iconos";
import { useTienda } from "./tienda-provider";

// Cuántos combos se ven en el riel antes de "Ver todas": con decenas cargados,
// un riel interminable es un muro. Los demás se abren en una grilla.
const VISIBLES_EN_RIEL = 6;

// Combos y promociones armados por Moe. En celular, una grilla de dos columnas
// con tarjetas compactas (4 o más a la vista por pantalla; un riel de tarjetas
// anchas mostraba una sola y obligaba a deslizar sin fin). Desde sm, un riel
// horizontal: hay muchos y, apilados, empujaban el catálogo diez pantallas más
// abajo. Cada combo suma
// sus productos al pedido; el motor de precios reconoce el combo solo (igual
// que el POS) y aplica el total cargado.
export function CombosRiel() {
  const { catalogo, skuPorId, cambiar } = useTienda();

  // Solo los combos con todos sus productos disponibles en esta sucursal.
  const combos = useMemo(
    () =>
      catalogo.combos
        .filter((c) => c.items.length > 0 && c.items.every((i) => skuPorId.get(i.skuId)?.disponible))
        .map((c) => {
          const total = c.items.reduce((acc, i) => acc + i.precioPromocional, 0);
          // El combo vale pagando en efectivo, así que el ahorro real se mide contra lo que
          // saldrían los mismos productos sueltos EN EFECTIVO (no contra el precio de lista).
          const lista = c.items.reduce(
            (acc, i) => acc + (skuPorId.get(i.skuId)?.precioEfectivo ?? 0) * i.cantidadRequerida,
            0,
          );
          const ahorro = Math.max(0, lista - total);
          // Una foto por unidad que trae el combo (2 × Tonel = dos Tonel), hasta 4.
          const fotos = c.items
            .flatMap((i) => {
              const s = skuPorId.get(i.skuId);
              if (!s?.imagenUrl) return [];
              return Array.from({ length: i.cantidadRequerida }, () => ({ src: s.imagenUrl!, ml: s.volumenMl }));
            })
            .slice(0, MAX_FOTOS);
          // Un ahorro de unos pesos no es un argumento: solo se muestra si pesa (2% o más).
          return { ...c, total, fotos, ahorro: lista > 0 && ahorro / lista >= 0.02 ? ahorro : 0 };
        })
        // Los que más ahorran primero (los que no ahorran nada, al final, en su orden original):
        // el riel muestra una selección y "Ver todas" abre el resto.
        .map((c, i) => ({ c, i }))
        .sort((a, b) => b.c.ahorro - a.c.ahorro || a.i - b.i)
        .map(({ c }) => c),
    [catalogo.combos, skuPorId],
  );

  const [verTodas, setVerTodas] = useState(false);

  if (combos.length === 0) return null;

  const hayMas = combos.length > VISIBLES_EN_RIEL;
  const lista = verTodas ? combos : combos.slice(0, VISIBLES_EN_RIEL);

  return (
    <section id="promos" aria-labelledby="titulo-combos" className="scroll-mt-16 pt-4 md:scroll-mt-20 md:pt-8">
      <div className="flex items-center justify-between gap-3">
        <h2 id="titulo-combos" className="min-w-0 font-display text-[22px] font-bold leading-tight tracking-tight md:text-[28px]">
          Combos y promos
        </h2>
        {hayMas && (
          <button
            type="button"
            onClick={() => setVerTodas((v) => !v)}
            aria-expanded={verTodas}
            className="press inline-flex h-11 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2 text-[14px] font-semibold text-moe hover:bg-moe-soft"
          >
            {verTodas ? "Ver menos" : `Ver todas (${combos.length})`}
          </button>
        )}
      </div>

      {/* Las promos valen solo pagando contado efectivo (pedido del usuario, 2026-12-22). */}
      <p className="mt-2 inline-block rounded-md bg-moe-soft px-2.5 py-1.5 text-[13px] font-semibold leading-snug text-moe-deep">
        Promos válidas pagando contado efectivo. Con transferencia, los productos se cobran por separado.
      </p>

      <ul
        tabIndex={verTodas ? undefined : 0}
        aria-label={verTodas ? "Combos y promos" : "Combos y promos, lista que se desplaza horizontalmente"}
        className={
          verTodas
            ? "mt-3 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-3 xl:grid-cols-4"
            : "riel riel-visible mt-3 grid grid-cols-2 gap-2.5 sm:-mx-4 sm:flex sm:gap-3 sm:overflow-x-auto sm:px-4 sm:pb-3 md:mx-0 md:px-0"
        }
      >
        {lista.map((c) => (
          <ComboTarjeta
            key={c.id}
            nombre={normalizarNombre(c.nombre)}
            total={c.total}
            fotos={c.fotos}
            ahorro={c.ahorro}
            contenido={c.items
              .map((i) => {
                const s = skuPorId.get(i.skuId);
                const nombreSku = s ? `${normalizarNombre(s.nombre)} ${s.presentacion}` : "Producto";
                return i.cantidadRequerida > 1 ? `${i.cantidadRequerida} × ${nombreSku}` : nombreSku;
              })
              .join(" + ")}
            ancho={verTodas ? "" : "sm:w-[244px] sm:shrink-0 md:w-[280px]"}
            onAgregar={() => c.items.forEach((i) => cambiar(i.skuId, i.cantidadRequerida))}
          />
        ))}
      </ul>
    </section>
  );
}

type FotoCombo = { src: string; ml: number | null };

const MAX_FOTOS = 4;

// Ancho de cada foto (en % del recuadro) y cuánto se pisa con la anterior, según
// cuántas hay. Las fotos son cuadradas con aire alrededor, así que pisarlas no
// tapa ningún producto.
const DISPOSICION = [
  { ancho: 76, solape: 0 },
  { ancho: 76, solape: 0 },
  { ancho: 72, solape: 24 },
  { ancho: 54, solape: 10 },
  { ancho: 40, solape: 8 },
] as const;

// Una lata de 225 ml al lado de una gaseosa de 2,25 L tiene que verse más chica:
// la altura real no crece con el volumen, por eso la raíz (3 L = tamaño completo).
function factorTamano(ml: number | null): number {
  if (ml == null) return 0.8;
  return 0.42 + 0.58 * Math.min(1, (ml / 3000) ** 0.35);
}

// Las fotos de cada producto, juntas sobre el gris de la tarjeta. Se arma sola
// con las fotos de los productos del combo: no hay imagen aparte que mantener.
function ComboFotos({ fotos }: { fotos: FotoCombo[] }) {
  const { ancho, solape } = DISPOSICION[fotos.length];
  return (
    <div aria-hidden className="-mt-1 mb-2 flex aspect-[4/3] items-end justify-center overflow-hidden">
      {fotos.map((f, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={`${f.src}-${i}`}
          src={f.src}
          alt=""
          loading="lazy"
          decoding="async"
          className="aspect-square shrink-0 object-contain mix-blend-multiply"
          style={{ width: `${ancho * factorTamano(f.ml)}%`, marginLeft: i === 0 ? 0 : `-${solape}%` }}
        />
      ))}
    </div>
  );
}

function ComboTarjeta({
  nombre,
  total,
  fotos,
  ahorro,
  contenido,
  ancho,
  onAgregar,
}: {
  nombre: string;
  total: number;
  fotos: FotoCombo[];
  ahorro: number;
  contenido: string;
  ancho: string;
  onAgregar: () => void;
}) {
  const [agregado, setAgregado] = useState(false);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);

  function agregar() {
    onAgregar();
    setAgregado(true);
    if (temporizador.current) clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setAgregado(false), 1600);
  }

  return (
    <li className={`flex min-w-0 flex-col rounded-2xl border border-border bg-bg-2 p-3 sm:p-4 ${ancho}`}>
      {/* Mismo alto de foto en todas las tarjetas: sin foto igual se reserva el lugar. */}
      {fotos.length > 0 ? <ComboFotos fotos={fotos} /> : <div aria-hidden className="-mt-1 mb-2 aspect-[4/3]" />}
      <h3 className="line-clamp-2 font-display text-[15px] font-bold leading-tight tracking-tight text-balance sm:text-[18px]">
        {nombre}
      </h3>
      {/* El detalle del combo en una sola línea corrida: el que quiere ver qué trae lo lee, el resto no tropieza con una lista.
          En celular se oculta (queda para lectores de pantalla) para que entren más tarjetas por pantalla: las fotos y el nombre dicen qué trae. */}
      <p className="mt-1.5 line-clamp-2 text-[13px] leading-snug text-text-2 max-sm:sr-only">{contenido}</p>

      {/* Celular: precio arriba y el botón entero abajo (44px de alto). Desde sm: precio y botón en una fila. */}
      <div className="mt-auto flex flex-col gap-2 pt-2.5 sm:flex-row sm:items-end sm:justify-between sm:gap-3 sm:pt-4">
        <div>
          <p className="text-[19px] font-semibold leading-none tabular-nums sm:text-[22px]">{formatoMoneda.format(total)}</p>
          {ahorro > 0 && (
            <p className="mt-1 text-[12px] font-medium text-ok sm:mt-1.5 sm:text-[12.5px]">
              Ahorrás {formatoMoneda.format(ahorro)}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={agregar}
          className={`press inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl px-4 text-[14px] font-semibold sm:w-auto sm:min-w-[104px] ${
            agregado ? "bg-text text-white" : "bg-moe text-white hover:bg-moe-deep"
          }`}
          aria-label={agregado ? `${nombre} agregado al pedido` : `Agregar combo ${nombre}`}
        >
          {agregado ? (
            <>
              <IconoTilde className="h-[18px] w-[18px]" />
              Listo
            </>
          ) : (
            "Agregar"
          )}
        </button>
      </div>
    </li>
  );
}
