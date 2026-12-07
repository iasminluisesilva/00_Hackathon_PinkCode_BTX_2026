import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ConversaPitch, PitchEsqueleto } from "@/components/conversa/ConversaPitch";
import { buscarAnfitria } from "@/lib/vitrine";

export const metadata: Metadata = { title: "Pitch: conversa traduzida" };

// Modo pitch: a conversa simulada (plano B) em dois celulares com cara de WhatsApp, lado a lado
//   /pitch                → conversa de exemplo da Sofía com a Dona Cida (seed)
//   /pitch?codigo=012     → conversa nova com ela, do zero (a 1ª mensagem da turista abre o pedido)
//   /pitch?pedido=<id>    → uma conversa já aberta
export default function Page({ searchParams }: PageProps<"/pitch">) {
  return (
    <Suspense fallback={<PitchEsqueleto />}>
      <Conteudo searchParams={searchParams} />
    </Suspense>
  );
}

const primeiro = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v[0] : v)?.trim() || undefined;

async function Conteudo({
  searchParams,
}: {
  searchParams: PageProps<"/pitch">["searchParams"];
}) {
  const p = await searchParams;
  const pedido = primeiro(p.pedido);
  const codigo = primeiro(p.codigo);
  if (pedido) return <ConversaPitch key={`pedido-${pedido}`} inicio={{ tipo: "pedido", id: pedido }} />;
  if (codigo) {
    const item = await buscarAnfitria(codigo);
    if (!item) notFound();
    return <ConversaPitch key={`nova-${codigo}`} inicio={{ tipo: "nova", item }} />;
  }
  return <ConversaPitch key="demo" inicio={{ tipo: "demo" }} />;
}
