import { Suspense } from "react";
import { Cabecalho } from "@/components/Cabecalho";
import { ComoFunciona, Hero } from "@/components/Hero";
import { ChamadaAnfitria, Rodape } from "@/components/Rodape";
import { Vitrine, VitrineEsqueleto } from "@/components/Vitrine";
import { listarVitrine } from "@/lib/vitrine";

// T1 · Vitrine
export default function Home() {
  return (
    <>
      <Cabecalho />
      <main id="conteudo" className="flex-1">
        <Hero />
        <div id="vitrine" className="mx-auto flex max-w-6xl scroll-mt-20 flex-col gap-16 px-4 pb-20 pt-14 sm:px-6">
          <Suspense fallback={<VitrineEsqueleto />}>
            <ListaVitrine />
          </Suspense>
          <ComoFunciona />
          <ChamadaAnfitria />
        </div>
      </main>
      <Rodape />
    </>
  );
}

async function ListaVitrine() {
  // Todos os perfis da demo são fictícios (regra do time); a view vitrine ainda não expõe "exemplo"
  const { itens } = await listarVitrine();
  return <Vitrine itens={itens} demo={itens.length > 0} />;
}
