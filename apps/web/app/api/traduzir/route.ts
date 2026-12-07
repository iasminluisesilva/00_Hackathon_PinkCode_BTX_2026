import { ErroApi, lerJson, tratar } from "@/lib/api";
import { traducaoDeExemplo } from "@/lib/demo";
import { traducaoConfigurada, traduzirFicha } from "@/lib/traducao";

export const maxDuration = 60;

const CAMPOS = ["resumo", "historia", "titulo", "descricao"] as const;
type Campo = (typeof CAMPOS)[number];

// A2 · Prévia: os textos da página em inglês e espanhol, para ela conferir antes de publicar.
// Corpo JSON: { resumo, historia, titulo, descricao } em português
// Resposta: { en: { mesmos campos }, es: { mesmos campos }, exemplo: boolean }
// Usa o DeepL (DEEPL_API_KEY) ou, sem ele, a OpenAI. Sem nenhuma chave (exemplo: true), só os textos de
// exemplo vêm traduzidos; o resto repete o português.
export async function POST(req: Request) {
  return tratar(async () => {
    const corpo = await lerJson<Partial<Record<Campo, unknown>>>(req);
    const pt = Object.fromEntries(
      CAMPOS.map((c) => {
        const v = corpo[c];
        return [c, typeof v === "string" ? v.slice(0, 6000) : ""];
      }),
    ) as Record<Campo, string>;
    if (!pt.historia.trim() && !pt.titulo.trim())
      throw new ErroApi(400, "Mande ao menos a história ou o título");

    if (!traducaoConfigurada()) {
      const em = (lang: "en" | "es") =>
        Object.fromEntries(
          CAMPOS.map((c) => [
            c,
            traducaoDeExemplo(pt[c], lang) ?? (pt[c].trim() || null),
          ]),
        );
      return Response.json({ en: em("en"), es: em("es"), exemplo: true });
    }
    const { en, es } = await traduzirFicha(pt);
    return Response.json({ en, es, exemplo: false });
  });
}
