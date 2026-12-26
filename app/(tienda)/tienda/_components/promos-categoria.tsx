"use client";

import { useCombosTienda } from "./combos-datos";
import { AvisoPromos, ComboTarjetaDe } from "./combos-riel";

// La categoría "Promociones y combos": todos los combos que se pueden pedir, en el
// orden pedido por el usuario (Felices Fiestas, fernet, vodka y el resto). Sin
// subcategoría elegida muestra cada grupo con su título; con una, solo ese grupo.
export function PromosCategoria({ subcategoria }: { subcategoria: string | null }) {
  const { grupos } = useCombosTienda();
  const visibles = subcategoria ? grupos.filter((g) => g.id === subcategoria) : grupos;

  return (
    <div className="pt-4 md:pt-6">
      <AvisoPromos />

      {visibles.length === 0 ? (
        <p className="py-10 text-center text-[15px] text-text-2">Ahora no hay promos para pedir en esta sucursal.</p>
      ) : (
        <div className="mt-4 space-y-7 md:space-y-10">
          {visibles.map((g) => (
            <section key={g.id} aria-labelledby={subcategoria ? undefined : `promos-${g.clave}`} aria-label={subcategoria ? g.nombre : undefined}>
              {!subcategoria && (
                <h2
                  id={`promos-${g.clave}`}
                  className="mb-3 font-display text-[20px] font-semibold leading-tight tracking-tight md:mb-4 md:text-[24px]"
                >
                  {g.nombre} <span className="text-[14px] font-normal tabular-nums text-text-2">{g.combos.length}</span>
                </h2>
              )}
              <ul className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-3 xl:grid-cols-4">
                {g.combos.map((c) => (
                  <ComboTarjetaDe key={c.id} combo={c} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
