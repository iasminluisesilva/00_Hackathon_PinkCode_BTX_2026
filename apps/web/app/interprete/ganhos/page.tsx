import type { Metadata } from "next";
import { Suspense } from "react";
import { Carregando, ErroCarregar } from "@/components/guardia/Estados";
import { NaoEncontrada, SemId } from "@/components/interprete/Estados";
import { GanhosInterprete } from "@/components/interprete/Ganhos";
import { CLASSE_MAIN } from "@/components/interprete/util";
import { carregarInterprete } from "@/lib/interpretes";
import { relancarCorte } from "@/lib/prerender";

export const metadata: Metadata = { title: "Meus ganhos" };

// I5 · Meus ganhos   /interprete/ganhos?interprete=<id>
export default function Page({ searchParams }: PageProps<"/interprete/ganhos">) {
  return (
    <main id="conteudo" className={CLASSE_MAIN}>
      <Suspense fallback={<Carregando />}>
        <Conteudo searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Conteudo({ searchParams }: { searchParams: PageProps<"/interprete/ganhos">["searchParams"] }) {
  const v = (await searchParams).interprete;
  const id = Array.isArray(v) ? v[0] : v;
  if (!id) return <SemId />;
  let dados;
  try {
    dados = await carregarInterprete(id);
  } catch (e) {
    relancarCorte(e);
    console.error("ganhos:", e);
    return <ErroCarregar />;
  }
  if (!dados) return <NaoEncontrada />;
  return <GanhosInterprete dados={dados} agora={new Date()} />;
}
