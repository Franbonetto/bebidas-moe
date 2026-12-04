import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { traerTodo } from "@/lib/supabase/traer-todo";
import { esDueno, operaSucursal } from "@/lib/permisos";
import { presentacionLabel } from "@/app/(app)/productos/_lib/presentacion";
import { AutoRefresh } from "../_components/auto-refresh";
import { PedidosWebLista } from "./_components/pedidos-web-lista";
import {
  VISTAS_ACTIVAS,
  vistaDePedido,
  type EstadoPedidoWeb,
  type PedidoWebFila,
  type VistaPedidosWeb,
} from "./_lib/tipos";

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
  medio_pago_previsto: "efectivo" | "transferencia";
  pago_estado: "no_aplica" | "pendiente" | "solicitado" | "recibido";
  monto_transferencia: number | null;
  pago_solicitado_en: string | null;
  paga_con: number | null;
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
  const verTerminados = ver === "terminados";

  const desde7Dias = new Date();
  desde7Dias.setDate(desde7Dias.getDate() - 7);
  const hace7Dias = desde7Dias.toISOString();

  let consulta = supabase
    .from("pedidos_web")
    .select(
      `id, numero, estado, modalidad, creado_en, programado_para, nombre, telefono,
       direccion, notas, subtotal, costo_envio, cancelado_motivo, sucursal_id,
       medio_pago_previsto, pago_estado, monto_transferencia, pago_solicitado_en, paga_con,
       pedidos_web_items (
         cantidad, promocion_nombre,
         sku:skus ( nombre, tipo_presentacion, volumen, unidad_volumen, unidades_contenidas,
                    producto:productos ( nombre ) )
       )`,
    )
    .eq("sucursal_id", sucursal.id);

  // Siempre se traen los activos (los contadores de las pestañas los
  // necesitan); los terminados solo cuando se los pide.
  consulta = verTerminados
    ? consulta.in("estado", TERMINADOS).gte("creado_en", hace7Dias).order("creado_en", { ascending: false })
    : consulta.in("estado", ACTIVOS).order("creado_en", { ascending: true });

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
    medioPago: p.medio_pago_previsto,
    pagoEstado: p.pago_estado,
    montoTransferencia: p.monto_transferencia == null ? null : Number(p.monto_transferencia),
    pagoSolicitadoEn: p.pago_solicitado_en,
    pagaCon: p.paga_con == null ? null : Number(p.paga_con),
    items: (p.pedidos_web_items ?? []).map((i) => ({
      cantidad: i.cantidad,
      nombre: i.sku?.producto?.nombre ?? i.sku?.nombre ?? "Producto",
      presentacion: i.sku ? presentacionLabel(i.sku) : null,
      promocionNombre: i.promocion_nombre,
    })),
  }));

  // Contadores de las pestañas. Mirando los terminados no se trajeron los
  // activos, así que se cuentan aparte (solo dos columnas, sin items).
  let paraContar: { estado: EstadoPedidoWeb; pagoEstado: PedidoWebFila["pagoEstado"] }[] = pedidos;
  if (verTerminados) {
    const { data: activos } = await supabase
      .from("pedidos_web")
      .select("estado, pago_estado")
      .eq("sucursal_id", sucursal.id)
      .in("estado", ACTIVOS);
    paraContar = (activos ?? []).map((a) => ({
      estado: a.estado as EstadoPedidoWeb,
      pagoEstado: a.pago_estado as PedidoWebFila["pagoEstado"],
    }));
  }
  const contadores: Record<string, number> = {};
  for (const p of paraContar) {
    const v = vistaDePedido(p);
    if (v) contadores[v] = (contadores[v] ?? 0) + 1;
  }

  // Pestaña pedida; si no pidió ninguna, la primera que tenga trabajo (así la
  // empleada abre y ve lo que le toca, no una lista vacía).
  const pedida = VISTAS_ACTIVAS.find((v) => v.valor === ver)?.valor;
  const vista: VistaPedidosWeb = verTerminados
    ? "terminados"
    : (pedida ?? VISTAS_ACTIVAS.find((v) => (contadores[v.valor] ?? 0) > 0)?.valor ?? "por_contactar");
  const pedidosVista = verTerminados ? pedidos : pedidos.filter((p) => vistaDePedido(p) === vista);

  const enlace = (s: string, v?: VistaPedidosWeb) => `/pedidos-web?sucursal=${s}${v ? `&ver=${v}` : ""}`;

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
                href={enlace(s.id, vista)}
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

      {/* Pestañas con contador: cada una es "lo que me toca hacer ahora".
          En el celular se deslizan de costado. */}
      <div className="-mx-1 mb-3 flex gap-1 overflow-x-auto border-b border-border px-1">
        {[...VISTAS_ACTIVAS, { valor: "terminados" as const, etiqueta: "Terminados" }].map(({ valor, etiqueta }) => {
          const cuantos = valor === "terminados" ? 0 : (contadores[valor] ?? 0);
          return (
            <Link
              key={valor}
              href={enlace(sucursal.id, valor)}
              className={`-mb-px flex min-h-11 shrink-0 items-center gap-1.5 border-b-2 px-3 text-[14px] font-medium ${
                vista === valor ? "border-moe text-moe" : "border-transparent text-text-2 hover:text-text"
              }`}
            >
              {etiqueta}
              {cuantos > 0 && (
                <span
                  className={`rounded-full px-1.5 py-px text-[11.5px] font-semibold tabular-nums ${
                    vista === valor ? "bg-moe text-white" : "bg-bg-2 text-text-2"
                  }`}
                >
                  {cuantos}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      <PedidosWebLista
        pedidos={pedidosVista}
        sucursalNombre={sucursal.nombre}
        // El dueño mira, no opera el mostrador (mismo criterio que el POS).
        puedeOperar={!dueno}
        vista={vista}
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
