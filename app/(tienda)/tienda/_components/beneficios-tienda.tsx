import { GARANTIAS } from "./garantias";

// Beneficios de compra, debajo de la portada: tres razones para pedir acá en
// una sola fila liviana (sin caja, sin bajadas). Ícono y texto corto lado a
// lado; en el celular el texto puede pasar a dos renglones.
export function BeneficiosTienda() {
  return (
    <section aria-label="Beneficios de comprar en Bebidas Moe" className="mx-auto max-w-[1240px] px-3 pt-2.5 sm:px-4">
      <ul className="grid grid-cols-3 gap-2 sm:gap-6 md:flex md:justify-start">
        {GARANTIAS.map(({ icono: Icono, corto }) => (
          <li key={corto} className="flex items-center justify-center gap-1.5 text-center sm:gap-2">
            <Icono className="h-[18px] w-[18px] shrink-0 text-ink-2" />
            <span className="text-[12px] font-medium leading-tight text-text-2 sm:text-[13px]">{corto}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
