import { AvisoPagina } from "@/components/Aviso";
import { Cabecalho } from "@/components/Cabecalho";

export default function NaoEncontrada() {
  return (
    <>
      <Cabecalho />
      <main id="conteudo" className="flex flex-1">
        <AvisoPagina tipo="nao-encontrada" />
      </main>
    </>
  );
}
