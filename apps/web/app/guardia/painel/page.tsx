import type { Metadata } from "next";
import { Suspense } from "react";
import { Carregando, ErroCarregar, NaoEncontrada, SemCodigo } from "@/components/guardia/Estados";
import { Painel } from "@/components/guardia/Painel";
import { CLASSE_MAIN } from "@/components/guardia/util";
import { carregarGuardia, codigoDaUrl, resumir } from "@/lib/painel";
import { relancarCorte } from "@/lib/prerender";

export const metadata: Metadata = { title: "Meu painel" };

// E5 · Meu painel   /guardia/painel?codigo=012
export default function Page({ searchParams }: PageProps<"/guardia/painel">) {
  return (
    <main id="conteudo" className={CLASSE_MAIN}>
      <Suspense fallback={<Carregando />}>
        <Conteudo searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Conteudo({ searchParams }: { searchParams: PageProps<"/guardia/painel">["searchParams"] }) {
  const codigo = await codigoDaUrl(searchParams);
  if (!codigo) return <SemCodigo />;
  let dados;
  try {
    dados = await carregarGuardia(codigo);
  } catch (e) {
    relancarCorte(e);
    console.error("painel:", e);
    return <ErroCarregar />;
  }
  if (!dados) return <NaoEncontrada />;
  return <Painel dados={dados} resumo={resumir(dados)} />;
}
