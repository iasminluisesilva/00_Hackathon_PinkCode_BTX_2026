import type { Metadata } from "next";
import { Suspense } from "react";
import { Cabecalho } from "@/components/Cabecalho";
import { PainelImpacto, PainelImpactoEsqueleto } from "@/components/Impacto";
import { ChamadaAnfitria, Rodape } from "@/components/Rodape";
import { lerImpacto } from "@/lib/impacto";
import { listarVitrine } from "@/lib/vitrine";

export const metadata: Metadata = { title: "Impacto" };

// P1 · Impacto
export default function Page() {
  return (
    <>
      <Cabecalho />
      <main id="conteudo" className="flex-1">
        <Suspense fallback={<PainelImpactoEsqueleto />}>
          <Conteudo />
        </Suspense>
        <div className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
          <ChamadaAnfitria />
        </div>
      </main>
      <Rodape />
    </>
  );
}

async function Conteudo() {
  const [numeros, { itens }] = await Promise.all([lerImpacto(), listarVitrine()]);
  return <PainelImpacto numeros={numeros} mulheres={itens} />;
}
