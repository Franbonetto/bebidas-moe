import type { Metadata } from "next";
import { cargarSucursalPorSlug } from "@/lib/tienda/catalogo";
import { CatalogoTienda } from "../_components/catalogo-tienda";

export async function generateMetadata({ params }: { params: Promise<{ sucursal: string }> }): Promise<Metadata> {
  const { sucursal: slug } = await params;
  const sucursal = await cargarSucursalPorSlug(slug);
  return { title: sucursal ? `Bebidas en ${sucursal.nombre}` : "Bebidas Moe" };
}

export default function SucursalPage() {
  return <CatalogoTienda />;
}
