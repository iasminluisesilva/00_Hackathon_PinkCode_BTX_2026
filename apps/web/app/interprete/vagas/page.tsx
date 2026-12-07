import type { Metadata } from "next";
import { Suspense } from "react";
import { Carregando, ErroCarregar } from "@/components/guardia/Estados";
import { NaoEncontrada, SemId } from "@/components/interprete/Estados";
import { Mural } from "@/components/interprete/Mural";
import { CLASSE_MAIN } from "@/components/interprete/util";
import { carregarInterprete } from "@/lib/interpretes";
import { relancarCorte } from "@/lib/prerender";

export const metadata: Metadata = { title: "Vagas" };

// I2 · Mural de vagas   /interprete/vagas?interprete=<id>
export default function Page({ searchParams }: PageProps<"/interprete/vagas">) {
  return (
    <main id="conteudo" className={CLASSE_MAIN}>
      <Suspense fallback={<Carregando />}>
        <Conteudo searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Conteudo({ searchParams }: { searchParams: PageProps<"/interprete/vagas">["searchParams"] }) {
  const v = (await searchParams).interprete;
  const id = Array.isArray(v) ? v[0] : v;
  if (!id) return <SemId />;
  let dados;
  try {
    dados = await carregarInterprete(id);
  } catch (e) {
    relancarCorte(e);
    console.error("mural:", e);
    return <ErroCarregar />;
  }
  if (!dados) return <NaoEncontrada />;
  return <Mural dados={dados} />;
}
