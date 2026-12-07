import type { Metadata } from "next";
import { Suspense } from "react";
import { Carregando, ErroCarregar, NaoEncontrada, SemCodigo } from "@/components/guardia/Estados";
import { Experiencias } from "@/components/guardia/Experiencias";
import { CLASSE_MAIN } from "@/components/guardia/util";
import { carregarGuardia, codigoDaUrl } from "@/lib/painel";
import { relancarCorte } from "@/lib/prerender";

export const metadata: Metadata = { title: "Minhas experiências" };

// E7 · Minhas experiências   /guardia/experiencias?codigo=012
export default function Page({ searchParams }: PageProps<"/guardia/experiencias">) {
  return (
    <main id="conteudo" className={CLASSE_MAIN}>
      <Suspense fallback={<Carregando />}>
        <Conteudo searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Conteudo({ searchParams }: { searchParams: PageProps<"/guardia/experiencias">["searchParams"] }) {
  const codigo = await codigoDaUrl(searchParams);
  if (!codigo) return <SemCodigo />;
  let dados;
  try {
    dados = await carregarGuardia(codigo);
  } catch (e) {
    relancarCorte(e);
    console.error("experiências:", e);
    return <ErroCarregar />;
  }
  if (!dados) return <NaoEncontrada />;
  return <Experiencias dados={dados} />;
}
