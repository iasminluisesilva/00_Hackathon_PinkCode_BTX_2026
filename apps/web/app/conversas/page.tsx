import type { Metadata } from "next";
import { Suspense } from "react";
import { Cabecalho } from "@/components/Cabecalho";
import { ListaConversas, ListaConversasEsqueleto, TopoConversas } from "@/components/conversa/ListaConversas";
import { NavTurista } from "@/components/NavTurista";
import { listarVitrine } from "@/lib/vitrine";

export const metadata: Metadata = { title: "Conversas" };

// T6 · Conversas: a lista (guardada no próprio navegador) + a conversa de exemplo.
// Cada item abre o chat (/conversa), que continua igual.
export default function Page() {
  return (
    <>
      <Cabecalho />
      <main id="conteudo" className="flex-1">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 pb-16 pt-6 sm:px-6 sm:pt-10">
          <TopoConversas />
          <div className="max-w-3xl">
            <Suspense fallback={<ListaConversasEsqueleto />}>
              <Lista />
            </Suspense>
          </div>
        </div>
      </main>
      {/* Espaço para a barra inferior do celular não cobrir o fim da página */}
      <div className="h-20 lg:hidden" aria-hidden />
      <NavTurista />
    </>
  );
}

async function Lista() {
  // A vitrine completa a ilustração e o título de cada conversa no idioma escolhido
  const { itens } = await listarVitrine();
  return <ListaConversas itens={itens} />;
}
