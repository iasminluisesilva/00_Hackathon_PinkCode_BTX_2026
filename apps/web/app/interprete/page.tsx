import type { Metadata } from "next";
import { Suspense } from "react";
import { Carregando, ErroCarregar } from "@/components/guardia/Estados";
import { Entrar } from "@/components/interprete/Entrar";
import { listarInterpretes } from "@/lib/interpretes";
import { relancarCorte } from "@/lib/prerender";

export const metadata: Metadata = { title: "Entrar" };

// I0 · Entrar. Na demo, escolhe o perfil; na versão final, WhatsApp + código.
export default function Page() {
  return (
    <main id="conteudo" className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-8 sm:px-6 sm:py-12">
      <Suspense fallback={<Carregando />}>
        <Conteudo />
      </Suspense>
    </main>
  );
}

async function Conteudo() {
  let r;
  try {
    r = await listarInterpretes();
  } catch (e) {
    relancarCorte(e);
    console.error("intérpretes:", e);
    return <ErroCarregar />;
  }
  return <Entrar interpretes={r.lista} />;
}
