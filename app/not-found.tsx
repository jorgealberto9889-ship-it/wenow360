import type { Metadata } from "next";
import Link from "next/link";
import { MessagePage, primaryAction } from "./_shared/message-page";

export const metadata: Metadata = { title: "Página no encontrada · WeNow 360" };

export default function NotFound() {
  return (
    <MessagePage title="No encontramos esta página" text="Puede que el enlace esté incompleto o que la página ya no exista.">
      <Link href="/" className={primaryAction}>Ir al inicio</Link>
    </MessagePage>
  );
}
