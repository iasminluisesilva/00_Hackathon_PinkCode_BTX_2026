import { ErroApi, lerJson, tratar } from "@/lib/api";
import { formatarRespostas, type Resposta } from "@/lib/cadastro";
import { sugerirCadastro } from "@/lib/ia";

export const maxDuration = 60;

// A1 → A2: as 5 respostas (já transcritas) → nome, bairro, saber, resumo, história e experiência sugerida.
// Não grava nada: a mulher confere e ajusta na A2, e só então chama /api/publicar.
// Corpo: { respostas: "texto livre" | [{ pergunta: 1, texto: "..." }, ...] }
export async function POST(req: Request) {
  return tratar(async () => {
    const { respostas } = await lerJson<{ respostas: string | Resposta[] }>(req);
    const texto = formatarRespostas(respostas ?? "");
    if (!texto) throw new ErroApi(400, "Mande as respostas em 'respostas'");
    return Response.json(await sugerirCadastro(texto));
  });
}
