import type { Metadata } from "next";
import { Suspense } from "react";
import { Carregando, ErroCarregar, NaoEncontrada, SemCodigo } from "@/components/guardia/Estados";
import { PedidoDetalhe } from "@/components/guardia/PedidoDetalhe";
import { CLASSE_MAIN } from "@/components/guardia/util";
import { carregarPedido, codigoDaUrl } from "@/lib/painel";
import { relancarCorte } from "@/lib/prerender";

export const metadata: Metadata = { title: "Pedido" };

// E6 · Pedido e conversa   /guardia/pedidos/<id>?codigo=012
export default function Page({ params, searchParams }: PageProps<"/guardia/pedidos/[id]">) {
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
}: Pick<PageProps<"/guardia/pedidos/[id]">, "params" | "searchParams">) {
  const codigo = await codigoDaUrl(searchParams);
  if (!codigo) return <SemCodigo />;
  const { id } = await params;
  let r;
  try {
    r = await carregarPedido(codigo, decodeURIComponent(id));
  } catch (e) {
    relancarCorte(e);
    console.error("pedido:", e);
    return <ErroCarregar />;
  }
  if (!r) return <NaoEncontrada />;
  // Pedido de outra guardiã (ou que não existe): não mostra
  if (!r.pedido) return <NaoEncontrada oQue="pedido" />;
  return <PedidoDetalhe key={r.pedido.id} pedido={r.pedido} mensagens={r.mensagens} codigo={codigo} />;
}
