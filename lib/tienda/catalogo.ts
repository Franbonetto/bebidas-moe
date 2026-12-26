// Carga de datos de la tienda online. SOLO se llama desde el servidor
// (server components y server actions de app/(tienda)), nunca desde un
// componente cliente.
//
// Usa la service role porque la tienda es pública y no tiene sesión: las
// tablas internas no tienen ninguna política para anon, y está bien que sea
// así. A cambio, este archivo es la barrera: lee columnas explícitas, NUNCA
// carga costos (ni skus.costo_actual) y al navegador solo le llegan precio,
// presentación y si hay o no hay stock.
//
// El precio sale de los mismos motores que el POS (lib/precios.ts y
// lib/promociones.ts + lib/promos-vigentes.ts): la web no tiene lógica de
// precios propia.

import { createAdminClient } from "@/lib/supabase/admin";
import { traerTodo } from "@/lib/supabase/traer-todo";
import { calcularPrecioVenta } from "@/lib/precios";
import { armarPromociones } from "@/lib/promos-vigentes";
import { fechaOperativa } from "@/lib/fecha";
import { presentacionLabel } from "@/app/(app)/productos/_lib/presentacion";
import fotosLimpias from "./fotos-limpias.json";
import { descuentoEfectivoEtiqueta } from "./navegacion";
import { HORARIOS_ESPECIALES } from "./horarios";
import { slugSucursal } from "./slug";
import { corregirVolumen, presentacionLegible } from "./texto";
import type { CatalogoTienda, CategoriaTienda, HorarioTramo, SkuTienda, SucursalTienda } from "./tipos";

// Fotos de un solo envase entero (sin carteles al costado): las elige para los
// accesos por categoría. La lista se genera con
// scripts/fotos-productos/fotos-limpias.mjs; si una foto no está, simplemente no
// se usa en los accesos (en la tarjeta del producto se ve igual).
const FOTOS_LIMPIAS = new Set<string>(fotosLimpias);

// Postgres devuelve `time` como "18:00:00": para la pantalla alcanza "18:00".
function hhmm(t: string): string {
  return t.slice(0, 5);
}

// Categorías que muestran el precio de lista y avisan el descuento por pagar
// contado en efectivo (pedido del usuario 2026-12-21): los vinos. Solo aplica
// si la sucursal tiene un descuento de efectivo cargado para esa categoría.
const muestraListaConAviso = (nombreCategoria: string) => /^vinos\b/i.test(nombreCategoria.trim());

function volumenEnMl({ volumen, unidad_volumen: unidad }: { volumen: number; unidad_volumen: string }): number | null {
  if (unidad === "ml") return volumen;
  if (unidad === "l") return volumen * 1000;
  return null;
}

export async function cargarSucursalesTienda(): Promise<SucursalTienda[]> {
  const sb = createAdminClient();

  const [{ data: sucursales }, { data: horarios }, { data: config }] = await Promise.all([
    sb.from("sucursales").select("id, nombre, direccion, es_central").eq("activo", true),
    sb.from("tienda_horarios").select("sucursal_id, dia_semana, desde, hasta"),
    sb.from("tienda_config").select("sucursal_id, costo_envio, acepta_pedidos"),
  ]);

  const configPorSucursal = new Map((config ?? []).map((c) => [c.sucursal_id as string, c]));

  return (sucursales ?? [])
    // Una sucursal sin fila en tienda_config no tiene la tienda habilitada.
    .filter((s) => configPorSucursal.has(s.id))
    .map((s) => {
      const c = configPorSucursal.get(s.id)!;
      const tramos: HorarioTramo[] = (horarios ?? [])
        .filter((h) => h.sucursal_id === s.id)
        .map((h) => ({ dia: h.dia_semana, desde: hhmm(h.desde), hasta: hhmm(h.hasta) }));

      const slug = slugSucursal(s.nombre);
      return {
        id: s.id,
        nombre: s.nombre,
        slug,
        direccion: s.direccion ?? null,
        esCentral: s.es_central,
        aceptaPedidos: c.acepta_pedidos,
        costoEnvio: c.costo_envio == null ? null : Number(c.costo_envio),
        horarios: tramos,
        horariosEspeciales: HORARIOS_ESPECIALES[slug] ?? [],
      };
    })
    .sort((a, b) => Number(b.esCentral) - Number(a.esCentral));
}

export async function cargarSucursalPorSlug(slug: string): Promise<SucursalTienda | null> {
  const sucursales = await cargarSucursalesTienda();
  return sucursales.find((s) => s.slug === slug) ?? null;
}

type SkuFila = {
  id: string;
  nombre: string;
  tipo_presentacion: "unidad" | "pack" | "cajon" | "estuche";
  volumen: number;
  unidad_volumen: string;
  unidades_contenidas: number;
  stock_minimo: number;
  imagen_url: string | null;
  producto: {
    id: string;
    nombre: string;
    activo: boolean;
    categoria_id: string;
    marca: { nombre: string } | null;
  } | null;
};

export async function cargarCatalogoTienda(sucursal: SucursalTienda): Promise<CatalogoTienda> {
  const sb = createAdminClient();

  const [
    { data: skusRaw },
    { data: precios },
    { data: preciosSucursal },
    { data: preciosEfectivo },
    { data: recargosSucursal },
    { data: recargosSku },
    { data: descuentosEfectivo },
    { data: stockRaw },
    { data: promocionesRaw },
    { data: categoriasRaw },
  ] = await Promise.all([
    traerTodo(
      sb
        .from("skus")
        // Sin costo_actual a propósito. Los retornables quedan afuera de la
        // fase 1: venderlos con o sin envase es una decisión pendiente.
        .select(
          `id, nombre, tipo_presentacion, volumen, unidad_volumen, unidades_contenidas,
           stock_minimo, imagen_url,
           producto:productos ( id, nombre, activo, categoria_id, marca:marcas ( nombre ) )`,
        )
        .eq("activo", true)
        .eq("es_retornable", false),
    ),
    traerTodo(sb.from("precios").select("sku_id, precio_base"), "sku_id"),
    traerTodo(
      sb.from("precios_sucursal").select("sucursal_id, sku_id, precio_override").eq("sucursal_id", sucursal.id),
      ["sucursal_id", "sku_id"],
    ),
    traerTodo(
      sb.from("precios_efectivo").select("sku_id, precio_efectivo").eq("sucursal_id", sucursal.id),
      ["sucursal_id", "sku_id"],
    ),
    traerTodo(
      sb.from("recargos_sucursal").select("categoria_id, monto_fijo").eq("sucursal_id", sucursal.id),
      ["sucursal_id", "categoria_id"],
    ),
    traerTodo(sb.from("recargos_sku").select("sku_id, monto_fijo").eq("sucursal_id", sucursal.id), [
      "sucursal_id",
      "sku_id",
    ]),
    traerTodo(
      sb.from("descuentos_efectivo").select("categoria_id, porcentaje").eq("sucursal_id", sucursal.id),
      ["sucursal_id", "categoria_id"],
    ),
    traerTodo(sb.from("stock_sucursal").select("sku_id, cantidad").eq("sucursal_id", sucursal.id), [
      "sku_id",
      "sucursal_id",
    ]),
    traerTodo(
      sb
        .from("promociones")
        .select(
          `id, nombre, tipo, prioridad, vigente_desde, vigente_hasta,
           promocion_items ( sku_id, cantidad_requerida ),
           promocion_precios ( sucursal_id, precio_total )`,
        )
        .eq("activo", true)
        .or(`sucursal_id.is.null,sucursal_id.eq.${sucursal.id}`),
    ),
    traerTodo(sb.from("categorias").select("id, nombre, categoria_padre_id").eq("activo", true)),
  ]);

  const precioBasePorSku = new Map<string, number>();
  for (const p of precios ?? []) precioBasePorSku.set(p.sku_id, p.precio_base);

  const overridePorSku = new Map<string, number>();
  for (const p of preciosSucursal ?? []) overridePorSku.set(p.sku_id, p.precio_override);

  const precioEfectivoPorSku = new Map<string, number>();
  for (const p of preciosEfectivo ?? []) precioEfectivoPorSku.set(p.sku_id, p.precio_efectivo);

  const recargoCategoriaPorId = new Map<string, number>();
  for (const r of recargosSucursal ?? []) recargoCategoriaPorId.set(r.categoria_id, r.monto_fijo);

  const recargoSkuPorId = new Map<string, number>();
  for (const r of recargosSku ?? []) recargoSkuPorId.set(r.sku_id, r.monto_fijo);

  const descuentoPorCategoria = new Map<string, number>();
  for (const d of descuentosEfectivo ?? []) descuentoPorCategoria.set(d.categoria_id, d.porcentaje);

  const stockPorSku = new Map<string, number>();
  for (const s of stockRaw ?? []) stockPorSku.set(s.sku_id, s.cantidad);

  const nombreCategoriaPorId = new Map(
    ((categoriasRaw ?? []) as { id: string; nombre: string }[]).map((c) => [c.id, c.nombre]),
  );
  const pctListaPorCategoria = (categoriaId: string): number | null => {
    const nombre = nombreCategoriaPorId.get(categoriaId);
    const pct = descuentoPorCategoria.get(categoriaId);
    return nombre && muestraListaConAviso(nombre) && pct != null && pct > 0 ? pct : null;
  };

  const skus: SkuTienda[] = [];

  for (const s of (skusRaw ?? []) as unknown as SkuFila[]) {
    if (!s.producto || s.producto.activo === false) continue;
    const categoriaId = s.producto.categoria_id;

    const precio = calcularPrecioVenta(
      { id: s.id, categoriaId, unidadesContenidas: s.unidades_contenidas },
      { id: sucursal.id, esCentral: sucursal.esCentral },
      {
        costoActualPropio: null,
        overridePrecio: overridePorSku.get(s.id) ?? null,
        precioBaseManual: precioBasePorSku.get(s.id) ?? null,
        recargoSkuMonto: recargoSkuPorId.get(s.id) ?? null,
        recargoCategoriaMonto: recargoCategoriaPorId.get(categoriaId) ?? null,
        descuentoEfectivoPct: descuentoPorCategoria.get(categoriaId) ?? null,
        precioEfectivoSku: precioEfectivoPorSku.get(s.id) ?? null,
      },
    );

    // Sin precio cargado no se puede vender: no se muestra.
    if (precio.precioBase == null || precio.precioEfectivo == null) continue;

    const cantidad = stockPorSku.get(s.id) ?? 0;

    skus.push({
      id: s.id,
      nombre: s.producto.nombre,
      marca: s.producto.marca?.nombre ?? null,
      // Solo para mostrar: "1000 ml" se lee "1 L" y "2.25 ml" (cargado con la unidad
      // equivocada) se lee "2,25 L". La base no se toca.
      presentacion: presentacionLegible(
        presentacionLabel({
          tipo_presentacion: s.tipo_presentacion,
          unidades_contenidas: s.unidades_contenidas,
          ...corregirVolumen(s.volumen, s.unidad_volumen),
        }),
      ),
      imagenUrl: s.imagen_url,
      fotoLimpia: s.imagen_url != null && FOTOS_LIMPIAS.has(s.id),
      volumenMl: volumenEnMl(corregirVolumen(s.volumen, s.unidad_volumen)),
      formato: s.tipo_presentacion === "unidad" ? "unidad" : "pack",
      categoriaId,
      precioEfectivo: precio.precioEfectivo,
      precioLista: precio.precioBase,
      descuentoEfectivoPct: descuentoEfectivoEtiqueta(
        precio.precioBase,
        precio.precioEfectivo,
        descuentoPorCategoria.get(categoriaId),
      ),
      disponible: cantidad > 0,
      pocas: cantidad > 0 && s.stock_minimo > 0 && cantidad <= s.stock_minimo,
    });
  }

  skus.sort((a, b) => `${a.marca ?? ""} ${a.nombre}`.localeCompare(`${b.marca ?? ""} ${b.nombre}`, "es"));

  const { combos, promosCantidad } = armarPromociones({
    promociones: promocionesRaw ?? [],
    sucursalId: sucursal.id,
    hoy: fechaOperativa(),
    listaPorSku: new Map(skus.map((s) => [s.id, s.precioLista])),
    // La tienda pública nunca carga costos: sin costo no hay "bajo costo".
    costoReferenciaPorSku: new Map(),
  });

  // Solo las categorías que tienen algo para mostrar, más sus padres.
  const usadas = new Set(skus.map((s) => s.categoriaId));
  const todas = (categoriasRaw ?? []) as { id: string; nombre: string; categoria_padre_id: string | null }[];
  const porId = new Map(todas.map((c) => [c.id, c]));
  const conPadres = new Set<string>();
  for (const id of usadas) {
    let actual = porId.get(id);
    while (actual && !conPadres.has(actual.id)) {
      conPadres.add(actual.id);
      actual = actual.categoria_padre_id ? porId.get(actual.categoria_padre_id) : undefined;
    }
  }
  const categorias: CategoriaTienda[] = todas
    .filter((c) => conPadres.has(c.id))
    .map((c) => ({
      id: c.id,
      nombre: c.nombre,
      padreId: c.categoria_padre_id,
      descuentoEfectivoPct: pctListaPorCategoria(c.id),
    }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));

  // Más vendidos: ranking real de la sucursal. Si la función no existe todavía (o
  // falla), la sección simplemente no aparece: nunca rompe la tienda.
  const visibles = new Set(skus.map((s) => s.id));
  const { data: ranking } = await sb.rpc("ranking_mas_vendidos", { p_sucursal: sucursal.id, p_dias: 90, p_limite: 80 });
  const rankingVentas = ((ranking ?? []) as { sku_id: string }[]).map((r) => r.sku_id).filter((id) => visibles.has(id));

  return { skus, rankingVentas, categorias, combos, promosCantidad };
}
