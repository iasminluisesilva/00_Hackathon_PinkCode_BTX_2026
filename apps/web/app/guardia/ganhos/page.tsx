import type { Metadata } from "next";
import { Suspense } from "react";
import { Carregando, ErroCarregar, NaoEncontrada, SemCodigo } from "@/components/guardia/Estados";
import { GanhosGuardia } from "@/components/guardia/Ganhos";
import { CLASSE_MAIN } from "@/components/guardia/util";
import { carregarGuardia, codigoDaUrl } from "@/lib/painel";
import { relancarCorte } from "@/lib/prerender";

export const metadata: Metadata = { title: "Meus ganhos" };

// E9 · Meus ganhos   /guardia/ganhos?codigo=012
export default function Page({ searchParams }: PageProps<"/guardia/ganhos">) {
  return (
    <main id="conteudo" className={CLASSE_MAIN}>
      <Suspense fallback={<Carregando />}>
        <Conteudo searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Conteudo({ searchParams }: { searchParams: PageProps<"/guardia/ganhos">["searchParams"] }) {
  const codigo = await codigoDaUrl(searchParams);
  if (!codigo) return <SemCodigo />;
  let dados;
  try {
    dados = await carregarGuardia(codigo);
  } catch (e) {
    relancarCorte(e);
    console.error("ganhos:", e);
    return <ErroCarregar />;
  }
  if (!dados) return <NaoEncontrada />;
  return <GanhosGuardia dados={dados} agora={new Date()} />;
}
