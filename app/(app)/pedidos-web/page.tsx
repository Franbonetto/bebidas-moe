import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { traerTodo } from "@/lib/supabase/traer-todo";
import { esDueno, operaSucursal } from "@/lib/permisos";
import { presentacionLabel } from "@/app/(app)/productos/_lib/presentacion";
import { AutoRefresh } from "../_components/auto-refresh";
import { PedidosWebLista } from "./_components/pedidos-web-lista";
import type { EstadoPedidoWeb, PedidoWebFila } from "./_lib/tipos";

const ACTIVOS: EstadoPedidoWeb[] = ["nuevo", "aceptado", "en_camino", "listo_para_retirar"];
const TERMINADOS: EstadoPedidoWeb[] = ["entregado", "cancelado"];

type FilaDb = {
  id: string;
  numero: number;
  estado: EstadoPedidoWeb;
  modalidad: "envio" | "retiro";
  creado_en: string;
  programado_para: string | null;
  nombre: string;
  telefono: string;
  direccion: string | null;
  notas: string | null;
  subtotal: number;
  costo_envio: number | null;
  cancelado_motivo: string | null;
  sucursal_id: string;
  pedidos_web_items: {
    cantidad: number;
    promocion_nombre: string | null;
    sku: {
      nombre: string;
      tipo_presentacion: "unidad" | "pack" | "cajon" | "estuche";
      volumen: number;
      unidad_volumen: string;
      unidades_contenidas: number;
      producto: { nombre: string } | null;
    } | null;
  }[];
};

export default async function PedidosWebPage({
  searchParams,
}: {
  searchParams: Promise<{ sucursal?: string; ver?: string }>;
}) {
  const { sucursal: sucursalParam, ver } = await searchParams;
  const supabase = await createClient();

  const [{ data: sucursales }, dueno] = await Promise.all([
    traerTodo(
      supabase
        .from("sucursales")
        .select("id, nombre")
        .eq("activo", true)
        .order("es_central", { ascending: false }),
    ),
    esDueno(supabase),
  ]);

  const todas = sucursales ?? [];
  // El dueño ve las dos sucursales; cada encargado, la que opera.
  const operables = dueno ? todas : await filtrarOperables(supabase, todas);

  if (operables.length === 0) {
    return (
      <div className="rounded-card border border-border bg-bg p-6 text-[13px] text-text-2">
        No tenés ninguna sucursal asignada para ver los pedidos web.
      </div>
    );
  }

  const sucursal = operables.find((s) => s.id === sucursalParam) ?? operables[0];
  const mostrando: "activos" | "terminados" = ver === "terminados" ? "terminados" : "activos";

  const desde7Dias = new Date();
  desde7Dias.setDate(desde7Dias.getDate() - 7);
  const hace7Dias = desde7Dias.toISOString();

  let consulta = supabase
    .from("pedidos_web")
    .select(
      `id, numero, estado, modalidad, creado_en, programado_para, nombre, telefono,
       direccion, notas, subtotal, costo_envio, cancelado_motivo, sucursal_id,
       pedidos_web_items (
         cantidad, promocion_nombre,
         sku:skus ( nombre, tipo_presentacion, volumen, unidad_volumen, unidades_contenidas,
                    producto:productos ( nombre ) )
       )`,
    )
    .eq("sucursal_id", sucursal.id);

  consulta =
    mostrando === "activos"
      ? consulta.in("estado", ACTIVOS).order("creado_en", { ascending: true })
      : consulta.in("estado", TERMINADOS).gte("creado_en", hace7Dias).order("creado_en", { ascending: false });

  const { data: filas } = await consulta;

  const pedidos: PedidoWebFila[] = ((filas ?? []) as unknown as FilaDb[]).map((p) => ({
    id: p.id,
    numero: Number(p.numero),
    estado: p.estado,
    modalidad: p.modalidad,
    creadoEn: p.creado_en,
    programadoPara: p.programado_para,
    nombre: p.nombre,
    telefono: p.telefono,
    direccion: p.direccion,
    notas: p.notas,
    subtotal: Number(p.subtotal),
    costoEnvio: p.costo_envio == null ? null : Number(p.costo_envio),
    canceladoMotivo: p.cancelado_motivo,
    sucursalId: p.sucursal_id,
    items: (p.pedidos_web_items ?? []).map((i) => ({
      cantidad: i.cantidad,
      nombre: i.sku?.producto?.nombre ?? i.sku?.nombre ?? "Producto",
      presentacion: i.sku ? presentacionLabel(i.sku) : null,
      promocionNombre: i.promocion_nombre,
    })),
  }));

  const enlace = (s: string, v: "activos" | "terminados") =>
    `/pedidos-web?sucursal=${s}${v === "terminados" ? "&ver=terminados" : ""}`;

  return (
    <div>
      {/* Se vuelve a pedir al servidor cada 20 segundos: un pedido que entra
          por la web aparece solo, sin que la cajera tenga que recargar. */}
      <AutoRefresh intervaloMs={20000} />

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-[18px] font-semibold tracking-tight text-text">Pedidos web</h1>
          <p className="text-[13px] text-text-2">
            Lo que piden los clientes desde la tienda online. Recién cuando se cobra en el sistema sale el stock.
          </p>
        </div>

        {operables.length > 1 && (
          <div className="flex gap-2">
            {operables.map((s) => (
              <Link
                key={s.id}
                href={enlace(s.id, mostrando)}
                className={`rounded-[6px] border px-[10px] py-[4px] text-[12px] font-medium ${
                  s.id === sucursal.id
                    ? "border-moe bg-moe-soft text-moe"
                    : "border-border bg-bg text-text-2 hover:bg-bg-2"
                }`}
              >
                {s.nombre}
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="mb-3 flex gap-1 border-b border-border">
        {(
          [
            ["activos", "Activos"],
            ["terminados", "Terminados (7 días)"],
          ] as const
        ).map(([valor, etiqueta]) => (
          <Link
            key={valor}
            href={enlace(sucursal.id, valor)}
            className={`-mb-px border-b-2 px-3 py-2 text-[13px] font-medium ${
              mostrando === valor ? "border-moe text-moe" : "border-transparent text-text-2 hover:text-text"
            }`}
          >
            {etiqueta}
          </Link>
        ))}
      </div>

      <PedidosWebLista
        pedidos={pedidos}
        sucursalNombre={sucursal.nombre}
        // El dueño mira, no opera el mostrador (mismo criterio que el POS).
        puedeOperar={!dueno}
        mostrando={mostrando}
      />
    </div>
  );
}

async function filtrarOperables<T extends { id: string }>(
  supabase: Awaited<ReturnType<typeof createClient>>,
  sucursales: T[],
): Promise<T[]> {
  const ok = await Promise.all(sucursales.map((s) => operaSucursal(supabase, s.id)));
  return sucursales.filter((_, i) => ok[i]);
}
