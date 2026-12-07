import type { Metadata } from "next";
import { Suspense } from "react";
import { Carregando, ErroCarregar } from "@/components/guardia/Estados";
import { NaoEncontrada, SemId } from "@/components/interprete/Estados";
import { VagaDetalhe } from "@/components/interprete/VagaDetalhe";
import { CLASSE_MAIN } from "@/components/interprete/util";
import { carregarVaga } from "@/lib/interpretes";
import { relancarCorte } from "@/lib/prerender";

export const metadata: Metadata = { title: "Vaga" };

// I3 · Detalhe da vaga   /interprete/vagas/<id>?interprete=<id>
export default function Page({ params, searchParams }: PageProps<"/interprete/vagas/[id]">) {
  return (
    <main id="conteudo" className={CLASSE_MAIN}>
      <Suspense fallback={<Carregando />}>
        <Conteudo params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Conteudo({
  params,
  searchParams,
}: Pick<PageProps<"/interprete/vagas/[id]">, "params" | "searchParams">) {
  const v = (await searchParams).interprete;
  const interprete = Array.isArray(v) ? v[0] : v;
  if (!interprete) return <SemId />;
  const { id } = await params;
  let r;
  try {
    r = await carregarVaga(interprete, decodeURIComponent(id));
  } catch (e) {
    relancarCorte(e);
    console.error("vaga:", e);
    return <ErroCarregar />;
  }
  if (!r) return <NaoEncontrada />;
  if (!r.vaga) return <NaoEncontrada oQue="vaga" />;
  return <VagaDetalhe key={r.vaga.id} dados={r.dados} vaga={r.vaga} />;
}
