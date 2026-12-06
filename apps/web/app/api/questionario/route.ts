import { ErroApi, lerJson, tratar } from "@/lib/api";
import { sugerirExperiencias } from "@/lib/ia";
import { formatarRespostas, type Resposta } from "@/lib/questionario";
import { checarLinha, db, supabaseConfigurado } from "@/lib/supabase";
import { soDigitos, telefoneValido } from "@/lib/telefone";

export const maxDuration = 60;

// A2 → A3: respostas do questionário → 2 ou 3 sugestões de experiência
// Corpo: { respostas: "texto livre" | [{ pergunta: 1, texto: "..." }], questionario_id?, nome?, telefone?, anfitria_id? }
type Corpo = {
  respostas: string | Resposta[];
  questionario_id?: string;
  nome?: string;
  telefone?: string;
  anfitria_id?: string;
};

export async function POST(req: Request) {
  return tratar(async () => {
    const corpo = await lerJson<Corpo>(req);
    const texto = formatarRespostas(corpo.respostas ?? "");
    if (!texto) throw new ErroApi(400, "Mande as respostas em 'respostas'");

    const resultado = await sugerirExperiencias(texto);

    // Guarda respostas e sugestões para a A3 (e para publicar depois)
    let questionario_id = corpo.questionario_id ?? null;
    if (supabaseConfigurado()) {
      const tel = corpo.telefone ? soDigitos(corpo.telefone) : null;
      const linha = {
        respostas: typeof corpo.respostas === "string" ? [{ pergunta: 0, texto: corpo.respostas }] : corpo.respostas,
        resultado,
        status: "sugerido",
        nome: corpo.nome ?? null,
        telefone: telefoneValido(tel) ? tel : null,
        anfitria_id: corpo.anfitria_id ?? null,
        canal: "app",
      };
      const r = questionario_id
        ? await db().from("questionarios").update(linha).eq("id", questionario_id).select("id").single()
        : await db().from("questionarios").insert(linha).select("id").single();
      questionario_id = checarLinha(r, "salvar questionário").id;
    }

    return Response.json({ questionario_id, ...resultado });
  });
}
