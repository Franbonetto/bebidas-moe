// Íconos de la tienda: una sola grilla de 24px y un solo trazo de 1.75 en
// toda la familia, dibujados para esta interfaz. Decorativos por defecto
// (aria-hidden): el botón o el texto de al lado es el que se anuncia.

import type { SVGProps } from "react";

function Base({ children, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

type P = SVGProps<SVGSVGElement>;

export const IconoBuscar = (p: P) => (
  <Base {...p}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m20 20-4.2-4.2" />
  </Base>
);

export const IconoBolsa = (p: P) => (
  <Base {...p}>
    <path d="M5.5 8.5h13l-1 11a1.5 1.5 0 0 1-1.5 1.4H8a1.5 1.5 0 0 1-1.5-1.4l-1-11Z" />
    <path d="M9 8.5V7a3 3 0 0 1 6 0v1.5" />
  </Base>
);

export const IconoPin = (p: P) => (
  <Base {...p}>
    <path d="M12 21s6.5-5.6 6.5-11a6.5 6.5 0 0 0-13 0c0 5.4 6.5 11 6.5 11Z" />
    <circle cx="12" cy="10" r="2.3" />
  </Base>
);

export const IconoMoto = (p: P) => (
  <Base {...p}>
    <circle cx="6" cy="16.5" r="3" />
    <circle cx="18.5" cy="16.5" r="3" />
    <path d="M9 16.5h5.5l-2.5-6h-3" />
    <path d="M14 7h2.5l2 9.5" />
  </Base>
);

export const IconoBilletes = (p: P) => (
  <Base {...p}>
    <rect x="3" y="6.5" width="18" height="11" rx="2" />
    <circle cx="12" cy="12" r="2.5" />
    <path d="M6.5 12h.01M17.5 12h.01" />
  </Base>
);

export const IconoTransferencia = (p: P) => (
  <Base {...p}>
    <path d="M4 9h14l-3.5-3.5M20 15H6l3.5 3.5" />
  </Base>
);

export const IconoSinRegistro = (p: P) => (
  <Base {...p}>
    <path d="M8 12.5 11 15.5 16.5 9" />
    <circle cx="12" cy="12" r="9" />
  </Base>
);

export const IconoMas = (p: P) => (
  <Base {...p}>
    <path d="M12 5v14M5 12h14" />
  </Base>
);

export const IconoMenos = (p: P) => (
  <Base {...p}>
    <path d="M5 12h14" />
  </Base>
);

export const IconoCerrar = (p: P) => (
  <Base {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Base>
);

export const IconoFlechaIzq = (p: P) => (
  <Base {...p}>
    <path d="M15 5l-7 7 7 7" />
  </Base>
);

export const IconoFlechaDer = (p: P) => (
  <Base {...p}>
    <path d="m9 5 7 7-7 7" />
  </Base>
);

export const IconoAbajo = (p: P) => (
  <Base {...p}>
    <path d="m6 9 6 6 6-6" />
  </Base>
);

export const IconoReloj = (p: P) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5V12l3 2" />
  </Base>
);

export const IconoLocal = (p: P) => (
  <Base {...p}>
    <path d="M4 9.5 5.5 4h13L20 9.5" />
    <path d="M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0" />
    <path d="M5.5 12.5V20h13v-7.5" />
    <path d="M10 20v-4.5h4V20" />
  </Base>
);

export const IconoTilde = (p: P) => (
  <Base {...p}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Base>
);

export const IconoBotella = (p: P) => (
  <Base {...p}>
    <path d="M10 3h4v3.2c0 .9.6 1.6 1.3 2.4.8.9 1.2 1.9 1.2 3.1V19a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2v-7.3c0-1.2.4-2.2 1.2-3.1C9.4 7.8 10 7.1 10 6.2V3Z" />
  </Base>
);

export const IconoFiltros = (p: P) => (
  <Base {...p}>
    <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
    <circle cx="15" cy="7" r="2" />
    <circle cx="9" cy="17" r="2" />
  </Base>
);

export const IconoCategorias = (p: P) => (
  <Base {...p}>
    <rect x="4" y="4" width="6.5" height="6.5" rx="1.6" />
    <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6" />
    <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6" />
    <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6" />
  </Base>
);

export const IconoInstagram = (p: P) => (
  <Base {...p}>
    <rect x="4" y="4" width="16" height="16" rx="4.5" />
    <circle cx="12" cy="12" r="3.6" />
    <path d="M16.8 7.2h.01" />
  </Base>
);

export const IconoWhatsapp = (p: P) => (
  <Base {...p}>
    <path d="M4.5 19.5 5.7 15.6A7.8 7.8 0 1 1 8.6 18.4L4.5 19.5Z" />
    <path d="M9.4 9c.3 2.2 2.3 4.4 4.9 5.2l1-1.1-1.7-.9-.7.5c-.8-.3-1.6-1.1-2-2l.5-.7-.9-1.7L9.4 9Z" />
  </Base>
);

export const IconoPaquete = (p: P) => (
  <Base {...p}>
    <path d="m12 3 8 4v10l-8 4-8-4V7l8-4Z" />
    <path d="m4 7 8 4 8-4" />
    <path d="M12 11v10" />
  </Base>
);

export const IconoCompartir = (p: P) => (
  <Base {...p}>
    <path d="M12 15V4" />
    <path d="m8 8 4-4 4 4" />
    <path d="M5 13v5.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V13" />
  </Base>
);
