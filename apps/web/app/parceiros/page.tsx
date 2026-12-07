import type { Metadata } from "next";
import { Cabecalho } from "@/components/Cabecalho";
import { PaginaParceiros } from "@/components/parceiros/PaginaParceiros";
import { Rodape } from "@/components/Rodape";

export const metadata: Metadata = { title: "Para hotéis, hostels e Airbnb" };

// P · Parceiros: divulgar com QR (grátis, 5% de comissão) ou contratar uma guardiã para um evento.
// Regras em docs/PARCEIROS.md
export default function Page() {
  return (
    <>
      <Cabecalho />
      <main id="conteudo" className="flex-1">
        <PaginaParceiros />
      </main>
      <Rodape />
    </>
  );
}
