"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { coincideFragmentos } from "@/lib/promociones";
import {
  armarCategoriasNavegacion,
  esCategoriaPrioritaria,
  ID_GRUPO_PROMOS,
  ID_GRUPO_VINOS,
  ordenTipoVino,
} from "@/lib/tienda/navegacion";
import { hashTexto, normalizarNombre } from "@/lib/tienda/texto";
import type { SkuTienda } from "@/lib/tienda/tipos";
import { AccesosCategorias } from "./accesos-categorias";
import { useCombosTienda } from "./combos-datos";
import { CombosRiel } from "./combos-riel";
import { aplicarFiltros, contarFiltros, FiltrosHoja, SIN_FILTROS, type Filtros } from "./filtros-catalogo";
import { HeroTienda } from "./hero-tienda";
import { IconoFiltros, IconoFlechaDer, IconoFlechaIzq } from "./iconos";
import { MenuCategorias } from "./menu-categorias";
import { PromosCategoria } from "./promos-categoria";
import { TarjetaProducto, tinteDe } from "./tarjeta-producto";
import { useTienda } from "./tienda-provider";

const POR_PAGINA = 48;
// Cuántos productos se muestran por categoría en la vista "Todo".
// Se arman 10 por sección y se ven filas completas en cada ancho: 4 en celular
// (2 columnas), 6 con 3 columnas, 8 con 4 y los 10 con 5.
const POR_SECCION = 10;
// Cuántos "Más vendidos" se muestran: con menos de MIN_MAS_VENDIDOS no es un ranking, es una lista corta, y no se muestra.
const POR_RIEL_MAS_VENDIDOS = 10;
const MIN_MAS_VENDIDOS = 4;

// Lista de resultados (categoría elegida o búsqueda): grilla común.
const GRILLA =
  "grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-4 lg:gap-y-8 xl:grid-cols-5";

// Carrusel de "Más vendidos": se recorre con el pulgar en celular, grilla desde sm.
const RIEL_SECCION =
  "riel riel-visible -mx-3 flex gap-3 overflow-x-auto px-3 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-x-3 sm:gap-y-6 sm:overflow-visible sm:p-0 lg:grid-cols-4 lg:gap-x-4 lg:gap-y-8 xl:grid-cols-5";

// Secciones de la vista "Todo": grilla de dos columnas en celular (con los primeros
// cuatro, y "Ver todo" para el resto), de tres a cinco desde sm.
const GRILLA_SECCION =
  "grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-y-6 lg:grid-cols-4 lg:gap-x-4 lg:gap-y-8 xl:grid-cols-5";
const VISIBLES_EN_CELULAR = 4;

function visibilidadEnGrilla(i: number): string {
  if (i >= 8) return "hidden xl:flex";
  if (i >= 6) return "hidden lg:flex";
  if (i >= VISIBLES_EN_CELULAR) return "hidden sm:flex";
  return "";
}

export function CatalogoTienda() {
  const { catalogo, skuPorId, busqueda, setBusqueda, cantidadDe, cambiar } = useTienda();

  const [categoria, setCategoria] = useState<string | null>(null);
  const [subcategoria, setSubcategoria] = useState<string | null>(null);
  const [limite, setLimite] = useState(POR_PAGINA);

  const [filtros, setFiltros] = useState<Filtros>(SIN_FILTROS);
  const [filtrosAbiertos, setFiltrosAbiertos] = useState(false);

  const texto = busqueda.trim();
  const buscando = texto !== "";

  // Las categorías tal como se navegan: "Promociones y combos" primero (si hay combos para
  // pedir) y los cuatro tipos de vino bajo un "Vinos".
  const { grupos: gruposDeCombos } = useCombosTienda();
  const categorias = useMemo(
    () => armarCategoriasNavegacion(catalogo.categorias, gruposDeCombos.map((g) => g.clave)),
    [catalogo.categorias, gruposDeCombos],
  );
  // "Promociones y combos" muestra combos, no productos: con una búsqueda en curso se busca en todo el catálogo.
  const esPromos = categoria === ID_GRUPO_PROMOS && !buscando;

  // Cada categoría resuelve a su raíz: de ahí salen las secciones y el tinte.
  const porId = useMemo(() => new Map(categorias.map((c) => [c.id, c])), [categorias]);
  const raizDe = useMemo(() => {
    const memo = new Map<string, string>();
    for (const c of categorias) {
      let actual = c;
      while (actual.padreId && porId.has(actual.padreId)) actual = porId.get(actual.padreId)!;
      memo.set(c.id, actual.id);
    }
    return memo;
  }, [categorias, porId]);

  // Aviso de la categoría (o subcategoría) elegida, si muestra precio de lista.
  const avisoCategoria = subcategoria
    ? porId.get(subcategoria)?.descuentoEfectivoPct
    : categoria
      ? porId.get(categoria)?.descuentoEfectivoPct
      : null;

  const raices = useMemo(() => categorias.filter((c) => c.padreId == null), [categorias]);
  const hijas = useMemo(
    () => (categoria ? categorias.filter((c) => c.padreId === categoria) : []),
    [categorias, categoria],
  );

  // Dentro de "Vinos", primero los tintos, después blancos, rosados y naranjos (el mismo
  // orden de los chips). Fuera de los vinos no cambia nada.
  const tipoDeVino = useCallback(
    (s: SkuTienda) => {
      const c = porId.get(s.categoriaId);
      return c?.padreId === ID_GRUPO_VINOS ? ordenTipoVino(c.nombre) : 0;
    },
    [porId],
  );
  const conStockYTipo = useCallback(
    (a: SkuTienda, b: SkuTienda) => conStockPrimero(a, b) || tipoDeVino(a) - tipoDeVino(b),
    [tipoDeVino],
  );

  // En una lista donde algunas tarjetas llevan la etiqueta "N% OFF en efectivo" y otras no, las demás guardan el lugar.
  const hayInsignia = (lista: SkuTienda[]) => lista.some((s) => s.descuentoEfectivoPct != null);

  const tintePorRaiz = useMemo(
    () => new Map(raices.map((r) => [r.id, tinteDe(hashTexto(r.nombre))])),
    [raices],
  );
  const tinteDeSku = (s: SkuTienda) => tintePorRaiz.get(raizDe.get(s.categoriaId) ?? "") ?? tinteDe(0);

  const promoCantidadPorSku = useMemo(
    () => new Map(catalogo.promosCantidad.map((p) => [p.skuId, p])),
    [catalogo.promosCantidad],
  );

  // Productos de la categoría o búsqueda actual, sin filtrar: de ahí salen las opciones de los filtros.
  const sinFiltrar = useMemo(() => {
    const ids = new Set<string>();
    if (categoria === ID_GRUPO_PROMOS) {
      // Sin restricción: los combos no son productos de una categoría.
    } else if (subcategoria) ids.add(subcategoria);
    else if (categoria) {
      ids.add(categoria);
      for (const c of categorias) if (c.padreId === categoria) ids.add(c.id);
    }
    return catalogo.skus
      .filter(
        (s) =>
          (ids.size === 0 || ids.has(s.categoriaId)) &&
          coincideFragmentos(`${s.marca ?? ""} ${s.nombre} ${s.presentacion}`, texto),
      )
      .sort(conStockYTipo);
  }, [catalogo.skus, categorias, categoria, subcategoria, texto, conStockYTipo]);

  const filtrados = useMemo(() => aplicarFiltros(sinFiltrar, filtros), [sinFiltrar, filtros]);
  const cantidadFiltros = contarFiltros(filtros);
  const reservaListado = hayInsignia(filtrados.slice(0, limite));
  const mostrarFiltros = !esPromos && (categoria != null || buscando) && sinFiltrar.length > 1;

  // "Más vendidos": ventas reales de la sucursal (ranking de los últimos 90 días), solo lo que se puede pedir.
  const masVendidos = useMemo(
    () =>
      catalogo.rankingVentas
        .map((id) => skuPorId.get(id))
        .filter((s): s is SkuTienda => !!s && s.disponible)
        .slice(0, POR_RIEL_MAS_VENDIDOS),
    [catalogo.rankingVentas, skuPorId],
  );

  const reservaMasVendidos = hayInsignia(masVendidos);

  // Vista "Todo": una sección por categoría raíz, con los primeros productos.
  const secciones = useMemo(() => {
    if (buscando || categoria) return [];
    const grupos = new Map<string, SkuTienda[]>();
    for (const s of catalogo.skus) {
      const raiz = raizDe.get(s.categoriaId);
      if (!raiz) continue;
      grupos.set(raiz, [...(grupos.get(raiz) ?? []), s]);
    }
    return raices
      .filter((r) => grupos.has(r.id))
      .map((r) => ({ categoria: r, skus: grupos.get(r.id)!.sort(conStockYTipo) }))
      // Una categoría sin nada para pedir no abre la lista: va al final.
      .sort((a, b) => Number(b.skus.some((s) => s.disponible)) - Number(a.skus.some((s) => s.disponible)));
  }, [buscando, categoria, catalogo.skus, raices, raizDe, conStockYTipo]);

  // Un solo lugar donde se elige la categoría: los accesos, el listado completo y
  // los chips de la barra fija leen y escriben este mismo estado, así que nunca
  // se desincronizan.
  function elegirRuta(cat: string | null, sub: string | null) {
    setCategoria(cat);
    setSubcategoria(sub);
    setFiltros(SIN_FILTROS);
    setLimite(POR_PAGINA);
    // Al cambiar de categoría la lista vuelve a arrancar desde arriba del catálogo.
    document.getElementById("catalogo")?.scrollIntoView({ block: "start" });
  }

  const elegirCategoria = (id: string | null) => elegirRuta(id, null);

  function elegirSubcategoria(id: string | null) {
    setSubcategoria(id);
    setFiltros(SIN_FILTROS);
    setLimite(POR_PAGINA);
  }

  function tarjeta(s: SkuTienda, className = "", reservarInsignia = false) {
    return (
      <TarjetaProducto
        key={s.id}
        className={className}
        sku={s}
        tinte={tinteDeSku(s)}
        cantidad={cantidadDe(s.id)}
        promo={promoCantidadPorSku.get(s.id)}
        reservarInsignia={reservarInsignia}
        onCambiar={(d) => cambiar(s.id, d)}
      />
    );
  }

  return (
    <div>
      {!buscando && <HeroTienda />}

      <div className="mx-auto max-w-[1240px] px-3 sm:px-4">
        {!buscando && (
          <AccesosCategorias
            categorias={categorias}
            categoria={categoria}
            subcategoria={subcategoria}
            onElegir={elegirRuta}
          />
        )}

        {!buscando && !categoria && <CombosRiel />}

        {!buscando && !categoria && masVendidos.length >= MIN_MAS_VENDIDOS && (
          <section aria-labelledby="titulo-mas-vendidos" className="pt-4 md:pt-7">
            <h2
              id="titulo-mas-vendidos"
              className="font-display text-[20px] font-semibold leading-tight tracking-tight md:text-[26px]"
            >
              Más vendidos
            </h2>
            <ul className={`${RIEL_SECCION} mt-3`}>
              {masVendidos.map((s, i) =>
                tarjeta(
                  s,
                  `w-[160px] shrink-0 sm:w-auto sm:shrink ${i >= 8 ? "sm:hidden xl:flex" : i >= 6 ? "sm:max-lg:hidden" : ""}`,
                  reservaMasVendidos,
                ),
              )}
            </ul>
          </section>
        )}

        <section id="catalogo" aria-label="Catálogo" className="scroll-mt-9 pt-4 md:pt-7">
          {/* Categorías: fijas bajo el encabezado, para cambiar de rubro sin volver arriba.
              Botón con el listado completo y, al lado, solo lo que más se pide (más la
              categoría elegida): una barra corta en vez de una fila interminable. */}
          <div className="sticky top-14 z-20 -mx-3 border-b border-border bg-bg px-3 py-2 sm:-mx-4 sm:px-4 md:top-16">
            <div className="flex items-center gap-2">
              <MenuCategorias
                variante="barra"
                className="shrink-0"
                categorias={categorias}
                categoria={categoria}
                subcategoria={subcategoria}
                onElegir={elegirRuta}
              />
              <nav aria-label="Categorías" className="min-w-0 flex-1">
                <RielCategorias ariaLabel="Categorías">
                  <li>
                    <Chip activo={categoria == null} onClick={() => elegirCategoria(null)}>
                      Todo
                    </Chip>
                  </li>
                  {raices
                    .filter((c) => c.id === ID_GRUPO_PROMOS || esCategoriaPrioritaria(c.nombre) || c.id === categoria)
                    .map((c) => (
                      <li key={c.id}>
                        <Chip activo={categoria === c.id} onClick={() => elegirCategoria(c.id)}>
                          {normalizarNombre(c.nombre)}
                        </Chip>
                      </li>
                    ))}
                </RielCategorias>
              </nav>
            </div>
            {hijas.length > 0 && (
              <nav aria-label="Subcategorías" className="mt-2">
                <RielCategorias ariaLabel="Subcategorías">
                  <li>
                    <Chip chico activo={subcategoria == null} onClick={() => elegirSubcategoria(null)}>
                      Todas
                    </Chip>
                  </li>
                  {hijas.map((c) => (
                    <li key={c.id}>
                      <Chip chico activo={subcategoria === c.id} onClick={() => elegirSubcategoria(c.id)}>
                        {normalizarNombre(c.nombre)}
                      </Chip>
                    </li>
                  ))}
                </RielCategorias>
              </nav>
            )}
          </div>

          {avisoCategoria != null && !buscando && <AvisoEfectivo pct={avisoCategoria} className="mt-4" />}

          {mostrarFiltros && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pt-4">
              <button
                type="button"
                onClick={() => setFiltrosAbiertos(true)}
                className="press inline-flex h-11 items-center gap-2 rounded-full border border-border-strong px-4 text-[14.5px] font-medium text-text hover:bg-bg-2"
              >
                <IconoFiltros className="h-5 w-5" />
                Filtros
                {cantidadFiltros > 0 && (
                  <span className="grid h-5 min-w-5 place-items-center rounded-full bg-moe px-1 text-[11.5px] font-bold leading-none text-white">
                    {cantidadFiltros}
                  </span>
                )}
              </button>
              <p className="text-[13.5px] text-text-2" aria-live="polite">
                {filtrados.length} {filtrados.length === 1 ? "producto" : "productos"}
              </p>
              {cantidadFiltros > 0 && (
                <button
                  type="button"
                  onClick={() => setFiltros(SIN_FILTROS)}
                  className="press h-11 rounded-lg px-2 text-[14px] font-semibold text-moe hover:bg-moe-soft"
                >
                  Quitar filtros
                </button>
              )}
            </div>
          )}

          {buscando && (
            <h2 className="pt-5 font-display text-[22px] font-bold tracking-tight" aria-live="polite">
              {filtrados.length === 0
                ? "Sin resultados"
                : `${filtrados.length} ${filtrados.length === 1 ? "resultado" : "resultados"} para «${texto}»`}
            </h2>
          )}

          {esPromos ? (
            <PromosCategoria subcategoria={subcategoria} />
          ) : filtrados.length === 0 ? (
            <div className="mx-auto max-w-[420px] py-14 text-center">
              <p className="font-display text-[22px] font-bold tracking-tight">No encontramos eso</p>
              <p className="mt-2 text-[15px] text-text-2">
                Probá con otra palabra, con la marca, o mirá todo el catálogo.
              </p>
              <button
                type="button"
                onClick={() => {
                  setBusqueda("");
                  elegirCategoria(null);
                }}
                className="press mt-5 inline-flex h-12 items-center rounded-xl bg-moe px-6 text-[15px] font-semibold text-white hover:bg-moe-deep"
              >
                Ver todo el catálogo
              </button>
            </div>
          ) : secciones.length > 0 ? (
            <div className="space-y-6 pt-4 md:space-y-11 md:pt-6">
              {secciones.map(({ categoria: c, skus }) => (
                <section key={c.id} aria-labelledby={`cat-${c.id}`}>
                  <div className="mb-3 flex items-center justify-between gap-3 md:mb-4">
                    <h2
                      id={`cat-${c.id}`}
                      className="min-w-0 font-display text-[20px] font-semibold leading-tight tracking-tight md:text-[26px]"
                    >
                      {normalizarNombre(c.nombre)}
                    </h2>
                    {skus.length > POR_SECCION && (
                      <button
                        type="button"
                        onClick={() => elegirCategoria(c.id)}
                        className="press hidden h-11 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2 text-[14px] font-semibold text-moe hover:bg-moe-soft sm:inline-flex"
                        aria-label={`Ver los ${skus.length} productos de ${normalizarNombre(c.nombre)}`}
                      >
                        Ver todo ({skus.length})
                        <IconoFlechaDer className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  {c.descuentoEfectivoPct != null && (
                    <AvisoEfectivo pct={c.descuentoEfectivoPct} className="-mt-1 mb-3 md:mb-4" />
                  )}
                  <ul className={GRILLA_SECCION}>
                    {skus.slice(0, POR_SECCION).map((s, i) =>
                      tarjeta(s, visibilidadEnGrilla(i), hayInsignia(skus.slice(0, POR_SECCION))),
                    )}
                  </ul>
                  {skus.length > VISIBLES_EN_CELULAR && (
                    <button
                      type="button"
                      onClick={() => elegirCategoria(c.id)}
                      className="press mt-4 flex h-12 w-full items-center justify-center gap-1.5 rounded-xl border border-border-strong text-[15px] font-semibold text-text hover:bg-bg-2 sm:hidden"
                    >
                      Ver los {skus.length} productos
                      <IconoFlechaDer className="h-4 w-4" />
                    </button>
                  )}
                </section>
              ))}
            </div>
          ) : (
            <>
              <ul className={`${GRILLA} pt-6`}>
                {filtrados.slice(0, limite).map((s) => tarjeta(s, "", reservaListado))}
              </ul>
              {limite < filtrados.length && (
                <div className="pt-8 text-center">
                  <button
                    type="button"
                    onClick={() => setLimite((l) => l + POR_PAGINA)}
                    className="press h-12 rounded-xl border border-border-strong px-6 text-[15px] font-medium text-text hover:bg-bg-2"
                  >
                    Ver más productos ({filtrados.length - limite})
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      <FiltrosHoja
        abierto={filtrosAbiertos}
        onCerrar={() => setFiltrosAbiertos(false)}
        opciones={sinFiltrar}
        filtros={filtros}
        onCambiar={(f) => {
          setFiltros(f);
          setLimite(POR_PAGINA);
        }}
        cantidadResultados={filtrados.length}
      />
    </div>
  );
}

// Categorías a precio de lista (vinos): el descuento por pagar contado en efectivo se avisa acá.
function AvisoEfectivo({ pct, className = "" }: { pct: number; className?: string }) {
  return (
    <p className={`inline-block rounded-md bg-moe-soft px-2.5 py-1 text-[13.5px] font-semibold text-moe ${className}`}>
      {Number(pct)}% de descuento pagando contado efectivo
    </p>
  );
}

// Dentro de una lista, lo que hay para pedir va primero y lo agotado al final.
function conStockPrimero(a: SkuTienda, b: SkuTienda) {
  return Number(b.disponible) - Number(a.disponible);
}

// Riel de categorías con flechas para la computadora: en el celular el riel ya
// se recorre con el dedo, pero con mouse no había forma de ver lo que quedaba
// tapado más allá del borde de la pantalla.
function RielCategorias({
  children,
  ariaLabel,
  className = "",
}: {
  children: React.ReactNode;
  ariaLabel: string;
  className?: string;
}) {
  const ref = useRef<HTMLUListElement>(null);
  const [puedeIzq, setPuedeIzq] = useState(false);
  const [puedeDer, setPuedeDer] = useState(false);

  const actualizar = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setPuedeIzq(el.scrollLeft > 4);
    setPuedeDer(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  }, []);

  useEffect(() => {
    actualizar();
    const el = ref.current;
    if (!el) return;
    el.addEventListener("scroll", actualizar, { passive: true });
    const obs = new ResizeObserver(actualizar);
    obs.observe(el);
    return () => {
      el.removeEventListener("scroll", actualizar);
      obs.disconnect();
    };
    // Se vuelve a medir si cambia el contenido (ej. aparecen las subcategorías).
  }, [actualizar, children]);

  function desplazar(sentido: 1 | -1) {
    ref.current?.scrollBy({ left: sentido * ref.current.clientWidth * 0.75, behavior: "smooth" });
  }

  return (
    <div className={`relative min-w-0 ${className}`}>
      <ul ref={ref} aria-label={ariaLabel} className="riel riel-visible flex gap-2 overflow-x-auto">
        {children}
      </ul>
      {puedeIzq && (
        <button
          type="button"
          aria-label="Ver categorías anteriores"
          onClick={() => desplazar(-1)}
          className="riel-flecha absolute inset-y-0 left-0 w-9 items-center justify-center bg-gradient-to-r from-bg via-bg/95 to-transparent text-text-2 hover:text-text"
        >
          <IconoFlechaIzq className="h-5 w-5" />
        </button>
      )}
      {puedeDer && (
        <button
          type="button"
          aria-label="Ver más categorías"
          onClick={() => desplazar(1)}
          className="riel-flecha absolute inset-y-0 right-0 w-9 items-center justify-center bg-gradient-to-l from-bg via-bg/95 to-transparent text-text-2 hover:text-text"
        >
          <IconoFlechaDer className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}

function Chip({
  activo,
  onClick,
  children,
  chico = false,
}: {
  activo: boolean;
  onClick: () => void;
  children: React.ReactNode;
  chico?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activo}
      className={`press inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-4 font-medium ${
        chico ? "h-9 text-[13.5px]" : "h-11 text-[14.5px]"
      } ${activo ? "bg-text text-white" : "bg-bg-2 text-text hover:bg-border"}`}
    >
      {children}
    </button>
  );
}
