import Link from "next/link";
import { cargarSucursalesTienda } from "@/lib/tienda/catalogo";
import { contactoSucursal } from "@/lib/tienda/contacto";
import { PaginaLegal, Seccion } from "../_components/pagina-legal";

export const revalidate = 3600;
export const metadata = { title: "Términos y condiciones" };

export default async function TerminosPage() {
  const sucursales = await cargarSucursalesTienda().catch(() => []);

  return (
    <PaginaLegal titulo="Términos y condiciones" actualizado="3 de diciembre de 2026">
      <Seccion titulo="Quiénes somos">
        <p>
          Bebidas Moe es un comercio de bebidas con dos sucursales. Esta tienda online te permite pedir a la sucursal
          que elijas y recibir el pedido en tu casa o retirarlo en el local.
        </p>
        <ul className="space-y-1">
          {sucursales.map((s) => {
            const contacto = contactoSucursal(s.slug);
            return (
              <li key={s.id}>
                <strong>{s.nombre}</strong>
                {s.direccion ? `: ${s.direccion}` : ""}
                {contacto && (
                  <>
                    {" · WhatsApp "}
                    <a href={contacto.link} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                      {contacto.telefono}
                    </a>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </Seccion>

      <Seccion titulo="Solo para mayores de 18 años">
        <p>
          La venta de bebidas alcohólicas a menores de 18 años está prohibida. Al hacer un pedido confirmás que sos
          mayor de edad. Al entregarlo podemos pedirte el DNI y, si no podemos comprobar tu edad, no entregamos el
          pedido.
        </p>
      </Seccion>

      <Seccion titulo="Cómo funciona un pedido">
        <p>
          Elegís la sucursal, armás el carrito y confirmás el pedido con tu nombre, teléfono y, si querés envío, la
          dirección. No hace falta registrarse.
        </p>
        <p>
          Tu pedido es una solicitud: queda confirmado cuando la sucursal lo acepta. Podés ver cómo va con el link de
          seguimiento que aparece al terminar, o volver a verlo en &ldquo;Mis pedidos&rdquo; con el número de pedido y tu
          teléfono. Lo que figura sin stock no se puede pedir, y la disponibilidad puede
          cambiar mientras armás el pedido; si algo se agotó, te avisamos.
        </p>
      </Seccion>

      <Seccion titulo="Precios y formas de pago">
        <p>
          Los precios están en pesos argentinos y son los de la sucursal que elegiste: cada sucursal tiene sus propios
          precios.
        </p>
        <p>
          Podés pagar en <strong>efectivo</strong>, al repartidor o al retirar, o por <strong>transferencia</strong>;
          no se paga online dentro de la página. Las promociones y los descuentos por pago en efectivo valen{" "}
          <strong>pagando en efectivo</strong>, con billete en mano. Con transferencia se cobra el precio de lista.
        </p>
        <p>
          Si elegís transferencia, <strong>no transferís al hacer el pedido</strong>: primero te escribimos por WhatsApp
          para confirmar que tenemos todo lo que pediste y recién ahí te pasamos los datos y el monto. El pedido se
          prepara cuando verificamos que entró el pago.
        </p>
        <p>
          El <strong>envío se abona al repartidor al momento de la entrega</strong>, en efectivo y aparte del pedido
          (nunca entra en la transferencia). No tiene un monto fijo: depende de la entrega.
        </p>
      </Seccion>

      <Seccion titulo="Entrega y retiro">
        <p>
          Entregamos en el momento, dentro del horario comercial de cada sucursal (lo ves en el pie de la tienda). Si
          pedís fuera de horario, el pedido queda programado para la próxima apertura. No prometemos un tiempo exacto
          de entrega: depende de la cantidad de pedidos y de la distancia.
        </p>
        <p>
          Tenés que dar una dirección correcta y que alguien mayor de edad reciba el pedido. Si elegís retirar, lo
          buscás en la sucursal cuando te avisemos que está listo.
        </p>
      </Seccion>

      <Seccion titulo="Cambios y cancelaciones">
        <p>
          Si querés cambiar o cancelar un pedido, escribinos por WhatsApp lo antes posible, con tu nombre y el código
          de pedido.
        </p>
      </Seccion>

      <Seccion titulo="Revocación (botón de arrepentimiento)">
        <p>
          Tenés derecho a revocar la compra dentro de los 10 días corridos de recibido el producto, según el artículo
          34 de la Ley 24.240 de Defensa del Consumidor. Cómo hacerlo, en{" "}
          <Link href="/tienda/arrepentimiento" className="underline underline-offset-2">
            Botón de arrepentimiento
          </Link>
          .
        </p>
      </Seccion>

      <Seccion titulo="Problemas con un producto">
        <p>
          Si recibís un producto equivocado, dañado o en mal estado, escribinos por WhatsApp el mismo día con tu código
          de pedido y, si podés, una foto. Lo resolvemos según la garantía legal que te da la Ley 24.240.
        </p>
      </Seccion>

      <Seccion titulo="Tus datos">
        <p>
          Cómo usamos tus datos lo explicamos en{" "}
          <Link href="/tienda/privacidad" className="underline underline-offset-2">
            Privacidad
          </Link>
          .
        </p>
      </Seccion>

      <Seccion titulo="Defensa del consumidor">
        <p>
          Ante cualquier reclamo podés acudir a la autoridad de aplicación de tu jurisdicción. Más información en{" "}
          <a
            href="https://www.argentina.gob.ar/produccion/defensadelconsumidor"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2"
          >
            argentina.gob.ar/produccion/defensadelconsumidor
          </a>
          . Para cualquier conflicto, rige la jurisdicción del domicilio real del consumidor.
        </p>
      </Seccion>

      <Seccion titulo="Cambios en estos términos">
        <p>
          Podemos actualizar estos términos. Rige la versión vigente al momento de hacer tu pedido; la fecha de la
          última actualización está al principio de la página.
        </p>
      </Seccion>
    </PaginaLegal>
  );
}
