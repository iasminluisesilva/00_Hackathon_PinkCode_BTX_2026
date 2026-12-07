import type { Metadata } from "next";
import { Suspense } from "react";
import { Cabecalho } from "@/components/Cabecalho";
import { NavTurista } from "@/components/NavTurista";
import { ListaSalvas, ListaSalvasEsqueleto, TopoSalvas } from "@/components/salvas/Salvas";
import { listarVitrine } from "@/lib/vitrine";

export const metadata: Metadata = { title: "Salvas" };

// T7 · Salvas: as experiências marcadas com ♡, guardadas no próprio navegador (sem login)
export default function Page() {
  return (
    <>
      <Cabecalho />
      <main id="conteudo" className="flex-1">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 pb-16 pt-6 sm:px-6 sm:pt-10">
          <TopoSalvas />
          <Suspense fallback={<ListaSalvasEsqueleto />}>
            <Lista />
          </Suspense>
        </div>
      </main>
      {/* Espaço para a barra inferior do celular não cobrir o fim da página */}
      <div className="h-20 lg:hidden" aria-hidden />
      <NavTurista />
    </>
  );
}

async function Lista() {
  const { itens } = await listarVitrine();
  return <ListaSalvas itens={itens} />;
}
