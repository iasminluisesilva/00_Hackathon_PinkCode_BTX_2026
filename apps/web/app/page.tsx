import { Suspense } from "react";
import { Cabecalho } from "@/components/Cabecalho";
import { Explorar, ExplorarEsqueleto } from "@/components/explorar/Explorar";
import { NavTurista } from "@/components/NavTurista";
import { FaixaParceiro } from "@/components/Parceiro";
import { ComoFunciona, FatoPreco, Hero } from "@/components/Hero";
import { ChamadaAnfitria, Rodape } from "@/components/Rodape";
import { listarVitrine } from "@/lib/vitrine";

// T1 · Explorar (lista), com T2 Filtros e T3 Mapa
export default function Home() {
  return (
    <>
      <Cabecalho />
      <main id="conteudo" className="flex-1">
        <FaixaParceiro />
        <Hero
          aPartirDe={
            <Suspense fallback={null}>
              <APartirDe />
            </Suspense>
          }
        />
        <div id="vitrine" className="mx-auto flex max-w-6xl scroll-mt-20 flex-col gap-16 px-4 pb-10 pt-14 sm:px-6">
          <Suspense fallback={<ExplorarEsqueleto />}>
            <ListaExplorar />
          </Suspense>
          <ComoFunciona />
          <ChamadaAnfitria />
        </div>
      </main>
      <Rodape />
      {/* Espaço para a barra inferior do celular não cobrir o fim da página */}
      <div className="h-20 lg:hidden" aria-hidden />
      <NavTurista />
    </>
  );
}

// "A partir de R$ X por pessoa" no topo: o menor preço entre as experiências no ar
async function APartirDe() {
  const { itens } = await listarVitrine();
  const precos = itens.map((i) => i.preco_pessoa).filter((p): p is number => typeof p === "number" && p > 0);
  return precos.length ? <FatoPreco valor={Math.min(...precos)} /> : null;
}

async function ListaExplorar() {
  // Todos os perfis da demo são fictícios (regra do time); a view vitrine ainda não expõe "exemplo"
  const { itens } = await listarVitrine();
  return <Explorar itens={itens} demo={itens.length > 0} />;
}
