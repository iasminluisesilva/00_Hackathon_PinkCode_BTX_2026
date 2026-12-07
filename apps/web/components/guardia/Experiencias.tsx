import Link from "next/link";
import { Plus } from "lucide-react";
import type { DadosGuardia } from "@/lib/painel";
import { BotaoOuvir } from "../BotaoOuvir";
import { AvisoDemo, Nota } from "./Avisos";
import { CartaoExperiencia } from "./CartaoExperiencia";
import { rota } from "./util";

// E7 · Minhas experiências
export function Experiencias({ dados }: { dados: DadosGuardia }) {
  const { guardia, experiencias, pedidos } = dados;
  const noAr = experiencias.filter((e) => e.publicada).length;

  const leitura = [
    "Minhas experiências.",
    experiencias.length
      ? `Você tem ${experiencias.length === 1 ? "1 experiência" : `${experiencias.length} experiências`}, ${noAr} no ar.`
      : "Você ainda não tem nenhuma experiência.",
    ...experiencias.map((e) => `${e.titulo_pt}: ${e.publicada ? "no ar" : "pausada"}.`),
    "Para criar outra, toque em Nova experiência.",
  ].join(" ");

  return (
    <>
      <header className="flex flex-col gap-4">
        <h1 className="text-balance font-display text-5xl leading-[1.05] text-tinta sm:text-6xl">Minhas experiências</h1>
        <div className="flex flex-wrap gap-3">
          <BotaoOuvir texto={leitura} locale="pt-BR" rotulo="Ouvir" rotuloParar="Parar" />
        </div>
      </header>

      {dados.origem === "demo" && <AvisoDemo />}
      {!guardia.autorizou_publicacao && (
        <Nota tom="ambar">
          A sua história está fora do ar, então as turistas não veem as suas experiências. Para voltar, regrave a sua
          história em <Link href={rota("/guardia/perfil", guardia.codigo)} className="font-bold underline">Perfil</Link>.
        </Nota>
      )}

      {experiencias.length ? (
        <ul className="flex flex-col gap-4">
          {experiencias.map((e) => (
            <CartaoExperiencia
              key={e.id}
              exp={e}
              codigo={guardia.codigo}
              historiaNoAr={guardia.autorizou_publicacao}
              pedidos={pedidos.filter((p) => p.experiencia_id === e.id).length}
            />
          ))}
        </ul>
      ) : (
        <p className="rounded-card bg-tinta/[0.07] px-5 py-4 text-tinta">
          Você ainda não tem nenhuma experiência. Conte o que você sabe fazer e a gente monta uma para você.
        </p>
      )}

      <div className="flex flex-col gap-2">
        <Link href="/conte" className="botao botao-mata botao-grande sm:w-fit">
          <Plus className="size-5" aria-hidden />
          Nova experiência
        </Link>
        <p className="text-base text-tinta-suave">Você responde de novo às perguntas sobre o seu saber, o lugar e o tempo.</p>
      </div>
    </>
  );
}
