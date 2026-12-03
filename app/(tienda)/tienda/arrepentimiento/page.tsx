import { contactoSucursal } from "@/lib/tienda/contacto";
import { PaginaLegal, Seccion } from "../_components/pagina-legal";

export const metadata = { title: "Botón de arrepentimiento" };

const SUCURSALES = [
  { slug: "olavarria", nombre: "Olavarría" },
  { slug: "laprida", nombre: "Laprida" },
];

const MENSAJE =
  "Hola! Quiero ejercer mi derecho de arrepentimiento (revocar mi compra de la tienda online de Bebidas Moe).\n\n" +
  "Nombre: \n" +
  "Código de pedido: \n" +
  "Fecha en que lo recibí: ";

export default function ArrepentimientoPage() {
  const botones = SUCURSALES.flatMap((s) => {
    const contacto = contactoSucursal(s.slug, MENSAJE);
    return contacto ? [{ ...s, ...contacto }] : [];
  });

  return (
    <PaginaLegal titulo="Botón de arrepentimiento" actualizado="3 de diciembre de 2026">
      <Seccion titulo="Tu derecho">
        <p>
          Si te arrepentiste de una compra hecha por la tienda online, podés revocarla dentro de los{" "}
          <strong>10 días corridos</strong> contados desde que recibiste el producto (artículo 34 de la Ley 24.240 de
          Defensa del Consumidor). No tiene costo para vos.
        </p>
      </Seccion>

      <Seccion titulo="Cómo pedirlo">
        <p>
          Elegí la sucursal donde hiciste el pedido y mandanos el mensaje que se arma solo: completá tu nombre, el
          código de pedido (está en el link de seguimiento) y la fecha en que lo recibiste.
        </p>
        <ul className="grid gap-3 pt-1 sm:grid-cols-2">
          {botones.map((b) => (
            <li key={b.slug}>
              <a
                href={b.link}
                target="_blank"
                rel="noopener noreferrer"
                className="press sobre-rojo flex min-h-14 flex-col justify-center rounded-2xl bg-moe px-5 py-3 text-white hover:bg-moe-deep"
              >
                <span className="text-[16px] font-semibold">Arrepentirme · {b.nombre}</span>
                <span className="text-[13.5px] tabular-nums opacity-90">WhatsApp {b.telefono}</span>
              </a>
            </li>
          ))}
        </ul>
      </Seccion>

      <Seccion titulo="Qué pasa después">
        <p>
          Te respondemos por el mismo medio para confirmar tu solicitud y coordinar la devolución del producto, que
          tiene que estar en las condiciones en que lo recibiste.
        </p>
      </Seccion>
    </PaginaLegal>
  );
}
