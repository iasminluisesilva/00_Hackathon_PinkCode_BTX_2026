import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Cabecalho } from "@/components/Cabecalho";
import { Conversa, ConversaEsqueleto } from "@/components/conversa/Conversa";
import { buscarAnfitria } from "@/lib/vitrine";

export const metadata: Metadata = { title: "Conversa" };

// T6 · Conversa no app (a turista; a anfitriã responde pelo painel, em /guardia/pedidos)
//   /conversa                → conversa de exemplo da Sofía com a Dona Cida (seed)
//   /conversa?codigo=012     → turista começa uma conversa com ela (depois do T5). O nome, as
//                              pessoas, a data, as necessidades e a mensagem pronta do pedido rápido
//                              vêm pelo sessionStorage da aba (lib/conversas-locais.ts), não pela URL.
//   /conversa?pedido=<id>    → uma conversa já aberta (lista em /conversas)
export default function Page({ searchParams }: PageProps<"/conversa">) {
  return (
    <>
      <Cabecalho />
      <main id="conteudo" className="flex-1">
        <Suspense fallback={<ConversaEsqueleto />}>
          <Conteudo searchParams={searchParams} />
        </Suspense>
      </main>
    </>
  );
}

const primeiro = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v[0] : v)?.trim() || undefined;

async function Conteudo({
  searchParams,
}: {
  searchParams: PageProps<"/conversa">["searchParams"];
}) {
  const p = await searchParams;
  const pedido = primeiro(p.pedido);
  const codigo = primeiro(p.codigo);
  if (pedido) return <Conversa inicio={{ tipo: "pedido", id: pedido }} />;
  if (codigo) {
    const item = await buscarAnfitria(codigo);
    if (!item) notFound();
    return <Conversa inicio={{ tipo: "nova", item }} />;
  }
  return <Conversa inicio={{ tipo: "demo" }} />;
}
