import { ErroApi, lerJson, tratar } from "@/lib/api";
import { faltaMigracao, idValido } from "@/lib/interpretes";
import { checar, db } from "@/lib/supabase";

// I3 e I4 · A intérprete aceita uma vaga ou devolve a que tinha aceitado.
//
// POST /api/vagas/<id>   { acao: "aceitar" | "desistir", interprete_id: uuid }
//   → { vaga: { id, status, interprete_id } }
// aceitar:  só funciona se a vaga ainda estiver "aberta": a primeira que aceitar fica com ela (409 para as outras).
// desistir: a vaga volta para o mural ("aberta", sem intérprete) e a equipe é avisada (por enquanto, no log).
//
// Sem login (demo): quem tem o id da intérprete age por ela. Na versão final, conferir a intérprete logada.

type Corpo = { acao?: unknown; interprete_id?: unknown };

export async function POST(req: Request, ctx: RouteContext<"/api/vagas/[id]">) {
  return tratar(async () => {
    const { id } = await ctx.params;
    if (!idValido(id)) throw new ErroApi(400, "id da vaga inválido");
    const corpo = await lerJson<Corpo>(req);
    const acao = corpo?.acao;
    const interpreteId = typeof corpo?.interprete_id === "string" ? corpo.interprete_id : null;
    if (acao !== "aceitar" && acao !== "desistir") throw new ErroApi(400, "acao deve ser 'aceitar' ou 'desistir'");
    if (!idValido(interpreteId)) throw new ErroApi(400, "Mande interprete_id");

    const rEla = await db().from("interpretes").select("id, nome, idiomas, verificada, ativa").eq("id", interpreteId).maybeSingle();
    if (faltaMigracao(rEla.error)) {
      throw new ErroApi(503, "As vagas ainda não estão no banco (equipe: rodar database/migracao_interpretes.sql).");
    }
    const ela = checar(rEla, "intérprete") as { id: string; nome: string; idiomas: string[]; verificada: boolean; ativa: boolean } | null;
    if (!ela) throw new ErroApi(404, "Intérprete não encontrada");

    const vaga = checar(
      await db().from("vagas_interprete").select("id, idioma, status, interprete_id, pedido_id").eq("id", id).maybeSingle(),
      "buscar vaga",
    ) as { id: string; idioma: string; status: string; interprete_id: string | null; pedido_id: string } | null;
    if (!vaga) throw new ErroApi(404, "Vaga não encontrada");

    if (acao === "aceitar") {
      if (!ela.verificada || !ela.ativa) throw new ErroApi(403, "O seu cadastro ainda está sendo verificado pela equipe.");
      if (!ela.idiomas?.includes(vaga.idioma)) throw new ErroApi(403, "Esta vaga é de outro idioma.");
      // Só muda se ainda estiver aberta: duas aceitando ao mesmo tempo, só a primeira consegue
      const linha = checar(
        await db()
          .from("vagas_interprete")
          .update({ status: "preenchida", interprete_id: ela.id, preenchida_em: new Date().toISOString() })
          .eq("id", id)
          .eq("status", "aberta")
          .select("id, status, interprete_id")
          .maybeSingle(),
        "aceitar vaga",
      );
      if (!linha) throw new ErroApi(409, "Outra intérprete aceitou esta vaga antes de você.");
      return Response.json({ vaga: linha });
    }

    // desistir: só a dona da vaga
    if (vaga.status !== "preenchida" || vaga.interprete_id !== ela.id) {
      throw new ErroApi(409, "Esta vaga não está com você.");
    }
    const linha = checar(
      await db()
        .from("vagas_interprete")
        .update({ status: "aberta", interprete_id: null, preenchida_em: null, aberta_em: new Date().toISOString() })
        .eq("id", id)
        .eq("interprete_id", ela.id)
        .select("id, status, interprete_id")
        .maybeSingle(),
      "devolver vaga",
    );
    if (!linha) throw new ErroApi(409, "A vaga mudou enquanto você mexia. Atualize a página.");
    // Aviso para a equipe (na versão final: WhatsApp da equipe)
    console.warn(`vaga devolvida: ${id} (pedido ${vaga.pedido_id}) por ${ela.nome}`);
    return Response.json({ vaga: linha });
  });
}
