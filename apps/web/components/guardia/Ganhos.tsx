import { diaEmSalvador, somarGanhos, type Lancamento } from "@/lib/ganhos";
import type { DadosGuardia, PedidoGuardia } from "@/lib/painel";
import { TelaGanhos } from "../Ganhos";
import { nomeTurista } from "./Pedidos";
import { pessoasTexto, reais, rota, valorSugerido } from "./util";

// E9 · Meus ganhos da guardiã: experiências realizadas (o valor que ela marcou) e as aceitas, a receber
export function GanhosGuardia({ dados, agora }: { dados: DadosGuardia; agora: Date }) {
  const codigo = dados.guardia.codigo;

  const lancamento = (p: PedidoGuardia, valor: number | null): Lancamento | null => {
    if (!valor) return null;
    const criado = new Date(p.criado_em);
    return {
      id: p.id,
      data: p.data_desejada ?? (Number.isNaN(criado.getTime()) ? null : diaEmSalvador(criado)),
      titulo: p.titulo,
      detalhe: [nomeTurista(p), pessoasTexto(p.pessoas)].filter(Boolean).join(" · "),
      valor,
      href: rota(`/guardia/pedidos/${p.id}`, codigo),
    };
  };
  const doPedido = (p: PedidoGuardia) => p.valor_experiencia ?? valorSugerido(p.preco_pessoa, p.pessoas);
  const so = (l: (Lancamento | null)[]) => l.filter((x): x is Lancamento => x !== null);

  const ganhos = somarGanhos(
    so(dados.pedidos.filter((p) => p.status === "realizado").map((p) => lancamento(p, p.valor_total ?? doPedido(p)))),
    so(dados.pedidos.filter((p) => p.status === "aceito").map((p) => lancamento(p, doPedido(p)))),
    agora,
  );

  const leitura = [
    "Seus ganhos.",
    ganhos.mes > 0 && `Este mês você recebeu ${reais(ganhos.mes)}.`,
    ganhos.aReceber > 0 && `Vai receber ${reais(ganhos.aReceber)} pelas experiências confirmadas.`,
    ganhos.total > 0 && `Desde o começo, você recebeu ${reais(ganhos.total)}.`,
    ganhos.total === 0 && ganhos.aReceber === 0 && "Ainda não tem nenhuma experiência realizada.",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <TelaGanhos
      ganhos={ganhos}
      demo={dados.origem === "demo"}
      leitura={leitura}
      textos={{
        aReceber: "a receber pelas experiências confirmadas",
        unidade: ["experiência realizada", "experiências realizadas"],
        vazio: "Seus ganhos aparecem aqui quando você marcar uma experiência como realizada.",
        acaoVazia: { rotulo: "Ver meus pedidos", href: rota("/guardia/pedidos", codigo) },
      }}
    />
  );
}
