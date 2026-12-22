import { contactoSucursal } from "@/lib/tienda/contacto";
import { PaginaLegal, Seccion } from "../_components/pagina-legal";

export const metadata = { title: "Privacidad" };

export default function PrivacidadPage() {
  const contactos = [
    { nombre: "Olavarría", contacto: contactoSucursal("olavarria") },
    { nombre: "Laprida", contacto: contactoSucursal("laprida") },
  ];

  return (
    <PaginaLegal titulo="Política de privacidad" actualizado="4 de diciembre de 2026">
      <Seccion titulo="Qué datos te pedimos">
        <p>Para armar tu pedido guardamos:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>tu nombre y tu teléfono;</li>
          <li>la dirección de entrega, si elegís envío;</li>
          <li>las notas que quieras dejar (por ejemplo, &ldquo;tocar el timbre de arriba&rdquo;);</li>
          <li>los productos que pediste y la confirmación de que sos mayor de 18 años.</li>
        </ul>
        <p>No te pedimos DNI ni datos de tarjetas: por ahora no se paga online.</p>
      </Seccion>

      <Seccion titulo="Para qué los usamos">
        <p>
          Solo para atender tu pedido: prepararlo, entregarlo o tenerlo listo para retirar, y comunicarnos con vos si
          hace falta algo sobre ese pedido. No vendemos tus datos ni los usamos para enviarte publicidad.
        </p>
      </Seccion>

      <Seccion titulo="Con quién los compartimos">
        <p>
          Los datos los ve el personal de la sucursal que atiende tu pedido y el repartidor, para poder entregártelo.
          Además, la tienda funciona con proveedores de tecnología (alojamiento de la web y base de datos) que guardan
          la información en sus servidores, que pueden estar fuera de la Argentina. No los usamos para ningún otro fin.
        </p>
      </Seccion>

      <Seccion titulo="Qué guardamos en tu celular">
        <p>
          La tienda guarda en tu navegador (no en nuestros servidores) el carrito que armaste, para que no lo pierdas
          si cerrás la página, que confirmaste ser mayor de edad, para no preguntártelo cada vez, y el código y el
          número de los pedidos que hiciste desde este dispositivo, para que los encuentres en &ldquo;Mis
          pedidos&rdquo; (sin tu nombre, teléfono ni dirección; podés borrarlos desde esa pantalla). No usamos cookies
          de publicidad.
        </p>
      </Seccion>

      <Seccion titulo="Estadísticas de uso">
        <p>
          Usamos Google Analytics para saber cuánta gente visita la tienda y qué páginas mira, de forma agregada (no
          para identificarte a vos en particular). Para eso Google guarda una cookie en tu navegador. No cruzamos esta
          información con tus datos de pedidos.
        </p>
      </Seccion>

      <Seccion titulo="Cuánto tiempo los guardamos">
        <p>
          El tiempo necesario para atender el pedido, resolver reclamos y cumplir las obligaciones legales y contables
          del comercio.
        </p>
      </Seccion>

      <Seccion titulo="Tus derechos">
        <p>
          Podés pedirnos ver, corregir o borrar los datos que tenemos de vos. Escribinos por WhatsApp a la sucursal
          donde hiciste el pedido:
        </p>
        <ul className="space-y-1">
          {contactos.map(
            ({ nombre, contacto }) =>
              contacto && (
                <li key={nombre}>
                  <strong>{nombre}</strong>:{" "}
                  <a href={contacto.link} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                    {contacto.telefono}
                  </a>
                </li>
              ),
          )}
        </ul>
        <p>
          El titular de los datos personales tiene la facultad de ejercer el derecho de acceso a los mismos en forma
          gratuita a intervalos no inferiores a seis meses, salvo que se acredite un interés legítimo al efecto
          conforme lo establecido en el artículo 14, inciso 3 de la Ley Nº 25.326. La Agencia de Acceso a la
          Información Pública, órgano de control de la Ley Nº 25.326, tiene la atribución de atender las denuncias y
          reclamos que se interpongan con relación al incumplimiento de las normas sobre protección de datos
          personales.
        </p>
      </Seccion>
    </PaginaLegal>
  );
}
