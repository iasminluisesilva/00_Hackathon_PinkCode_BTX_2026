import { ErroApi, lerJson, tratar } from "@/lib/api";
import { AVISO_MIGRACAO, codigoValido, colunaInexistente } from "@/lib/painel";
import { checar, db } from "@/lib/supabase";
import { EMPREENDEDORA, type Empreendedora } from "@/lib/tipos";

// E8 · Perfil da guardiã. Uma mudança por vez:
//
// PATCH /api/guardia/<codigo>   { se_ve_empreendedora: "sim" | "mais_ou_menos" | "ainda_nao" }
//   → { salvo: true } · ou { salvo: false, aviso } se o banco ainda não tem a coluna
//     (database/migracao_telas.sql não rodou): a tela avisa em vez de quebrar.
//
// PATCH /api/guardia/<codigo>   { autorizou_publicacao: false }   ("Apagar minha história")
//   → { salvo: true }. Tira a história e as experiências do ar sem apagar de vez: volta ao
//     publicar de novo pelo /conte. Perfil de exemplo da demo (exemplo = true) não sai: 403.
//
// Sem login (demo): qualquer pessoa com o código consegue mudar. Na versão final, só a própria
// guardiã logada.

type Corpo = { se_ve_empreendedora?: unknown; autorizou_publicacao?: unknown };
const CAMPOS = ["se_ve_empreendedora", "autorizou_publicacao"];

export async function PATCH(req: Request, ctx: RouteContext<"/api/guardia/[codigo]">) {
  return tratar(async () => {
    const { codigo } = await ctx.params;
    if (!codigoValido(codigo)) throw new ErroApi(400, "código inválido");

    const corpo = await lerJson<Corpo>(req);
    if (!corpo || typeof corpo !== "object" || Array.isArray(corpo)) throw new ErroApi(400, "Mande um objeto JSON");
    const chaves = Object.keys(corpo);
    const extras = chaves.filter((k) => !CAMPOS.includes(k));
    if (extras.length) throw new ErroApi(400, `Campos não aceitos: ${extras.join(", ")}`);
    if (chaves.length !== 1) throw new ErroApi(400, "Mande uma mudança por vez: se_ve_empreendedora ou autorizou_publicacao");

    const a = checar(
      await db().from("anfitrias").select("id, exemplo").eq("codigo", codigo).maybeSingle(),
      "empreendedora pelo código",
    ) as { id: string; exemplo: boolean | null } | null;
    if (!a) throw new ErroApi(404, "Empreendedora não encontrada");

    if ("autorizou_publicacao" in corpo) {
      // Só tira do ar: pôr de volta é publicar de novo (com a autorização dela, no /conte)
      if (corpo.autorizou_publicacao !== false) throw new ErroApi(400, "autorizou_publicacao só aceita false");
      if (a.exemplo !== false) throw new ErroApi(403, "Este é um perfil de demonstração e não pode ser apagado.");
      checar(
        await db().from("anfitrias").update({ autorizou_publicacao: false }).eq("id", a.id).select("id").single(),
        "tirar a história do ar",
      );
      return Response.json({ salvo: true });
    }

    const resposta = corpo.se_ve_empreendedora as Empreendedora;
    if (!EMPREENDEDORA.includes(resposta)) {
      throw new ErroApi(400, "se_ve_empreendedora deve ser 'sim', 'mais_ou_menos' ou 'ainda_nao'");
    }
    const r = await db().from("anfitrias").update({ se_ve_empreendedora: resposta }).eq("id", a.id).select("id").single();
    if (r.error && colunaInexistente(r.error)) return Response.json({ salvo: false, aviso: AVISO_MIGRACAO });
    checar(r, "guardar a resposta");
    return Response.json({ salvo: true });
  });
}
