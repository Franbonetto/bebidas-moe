import { revalidatePath } from "next/cache";

// La tienda online guarda en caché el catálogo de cada sucursal
// (app/(tienda)/tienda/[sucursal]/layout.tsx, revalidate = 60). Ese caché solo
// se renueva con visitas: después de un rato sin nadie, el primero que entra ve
// la copia vieja y recién el siguiente ve la nueva. El 2026-12-29 se midió una
// copia de 2 h 40 min con precios y stock desactualizados.
//
// Por eso toda acción del sistema que cambia algo que la tienda muestra (precio,
// promoción, stock, datos del producto) llama a esto después de grabar: la
// próxima visita espera los datos frescos en lugar de recibir la copia vieja
// (revalidatePath sin perfil expira el caché en el acto, no lo marca "viejo").
//
// La ruta va con el grupo "(tienda)" porque Next arma la etiqueta del caché con
// la ruta del archivo: sin el grupo no limpia nada. "layout" cubre las dos
// sucursales y todo lo que cuelga de ellas (catálogo, checkout, mis pedidos).
//
// Lo que se cambia por fuera de la app (SQL Editor) no pasa por acá: eso sigue
// dependiendo del revalidate de 60 s.
export function refrescarTienda() {
  revalidatePath("/(tienda)/tienda/[sucursal]", "layout");
}
