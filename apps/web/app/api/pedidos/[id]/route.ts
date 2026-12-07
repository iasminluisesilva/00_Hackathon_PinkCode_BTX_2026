import { ErroApi, lerJson, tratar } from "@/lib/api";
import { faltaMigracao } from "@/lib/interpretes";
import { uuidValido } from "@/lib/painel";
import { ANTECEDENCIA_HORAS, idiomaInterprete } from "@/lib/precos";
import { checar, db } from "@/lib/supabase";
import type { StatusPedido } from "@/lib/tipos";

// E6 · A guardiã aceita, recusa ou marca o pedido como realizado.
//
// PATCH /api/pedidos/<id>   { status: "aceito" | "recusado" | "realizado", valor_total?: número ≥ 0 }
//   → { pedido: { id, status, valor_total } }
// Caminhos possíveis: novo → aceito | recusado · aceito → realizado (409 nos outros).
// valor_total só vai com "realizado" (é o que ela recebeu: entra na renda do painel e no impacto).
// Sem valor_total, usa a sugestão: o valor da experiência gravado no pedido ou preço por pessoa × pessoas.
// Aceitar um pedido com intérprete abre a vaga no mural das intérpretes (vagas_interprete).
//
// Sem login (demo): qualquer pessoa com o id do pedido consegue mudar o status. Na versão final,
// conferir que a guardiã logada é dona da experiência do pedido antes de mudar.

type Corpo = { status?: unknown; valor_total?: unknown };

const TRANSICOES: Record<StatusPedido, StatusPedido[]> = {
  novo: ["aceito", "recusado"],
  aceito: ["realizado"],
  recusado: [],
  realizado: [],
};
const VALOR_MAXIMO = 99_999_999.99; // numeric(10,2)
const CAMPOS = new Set(["status", "valor_total"]);

// Lido com "*": as colunas da intérprete (database/migracao_interpretes.sql) podem ainda não existir
type Linha = {
  id: string;
  status: StatusPedido | null;
  pessoas: number | null;
  data_desejada?: string | null;
  interprete_idioma?: string | null;
  valor_interprete?: number | string | null;
  valor_experiencia?: number | string | null;
  experiencia: { preco_pessoa: number | string | null } | null;
};

export async function PATCH(req: Request, ctx: RouteContext<"/api/pedidos/[id]">) {
  return tratar(async () => {
    const { id } = await ctx.params;
    if (!uuidValido(id)) throw new ErroApi(400, "id do pedido inválido");

    const corpo = await lerJson<Corpo>(req);
    if (!corpo || typeof corpo !== "object" || Array.isArray(corpo)) {
      throw new ErroApi(400, "Mande { status, valor_total? }");
    }
    const extras = Object.keys(corpo).filter((k) => !CAMPOS.has(k));
    if (extras.length) throw new ErroApi(400, `Campos não aceitos: ${extras.join(", ")}. Mande só status e valor_total`);

    const status = corpo.status;
    if (status !== "aceito" && status !== "recusado" && status !== "realizado") {
      throw new ErroApi(400, "status deve ser 'aceito', 'recusado' ou 'realizado'");
    }

    let valor: number | null = null;
    if (corpo.valor_total !== undefined && corpo.valor_total !== null) {
      if (status !== "realizado") throw new ErroApi(400, "valor_total só vai junto com status 'realizado'");
      const v = corpo.valor_total;
      if (typeof v !== "number" || !Number.isFinite(v) || v < 0 || v > VALOR_MAXIMO) {
        throw new ErroApi(400, "valor_total deve ser um número maior ou igual a 0");
      }
      valor = Math.round(v * 100) / 100;
    }

    const atual = checar(
      await db()
        .from("pedidos")
        .select("*, experiencia:experiencias(preco_pessoa)")
        .eq("id", id)
        .maybeSingle(),
      "buscar pedido",
    ) as Linha | null;
    if (!atual) throw new ErroApi(404, "Pedido não encontrado");

    const de: StatusPedido = atual.status ?? "novo";
    if (!TRANSICOES[de]?.includes(status)) {
      throw new ErroApi(409, `O pedido está '${de}': não dá para mudar para '${status}'`);
    }

    const mudanca: { status: StatusPedido; valor_total?: number | null } = { status };
    if (status === "realizado") {
      const preco = Number(atual.experiencia?.preco_pessoa);
      const gravado = Number(atual.valor_experiencia);
      const sugestao =
        gravado > 0 ? gravado : preco > 0 && atual.pessoas ? Math.round(preco * atual.pessoas * 100) / 100 : null;
      mudanca.valor_total = valor ?? sugestao;
    }

    // Só muda se o status ainda for o lido agora (outra aba pode ter mudado no meio)
    let consulta = db().from("pedidos").update(mudanca).eq("id", id);
    consulta = atual.status === null ? consulta.is("status", null) : consulta.eq("status", atual.status);
    const linha = checar(await consulta.select("id, status, valor_total").maybeSingle(), "mudar status do pedido") as {
      id: string;
      status: StatusPedido;
      valor_total: number | string | null;
    } | null;
    if (!linha) throw new ErroApi(409, "O pedido mudou enquanto você mexia. Atualize a página.");

    if (status === "aceito") await abrirVaga(atual);

    return Response.json({
      pedido: {
        id: linha.id,
        status: linha.status,
        valor_total: linha.valor_total === null ? null : Number(linha.valor_total),
      },
    });
  });
}

// Pedido com intérprete: ao aceitar, a vaga entra no mural (uma por pedido). A vaga expira 48h
// antes da data; sem data combinada, fica aberta até alguém aceitar.
async function abrirVaga(p: Linha) {
  const idioma = idiomaInterprete(p.interprete_idioma);
  const valor = Number(p.valor_interprete);
  if (!idioma || !(valor > 0)) return;
  const expira = p.data_desejada
    ? new Date(new Date(`${p.data_desejada}T09:00:00-03:00`).getTime() - ANTECEDENCIA_HORAS * 3600_000).toISOString()
    : null;
  const ja = await db().from("vagas_interprete").select("id").eq("pedido_id", p.id).limit(1);
  if (faltaMigracao(ja.error)) return; // migração não rodou: o pedido não tem intérprete gravada mesmo
  if (checar(ja, "vaga do pedido")?.length) return;
  checar(
    await db().from("vagas_interprete").insert({ pedido_id: p.id, idioma, valor, expira_em: expira }),
    "abrir vaga de intérprete",
  );
}
