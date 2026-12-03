// "Olavarría" -> "olavarria". La URL de la tienda lleva la sucursal
// (/tienda/olavarria) y se arma desde el nombre, así no hace falta una
// columna nueva en `sucursales` ni se desincroniza si cambia el nombre.
export function slugSucursal(nombre: string): string {
  return nombre
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
