import type { Metadata } from "next";
import { Entrar } from "@/components/guardia/Entrar";

export const metadata: Metadata = { title: "Entrar" };

// E0 · Entrar. Na demo, escolhe o perfil; na versão final, WhatsApp + código.
export default function Page() {
  return (
    <main id="conteudo" className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-8 sm:px-6 sm:py-12">
      <Entrar />
    </main>
  );
}
