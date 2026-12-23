"use client";

import { useEffect } from "react";
import { MessagePage, primaryAction, secondaryAction } from "./_shared/message-page";

export default function ErrorPage({ error, unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  useEffect(() => {
    // Solo el identificador: el mensaje podría traer datos de la persona.
    console.error("page_error", error.digest ?? error.name);
  }, [error]);
  return (
    <MessagePage title="Algo no salió bien" text="No pudimos mostrar esta página. Inténtalo de nuevo; si sigue igual, vuelve en unos minutos.">
      <button type="button" onClick={() => unstable_retry()} className={primaryAction}>Intentar de nuevo</button>
      {/* Navegación completa a propósito: descarta el estado que causó el error. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/" className={secondaryAction}>Ir al inicio</a>
    </MessagePage>
  );
}
