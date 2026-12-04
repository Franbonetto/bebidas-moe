"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { formatoMoneda } from "@/app/(app)/vender/_lib/formato";
import { normalizarNombre, textoProductos } from "@/lib/tienda/texto";
import type { MedioPagoWeb } from "@/lib/tienda/transferencia";
import { confirmarPedidoWeb } from "../actions";
import { useEstadoHorario } from "./estado-sucursal";
import { IconoAbajo, IconoBilletes, IconoFlechaIzq, IconoLocal, IconoMoto, IconoTransferencia } from "./iconos";
import { useTienda } from "./tienda-provider";

type Errores = Partial<Record<"nombre" | "telefono" | "direccion" | "mayor", string>>;

// 16px en los campos: con menos, el iPhone hace zoom al tocar el input.
const entrada =
  "h-12 w-full rounded-xl border bg-bg px-3.5 text-[16px] text-text placeholder:text-text-2 aria-[invalid=true]:border-err";

export function CheckoutForm() {
  const router = useRouter();
  const { sucursal, lineas, cotizacion, skuPorId, vaciar, hidratado } = useTienda();
  const estado = useEstadoHorario(sucursal.horarios);

  const [modalidad, setModalidad] = useState<"envio" | "retiro">("envio");
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [direccion, setDireccion] = useState("");
  const [notas, setNotas] = useState("");
  // Efectivo por defecto: es como paga la mayoría y el que tiene las promos.
  const [medioPago, setMedioPago] = useState<MedioPagoWeb>("efectivo");
  const [pagaCon, setPagaCon] = useState("");
  const [mayor, setMayor] = useState(false);
  const [trampa, setTrampa] = useState("");
  const [errores, setErrores] = useState<Errores>({});
  const [errorServidor, setErrorServidor] = useState<string | null>(null);
  const [enviando, iniciar] = useTransition();

  // Una sola clave por pedido: si el envío se repite (doble toque, corte de
  // red), el servidor devuelve el mismo pedido en vez de crear otro.
  const clave = useRef<string>(typeof crypto !== "undefined" ? crypto.randomUUID() : "");

  if (!hidratado) return <div className="h-96" aria-busy="true" />;

  if (lineas.length === 0) {
    return (
      <div className="mx-auto max-w-[440px] px-4 py-20 text-center">
        <h1 className="font-display text-[28px] font-bold tracking-tight">Tu pedido está vacío</h1>
        <p className="mt-2 text-[15px] text-text-2">Sumá algo del catálogo para poder confirmarlo.</p>
        <Link
          href={`/tienda/${sucursal.slug}`}
          className="press mt-6 inline-flex h-12 items-center rounded-xl bg-moe px-6 text-[15px] font-semibold text-white hover:bg-moe-deep"
        >
          Ver productos
        </Link>
      </div>
    );
  }

  const costoEnvio = modalidad === "envio" ? sucursal.costoEnvio : 0;
  // Un solo total a la vista: el del medio elegido. Con transferencia los
  // productos van a precio de lista (sin promos) y el envío nunca entra en la
  // transferencia: se paga en efectivo al repartidor.
  const porTransferencia = medioPago === "transferencia";
  const totalProductos = porTransferencia ? cotizacion.totalLista : cotizacion.totalEfectivo;
  const itemsDelMedio = porTransferencia ? cotizacion.itemsLista : cotizacion.items;
  const totalConEnvio = totalProductos + (costoEnvio ?? 0);
  const hayDiferencia = cotizacion.totalLista > cotizacion.totalEfectivo;

  function validar(): Errores {
    const e: Errores = {};
    if (!nombre.trim()) e.nombre = "Escribí tu nombre.";
    if (telefono.replace(/\D/g, "").length < 8) e.telefono = "Revisá el teléfono: tiene que tener al menos 8 números.";
    if (modalidad === "envio" && !direccion.trim()) e.direccion = "Escribí la dirección de entrega.";
    if (!mayor) e.mayor = "Tenés que confirmar que sos mayor de 18 años.";
    return e;
  }

  function enviar(ev: React.FormEvent) {
    ev.preventDefault();
    setErrorServidor(null);

    const e = validar();
    setErrores(e);
    const primero = (["nombre", "telefono", "direccion", "mayor"] as const).find((k) => e[k]);
    if (primero) {
      // Lleva el foco al primer campo con problema, que es donde mira quien se equivocó.
      document.getElementById(`campo-${primero}`)?.focus();
      return;
    }

    iniciar(async () => {
      const resultado = await confirmarPedidoWeb({
        sucursalSlug: sucursal.slug,
        modalidad,
        nombre,
        telefono,
        direccion,
        notas,
        mayorDeEdad: mayor,
        clave: clave.current,
        lineas,
        medioPago,
        pagaCon: medioPago === "efectivo" ? numeroOpcional(pagaCon) : null,
        totalEsperado: totalProductos,
        trampa,
      });

      if (resultado.ok) {
        vaciar();
        router.push(`/tienda/${sucursal.slug}/pedido/${resultado.codigo}`);
        return;
      }

      setErrorServidor(resultado.error);
      // Cambió un precio o un stock: se recarga la página para traer los datos nuevos.
      if (resultado.refrescar) router.refresh();
    });
  }

  const resumen = (
    <>
      <ul className="divide-y divide-border">
        {lineas.map((l) => {
          const s = skuPorId.get(l.skuId);
          if (!s) return null;
          const subtotal = itemsDelMedio
            .filter((i) => i.skuId === l.skuId)
            .reduce((acc, i) => acc + i.cantidad * i.precioUnitario, 0);
          return (
            <li key={l.skuId} className="flex justify-between gap-4 py-3 text-[14.5px]">
              <span className="min-w-0">
                <span className="tabular-nums text-text-2">{l.cantidad} × </span>
                {normalizarNombre(s.nombre)}
                <span className="block text-[13px] text-text-2">{s.presentacion}</span>
              </span>
              <span className="shrink-0 font-medium tabular-nums">{formatoMoneda.format(subtotal)}</span>
            </li>
          );
        })}
      </ul>

      <dl className="space-y-2 border-t border-border pt-4 text-[15px]">
        {!porTransferencia && cotizacion.promociones.length > 0 && (
          <div className="rounded-lg bg-ok-bg px-3 py-2 text-[13px] text-ok">
            Promo aplicada: {cotizacion.promociones.map(normalizarNombre).join(", ")}
          </div>
        )}
        <div className="flex justify-between">
          <dt className="text-text-2">{porTransferencia ? "Productos, por transferencia" : "Productos, en efectivo"}</dt>
          <dd className="tabular-nums">{formatoMoneda.format(totalProductos)}</dd>
        </div>
        {modalidad === "envio" && (
          <div className="flex justify-between">
            <dt className="text-text-2">Envío (a cargo tuyo)</dt>
            <dd className="tabular-nums">{costoEnvio == null ? "A confirmar" : formatoMoneda.format(costoEnvio)}</dd>
          </div>
        )}
        <div className="flex items-baseline justify-between border-t border-border pt-3">
          <dt className="text-[16px] font-semibold">Total</dt>
          <dd className="text-[24px] font-semibold tabular-nums leading-none">{formatoMoneda.format(totalConEnvio)}</dd>
        </div>
      </dl>

      {modalidad === "envio" && costoEnvio == null && (
        <p className="mt-3 text-[13px] leading-snug text-text-2">
          Te confirmamos el costo del envío antes de despachar. No se suma hasta que lo acordemos con vos.
        </p>
      )}
      {porTransferencia && modalidad === "envio" && (
        <p className="mt-3 text-[13px] leading-snug text-text-2">
          Transferís solo los productos ({formatoMoneda.format(totalProductos)}). El envío lo pagás en efectivo al
          repartidor cuando te lo lleva.
        </p>
      )}
      {porTransferencia && hayDiferencia && (
        <p className="mt-3 rounded-lg bg-warn-bg px-3 py-2 text-[13px] leading-snug text-warn">
          Las promos y el precio en efectivo no aplican a la transferencia. En efectivo los productos salen{" "}
          {formatoMoneda.format(cotizacion.totalEfectivo)}.
        </p>
      )}
      {!porTransferencia && hayDiferencia && (
        <p className="mt-3 text-[13px] leading-snug text-text-2">
          Si pagás por transferencia, los productos salen {formatoMoneda.format(cotizacion.totalLista)}.
        </p>
      )}
    </>
  );

  return (
    <div className="mx-auto max-w-[1040px] px-3 pb-32 pt-5 sm:px-4 lg:pb-14 lg:pt-8">
      <Link
        href={`/tienda/${sucursal.slug}`}
        className="press -ml-2 inline-flex h-11 items-center gap-1.5 rounded-lg px-2 text-[14.5px] font-medium text-text-2 hover:text-text"
      >
        <IconoFlechaIzq className="h-5 w-5" />
        Seguir comprando
      </Link>

      <div className="mt-2 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-12">
        <form id="pedido-form" onSubmit={enviar} noValidate className="space-y-7">
          <div>
            <h1 className="font-display text-[32px] font-bold leading-tight tracking-tight md:text-[40px]">
              Confirmá tu pedido
            </h1>
            <p className="mt-1.5 text-[15px] text-text-2">
              Sin registrarte y sin DNI. Pedís desde <strong className="font-semibold text-text">{sucursal.nombre}</strong>.
            </p>
          </div>

          {estado && (
            <p
              className={`rounded-xl px-4 py-3 text-[14.5px] ${estado.abierto ? "bg-ok-bg text-ok" : "bg-warn-bg text-warn"}`}
            >
              {estado.abierto
                ? "Estamos abiertos: tu pedido sale en el momento."
                : `Ahora estamos cerrados: tu pedido queda programado para ${estado.proxima?.etiqueta ?? "cuando abramos"}.`}
            </p>
          )}

          {/* Resumen plegable: solo en el celular. En pantallas grandes va al costado. */}
          <details className="group rounded-xl border border-border lg:hidden">
            <summary className="flex h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 text-[15px] font-medium [&::-webkit-details-marker]:hidden">
              <span>
                Tu pedido <span className="text-text-2">· {textoProductos(cotizacion.unidades)}</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="font-semibold tabular-nums">{formatoMoneda.format(totalConEnvio)}</span>
                <IconoAbajo className="h-5 w-5 text-text-2 transition-transform duration-200 group-open:rotate-180" />
              </span>
            </summary>
            <div className="px-4 pb-4">{resumen}</div>
          </details>

          <fieldset>
            <legend className="mb-2.5 text-[15px] font-semibold">¿Cómo lo querés?</legend>
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  ["envio", "Envío a domicilio", "Te lo llevamos", IconoMoto],
                  ["retiro", "Retiro en el local", "Pasás a buscarlo", IconoLocal],
                ] as const
              ).map(([valor, titulo, detalle, Icono]) => (
                <label
                  key={valor}
                  className={`press flex min-h-[88px] cursor-pointer flex-col justify-between rounded-xl border-2 p-3.5 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-moe ${
                    modalidad === valor ? "border-moe bg-moe-soft" : "border-border hover:bg-bg-2"
                  }`}
                >
                  <input
                    type="radio"
                    name="modalidad"
                    value={valor}
                    checked={modalidad === valor}
                    onChange={() => setModalidad(valor)}
                    className="sr-only"
                  />
                  <Icono className={`h-6 w-6 ${modalidad === valor ? "text-moe" : "text-text"}`} />
                  <span>
                    <span className="block text-[15px] font-semibold leading-tight">{titulo}</span>
                    <span className="block text-[13px] text-text-2">{detalle}</span>
                  </span>
                </label>
              ))}
            </div>
            {modalidad === "retiro" && sucursal.direccion && (
              <p className="mt-2.5 text-[14px] text-text-2">
                Retirás en {sucursal.direccion}, {sucursal.nombre}.
              </p>
            )}
            {modalidad === "envio" && (
              <p className="mt-2.5 text-[14px] leading-snug text-text-2">
                {sucursal.costoEnvio == null
                  ? "El costo del envío se confirma con vos antes de despachar."
                  : `El envío cuesta ${formatoMoneda.format(sucursal.costoEnvio)} y se suma al total.`}
              </p>
            )}
          </fieldset>

          <div className="space-y-5">
            <Campo id="nombre" etiqueta="Nombre" error={errores.nombre}>
              <input
                id="campo-nombre"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                autoComplete="name"
                aria-invalid={!!errores.nombre}
                aria-describedby={errores.nombre ? "error-nombre" : undefined}
                className={`${entrada} ${errores.nombre ? "" : "border-borde-campo"}`}
              />
            </Campo>

            <Campo id="telefono" etiqueta="Teléfono" ayuda="Con código de área, por si necesitamos avisarte." error={errores.telefono}>
              <input
                id="campo-telefono"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                inputMode="tel"
                autoComplete="tel"
                aria-invalid={!!errores.telefono}
                aria-describedby={errores.telefono ? "error-telefono" : "ayuda-telefono"}
                className={`${entrada} ${errores.telefono ? "" : "border-borde-campo"}`}
              />
            </Campo>

            {modalidad === "envio" && (
              <Campo id="direccion" etiqueta="Dirección de entrega" ayuda="Calle, número, piso o depto." error={errores.direccion}>
                <input
                  id="campo-direccion"
                  value={direccion}
                  onChange={(e) => setDireccion(e.target.value)}
                  autoComplete="address-line1"
                  aria-invalid={!!errores.direccion}
                  aria-describedby={errores.direccion ? "error-direccion" : "ayuda-direccion"}
                  className={`${entrada} ${errores.direccion ? "" : "border-borde-campo"}`}
                />
              </Campo>
            )}

            <div>
              <label htmlFor="campo-notas" className="mb-1.5 block text-[14.5px] font-medium">
                Aclaraciones <span className="font-normal text-text-2">(opcional)</span>
              </label>
              <textarea
                id="campo-notas"
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
                rows={2}
                maxLength={500}
                placeholder="Entre calles, timbre…"
                className="w-full rounded-xl border border-borde-campo bg-bg px-3.5 py-3 text-[16px] text-text placeholder:text-text-2"
              />
            </div>
          </div>

          {/* Campo trampa para bots: fuera de pantalla, un humano no lo completa. */}
          <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <label>
              No completar
              <input tabIndex={-1} autoComplete="off" value={trampa} onChange={(e) => setTrampa(e.target.value)} />
            </label>
          </div>

          <fieldset>
            <legend className="mb-2.5 text-[15px] font-semibold">¿Cómo pagás?</legend>
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  ["efectivo", "Efectivo", modalidad === "envio" ? "Al repartidor" : "En el local", IconoBilletes],
                  ["transferencia", "Transferencia", "Precio de lista", IconoTransferencia],
                ] as const
              ).map(([valor, titulo, detalle, Icono]) => (
                <label
                  key={valor}
                  className={`press flex min-h-[88px] cursor-pointer flex-col justify-between rounded-xl border-2 p-3.5 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-moe ${
                    medioPago === valor ? "border-moe bg-moe-soft" : "border-border hover:bg-bg-2"
                  }`}
                >
                  <input
                    type="radio"
                    name="medio-pago"
                    value={valor}
                    checked={medioPago === valor}
                    onChange={() => setMedioPago(valor)}
                    className="sr-only"
                  />
                  <Icono className={`h-6 w-6 ${medioPago === valor ? "text-moe" : "text-text"}`} />
                  <span>
                    <span className="block text-[15px] font-semibold leading-tight">{titulo}</span>
                    <span className="block text-[13px] text-text-2">{detalle}</span>
                  </span>
                </label>
              ))}
            </div>

            {medioPago === "efectivo" ? (
              <div className="mt-3 rounded-xl bg-bg-2 p-4">
                <p className="text-[14px] leading-snug text-text-2">
                  Pagás {modalidad === "envio" ? "al recibir el pedido" : "en el local"}, con billete. Los precios con
                  promo valen pagando en efectivo.
                </p>
                {modalidad === "envio" && (
                  <div className="mt-3">
                    <label htmlFor="campo-paga-con" className="mb-1.5 block text-[14px] font-medium">
                      ¿Con cuánto pagás? <span className="font-normal text-text-2">(opcional, para llevarte el vuelto)</span>
                    </label>
                    <input
                      id="campo-paga-con"
                      value={pagaCon}
                      onChange={(e) => setPagaCon(e.target.value.replace(/[^\d]/g, "").slice(0, 8))}
                      inputMode="numeric"
                      placeholder="Ej: 20000"
                      className={`${entrada} border-borde-campo`}
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-3 rounded-xl bg-warn-bg p-4 text-[14px] leading-snug text-warn">
                <p className="font-semibold">Todavía no transfieras.</p>
                <p className="mt-0.5">
                  Primero te escribimos por WhatsApp para confirmar que tenemos todo; ahí te pasamos los datos y el
                  monto. {modalidad === "envio" && "El envío no entra en la transferencia: se paga en efectivo al repartidor."}
                </p>
              </div>
            )}
          </fieldset>

          <div>
            <label className="flex min-h-11 cursor-pointer items-start gap-3 text-[15px]">
              <input
                id="campo-mayor"
                type="checkbox"
                checked={mayor}
                onChange={(e) => setMayor(e.target.checked)}
                aria-invalid={!!errores.mayor}
                aria-describedby={errores.mayor ? "error-mayor" : undefined}
                className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--moe)]"
              />
              Confirmo que soy mayor de 18 años.
            </label>
            {errores.mayor && (
              <p id="error-mayor" className="mt-1 text-[13.5px] text-err">
                {errores.mayor}
              </p>
            )}
          </div>

          <p className="text-[13.5px] leading-snug text-text-2">
            Al confirmar aceptás los{" "}
            <a href="/tienda/terminos" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
              términos y condiciones
            </a>{" "}
            y la{" "}
            <a href="/tienda/privacidad" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
              política de privacidad
            </a>
            .
          </p>

          {errorServidor && (
            <p role="alert" className="rounded-xl bg-err-bg px-4 py-3 text-[14.5px] text-err">
              {errorServidor}
            </p>
          )}
        </form>

        <aside className="hidden lg:sticky lg:top-24 lg:block">
          <div className="rounded-2xl border border-border p-5">
            <h2 className="mb-1 font-display text-[22px] font-bold tracking-tight">Tu pedido</h2>
            {resumen}
            <button
              type="submit"
              form="pedido-form"
              disabled={enviando}
              className="press mt-5 h-14 w-full rounded-xl bg-moe text-[16px] font-semibold text-white hover:bg-moe-deep disabled:opacity-60"
            >
              {enviando ? "Enviando pedido…" : "Confirmar pedido"}
            </button>
            <p className="mt-3 text-center text-[13px] text-text-2">Después podés seguir el estado de tu pedido.</p>
          </div>
        </aside>
      </div>

      {/* Barra de confirmación del celular: el total y la acción, siempre a mano. */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-bg p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
        <button
          type="submit"
          form="pedido-form"
          disabled={enviando}
          className="press sobre-rojo flex min-h-14 w-full items-center justify-between rounded-2xl bg-moe px-5 py-2 text-white disabled:opacity-60"
        >
          <span className="text-[16px] font-semibold">{enviando ? "Enviando pedido…" : "Confirmar pedido"}</span>
          <span className="text-right">
            <span className="block text-[17px] font-semibold tabular-nums leading-tight">
              {formatoMoneda.format(totalConEnvio)}
            </span>
            {modalidad === "envio" && costoEnvio == null && (
              <span className="block text-[12px] font-medium leading-tight">+ envío a confirmar</span>
            )}
          </span>
        </button>
      </div>
    </div>
  );
}

function numeroOpcional(texto: string): number | null {
  const n = Number(texto.replace(/\D/g, ""));
  return Number.isFinite(n) && n > 0 ? n : null;
}

function Campo({
  id,
  etiqueta,
  ayuda,
  error,
  children,
}: {
  id: string;
  etiqueta: string;
  ayuda?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={`campo-${id}`} className="mb-1.5 block text-[14.5px] font-medium">
        {etiqueta}
      </label>
      {children}
      {error ? (
        <p id={`error-${id}`} className="mt-1.5 text-[13.5px] text-err">
          {error}
        </p>
      ) : (
        ayuda && (
          <p id={`ayuda-${id}`} className="mt-1.5 text-[13.5px] text-text-2">
            {ayuda}
          </p>
        )
      )}
    </div>
  );
}
