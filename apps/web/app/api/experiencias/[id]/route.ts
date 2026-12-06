import { ErroApi, lerJson, tratar } from "@/lib/api";
import { traduzirFicha } from "@/lib/ia";
import { checar, db } from "@/lib/supabase";

export const maxDuration = 60;

// A4: pausar/publicar ou editar. Texto em português alterado é traduzido de novo.
// Corpo: { publicada?, preco_pessoa?, duracao_min?, min_pessoas?, max_pessoas?, titulo_pt?, descricao_pt?, dias_horarios_pt?, local_desc_pt? }
const NUMEROS = ["preco_pessoa", "duracao_min", "min_pessoas", "max_pessoas"] as const;
const TEXTOS = ["titulo", "descricao", "dias_horarios", "local_desc"] as const;

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  return tratar(async () => {
    const { id } = await params;
    const corpo = await lerJson<Record<string, unknown>>(req);
    const mudancas: Record<string, unknown> = {};

    if (typeof corpo.publicada === "boolean") mudancas.publicada = corpo.publicada;
    for (const c of NUMEROS) if (c in corpo) mudancas[c] = corpo[c];

    const textos: Partial<Record<(typeof TEXTOS)[number], string>> = {};
    for (const c of TEXTOS) {
      const v = corpo[`${c}_pt`];
      if (typeof v === "string") textos[c] = v;
    }
    if (Object.keys(textos).length) {
      const { en, es } = await traduzirFicha(textos);
      for (const c of Object.keys(textos) as (typeof TEXTOS)[number][]) {
        mudancas[`${c}_pt`] = textos[c];
        mudancas[`${c}_en`] = en[c];
        mudancas[`${c}_es`] = es[c];
      }
    }
    if (!Object.keys(mudancas).length) throw new ErroApi(400, "Nada para mudar");

    const r = await db().from("experiencias").update(mudancas).eq("id", id).select("*").maybeSingle();
    const exp = checar(r, "editar experiência");
    if (!exp) throw new ErroApi(404, "Experiência não encontrada");
    return Response.json({ experiencia: exp });
  });
}
