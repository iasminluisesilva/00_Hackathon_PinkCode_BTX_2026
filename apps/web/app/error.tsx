"use client";

import { useEffect } from "react";
import { AvisoPagina } from "@/components/Aviso";
import { Cabecalho } from "@/components/Cabecalho";

export default function Erro({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <>
      <Cabecalho />
      <main id="conteudo" className="flex flex-1">
        <AvisoPagina tipo="erro" tentar={retry} />
      </main>
    </>
  );
}
