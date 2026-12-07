import { somarGanhos, type Lancamento } from "@/lib/ganhos";
import type { DadosInterprete, Vaga } from "@/lib/interpretes";
import { NOME_IDIOMA_INTERPRETE } from "@/lib/precos";
import { TelaGanhos } from "../Ganhos";
import { maiuscula, rota } from "./util";

// I5 · Meus ganhos da intérprete: as vagas dela já realizadas e as confirmadas, a receber.
// Ela recebe 100% da taxa dela (a taxa de serviço quem paga é a turista).
export function GanhosInterprete({ dados, agora }: { dados: DadosInterprete; agora: Date }) {
  const { interprete: ela, minhas } = dados;
  const lancamento = (v: Vaga): Lancamento => ({
    id: v.id,
    data: v.data_desejada,
    titulo: v.titulo,
    detalhe: `com ${v.guardia.nome} · ${maiuscula(NOME_IDIOMA_INTERPRETE[v.idioma])}`,
    valor: v.valor,
    href: rota(`/interprete/vagas/${v.id}`, ela.id),
  });

  const ganhos = somarGanhos(
    minhas.filter((v) => v.pedido_status === "realizado").map(lancamento),
    minhas.filter((v) => !["realizado", "cancelado", "recusado"].includes(v.pedido_status)).map(lancamento),
    agora,
  );

  return (
    <TelaGanhos
      ganhos={ganhos}
      demo={dados.origem === "demo"}
      textos={{
        aReceber: "a receber pelas vagas confirmadas",
        unidade: ["trabalho", "trabalhos"],
        vazio: "Seus ganhos aparecem aqui depois do seu primeiro trabalho.",
        acaoVazia: { rotulo: "Ver vagas", href: rota("/interprete/vagas", ela.id) },
      }}
    />
  );
}
