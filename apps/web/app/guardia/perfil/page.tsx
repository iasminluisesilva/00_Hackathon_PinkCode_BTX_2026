import type { Metadata } from "next";
import { Suspense } from "react";
import { Carregando, ErroCarregar, NaoEncontrada, SemCodigo } from "@/components/guardia/Estados";
import { Perfil } from "@/components/guardia/Perfil";
import { CLASSE_MAIN } from "@/components/guardia/util";
import { carregarGuardia, codigoDaUrl, resumir } from "@/lib/painel";
import { relancarCorte } from "@/lib/prerender";

export const metadata: Metadata = { title: "Perfil" };

// E8 · Perfil   /guardia/perfil?codigo=012
export default function Page({ searchParams }: PageProps<"/guardia/perfil">) {
  return (
    <main id="conteudo" className={CLASSE_MAIN}>
      <Suspense fallback={<Carregando />}>
        <Conteudo searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Conteudo({ searchParams }: { searchParams: PageProps<"/guardia/perfil">["searchParams"] }) {
  const codigo = await codigoDaUrl(searchParams);
  if (!codigo) return <SemCodigo />;
  let dados;
  try {
    dados = await carregarGuardia(codigo);
  } catch (e) {
    relancarCorte(e);
    console.error("perfil:", e);
    return <ErroCarregar />;
  }
  if (!dados) return <NaoEncontrada />;
  return <Perfil dados={dados} resumo={resumir(dados)} />;
}
