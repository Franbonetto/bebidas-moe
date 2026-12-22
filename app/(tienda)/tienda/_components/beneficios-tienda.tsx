import { GARANTIAS } from "./garantias";

// Franja de beneficios de compra, debajo de la portada: tres razones para
// pedir acá, en una sola fila baja y liviana (sin fondo ni sombra). En
// celular, ícono arriba y el título corto; desde md, ícono al costado con la
// aclaración operativa debajo.
export function BeneficiosTienda() {
  return (
    <section aria-label="Beneficios de comprar en Bebidas Moe" className="mx-auto max-w-[1240px] px-3 pt-3 sm:px-4">
      <ul className="grid grid-cols-3 divide-x divide-border rounded-xl border border-border bg-bg">
        {GARANTIAS.map(({ icono: Icono, corto, largo }) => (
          <li
            key={corto}
            className="flex flex-col items-center justify-center gap-1 px-2 py-2.5 text-center md:flex-row md:justify-start md:gap-3 md:px-5 md:py-3 md:text-left"
          >
            <Icono className="h-5 w-5 shrink-0 text-ink-2" />
            <span className="text-[12.5px] font-medium leading-tight text-text md:text-[14px]">
              {corto}
              <span className="mt-0.5 hidden text-[12.5px] font-normal text-text-2 md:block">{largo}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
