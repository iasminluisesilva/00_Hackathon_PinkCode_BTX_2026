import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Cabecalho } from "@/components/Cabecalho";
import { PaginaDela, PaginaDelaEsqueleto } from "@/components/PaginaDela";
import { buscarAnfitria } from "@/lib/vitrine";

// T4 · Experiência (a página dela). O pedido rápido (T5) abre por cima, num painel.
export default function Page({ params }: PageProps<"/ela/[codigo]">) {
  return (
    <>
      <Cabecalho />
      <main id="conteudo" className="flex-1">
        <Suspense fallback={<PaginaDelaEsqueleto />}>
          <Conteudo params={params} />
        </Suspense>
      </main>
    </>
  );
}

async function Conteudo({ params }: { params: Promise<{ codigo: string }> }) {
  const { codigo } = await params;
  const item = await buscarAnfitria(decodeURIComponent(codigo));
  if (!item) notFound();
  // Número da plataforma no WhatsApp. Vazio: o pedido continua no chat do site (/conversa).
  return <PaginaDela item={item} numero={process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? ""} />;
}
