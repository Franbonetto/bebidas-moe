"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// Vuelve a pedirle al servidor el estado del pedido cada 30 segundos, así la
// página de seguimiento se actualiza sola sin que el cliente tenga que
// recargar. Se monta solo mientras el pedido no terminó.
export function SeguimientoRefresco() {
  const router = useRouter();

  useEffect(() => {
    const id = setInterval(() => router.refresh(), 30_000);
    return () => clearInterval(id);
  }, [router]);

  return null;
}
