import type { Metadata } from "next";
import { Suspense } from "react";
import { Carregando, ErroCarregar, NaoEncontrada, SemCodigo } from "@/components/guardia/Estados";
import { ListaPedidos } from "@/components/guardia/ListaPedidos";
import { CLASSE_MAIN, abaDaUrl } from "@/components/guardia/util";
import { carregarGuardia, codigoDaUrl } from "@/lib/painel";
import { relancarCorte } from "@/lib/prerender";

export const metadata: Metadata = { title: "Pedidos" };

// E6 · Pedidos   /guardia/pedidos?codigo=012&aba=novos|aceitos|realizados
export default function Page({ searchParams }: PageProps<"/guardia/pedidos">) {
  return (
    <main id="conteudo" className={CLASSE_MAIN}>
      <Suspense fallback={<Carregando />}>
        <Conteudo searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Conteudo({ searchParams }: { searchParams: PageProps<"/guardia/pedidos">["searchParams"] }) {
  const codigo = await codigoDaUrl(searchParams);
  if (!codigo) return <SemCodigo />;
  const aba = abaDaUrl((await searchParams).aba);
  let dados;
  try {
    dados = await carregarGuardia(codigo);
  } catch (e) {
    relancarCorte(e);
    console.error("pedidos:", e);
    return <ErroCarregar />;
  }
  if (!dados) return <NaoEncontrada />;
  return <ListaPedidos dados={dados} aba={aba} />;
}
