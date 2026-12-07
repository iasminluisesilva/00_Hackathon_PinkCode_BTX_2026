import { ErroApi, lerJson, tratar } from "@/lib/api";
import { uuidValido } from "@/lib/painel";
import { checar, db } from "@/lib/supabase";

// E7 · A guardiã pausa a experiência ou põe de volta no ar.
//
// PATCH /api/experiencias/<id>   { publicada: boolean }
//   → { experiencia: { id, publicada } }
//
// Sem login (demo): qualquer pessoa com o id da experiência consegue pausar. Na versão final,
// conferir que a guardiã logada é dona da experiência antes de mudar.

export async function PATCH(req: Request, ctx: RouteContext<"/api/experiencias/[id]">) {
  return tratar(async () => {
    const { id } = await ctx.params;
    if (!uuidValido(id)) throw new ErroApi(400, "id da experiência inválido");

    const corpo = await lerJson<{ publicada?: unknown }>(req);
    if (!corpo || typeof corpo !== "object" || Array.isArray(corpo)) throw new ErroApi(400, "Mande { publicada: true | false }");
    const extras = Object.keys(corpo).filter((k) => k !== "publicada");
    if (extras.length) throw new ErroApi(400, `Campos não aceitos: ${extras.join(", ")}. Mande só publicada`);
    if (typeof corpo.publicada !== "boolean") throw new ErroApi(400, "publicada deve ser true ou false");

    const linha = checar(
      await db()
        .from("experiencias")
        .update({ publicada: corpo.publicada })
        .eq("id", id)
        .select("id, publicada")
        .maybeSingle(),
      "pausar ou publicar experiência",
    ) as { id: string; publicada: boolean } | null;
    if (!linha) throw new ErroApi(404, "Experiência não encontrada");

    return Response.json({ experiencia: { id: linha.id, publicada: linha.publicada !== false } });
  });
}
