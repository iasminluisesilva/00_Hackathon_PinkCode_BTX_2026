import "server-only";
import OpenAI from "openai";
import { ErroApi } from "./api";
import {
  TEMAS,
  type CategoriaDoc,
  type Idioma,
  type Porta,
  type ResultadoQuestionario,
  type Sugestao,
  type Tema,
} from "./tipos";

// Modelos trocáveis pelo .env (confira os disponíveis na sua conta da OpenAI)
const MODELO = process.env.OPENAI_MODEL || "gpt-4.1-mini";
const MODELO_TRANSCRICAO = process.env.OPENAI_TRANSCRIBE_MODEL || "gpt-4o-mini-transcribe";

export const iaConfigurada = () => Boolean(process.env.OPENAI_API_KEY);

let cliente: OpenAI | null = null;
function ia() {
  cliente ??= new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return cliente;
}

async function pedirJson<T>(instrucoes: string, entrada: string): Promise<T> {
  const r = await ia().chat.completions.create({
    model: MODELO,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: instrucoes },
      { role: "user", content: entrada },
    ],
  });
  const texto = r.choices[0]?.message?.content;
  if (!texto) throw new Error("A IA não respondeu");
  return JSON.parse(texto) as T;
}

// Questionário → sugestões ---------------------------------------------------------
// Mesmo prompt de apps/bot/prompts/questionario.md
const PROMPT_QUESTIONARIO = `Você ajuda mulheres de Salvador a transformar o que sabem fazer em experiências culturais
pagas para turistas. Leia as respostas da mulher e sugira de 2 a 3 experiências que ela
pode oferecer AGORA, com o que já sabe e tem.

Regras:
- Use apenas estes temas: ${TEMAS.join(", ")}.
- categoria_doc deve ser: aula_oficina (ela ensina ou conduz), comida_venda (vende comida
  em ponto fixo) ou venda_evento (vende em festas e eventos).
- porta: vem_ate_voce (ela vai até o cliente), va_ate_elas (o cliente vai até ela) ou ambas,
  conforme o que ela respondeu.
- Nunca sugira passeio guiado pela cidade (é profissão regulamentada).
- Valorize a história e a origem do saber (família, terreiro, comunidade).
- Escreva em português simples, frases curtas, tratando a mulher por "você".
- Se ela fala outro idioma, defina sugerir_interprete como true.
- Preço em reais por pessoa, realista para Salvador.
- Responda SOMENTE com o JSON abaixo, sem texto antes ou depois.

{
  "resumo": "Você cozinha comida baiana desde menina e pode ir até o cliente.",
  "sugerir_interprete": false,
  "sugestoes": [
    {
      "tema": "culinaria",
      "categoria_doc": "aula_oficina",
      "porta": "vem_ate_voce",
      "titulo": "Aula de comida baiana na cozinha do cliente",
      "descricao": "Você ensina a fazer moqueca e vatapá e conta a história de cada prato.",
      "duracao_min": 180,
      "pessoas": "4 a 10",
      "min_pessoas": 4,
      "max_pessoas": 10,
      "preco_sugerido_pessoa": 120
    }
  ]
}`;

const CATEGORIAS: CategoriaDoc[] = ["aula_oficina", "comida_venda", "venda_evento"];
const PORTAS: Porta[] = ["vem_ate_voce", "va_ate_elas", "ambas"];

function limparSugestao(s: Partial<Sugestao>): Sugestao | null {
  if (!s.titulo || !TEMAS.includes(s.tema as Tema)) return null; // tema fora da lista curada
  const [min, max] = (s.pessoas ?? "").match(/\d+/g)?.map(Number) ?? [];
  return {
    tema: s.tema as Tema,
    categoria_doc: CATEGORIAS.includes(s.categoria_doc!) ? s.categoria_doc! : "aula_oficina",
    porta: PORTAS.includes(s.porta!) ? s.porta! : "vem_ate_voce",
    titulo: s.titulo,
    descricao: s.descricao ?? "",
    duracao_min: Number(s.duracao_min) || 120,
    pessoas: s.pessoas ?? "",
    min_pessoas: Number(s.min_pessoas) || min || 1,
    max_pessoas: Number(s.max_pessoas) || max || null,
    preco_sugerido_pessoa: Number(s.preco_sugerido_pessoa) || 0,
  };
}

const EXEMPLO_QUESTIONARIO: ResultadoQuestionario = {
  exemplo: true,
  resumo: "Você cozinha comida baiana desde menina, com a receita da sua avó, e pode ir até o cliente.",
  sugerir_interprete: false,
  sugestoes: [
    {
      tema: "culinaria",
      categoria_doc: "aula_oficina",
      porta: "vem_ate_voce",
      titulo: "Aula de comida baiana na cozinha do cliente",
      descricao: "Você ensina a fazer moqueca e vatapá e conta a história de cada prato.",
      duracao_min: 180,
      pessoas: "4 a 10",
      min_pessoas: 4,
      max_pessoas: 10,
      preco_sugerido_pessoa: 120,
    },
    {
      tema: "culinaria",
      categoria_doc: "aula_oficina",
      porta: "vem_ate_voce",
      titulo: "Almoço baiano com história",
      descricao: "Você cozinha um almoço baiano para o grupo e conta a história da culinária afro-baiana.",
      duracao_min: 150,
      pessoas: "2 a 8",
      min_pessoas: 2,
      max_pessoas: 8,
      preco_sugerido_pessoa: 90,
    },
    {
      tema: "historia_afro",
      categoria_doc: "aula_oficina",
      porta: "vem_ate_voce",
      titulo: "Cozinha de avó para famílias",
      descricao: "Uma tarde em família: as crianças ajudam a cozinhar e ouvem as histórias da sua avó.",
      duracao_min: 120,
      pessoas: "3 a 8",
      min_pessoas: 3,
      max_pessoas: 8,
      preco_sugerido_pessoa: 70,
    },
  ],
};

export async function sugerirExperiencias(respostas: string): Promise<ResultadoQuestionario> {
  if (!iaConfigurada()) {
    console.warn("OPENAI_API_KEY vazia: devolvendo sugestões de exemplo");
    return EXEMPLO_QUESTIONARIO;
  }
  const r = await pedirJson<Partial<ResultadoQuestionario>>(PROMPT_QUESTIONARIO, respostas);
  const sugestoes = (r.sugestoes ?? []).map(limparSugestao).filter((s): s is Sugestao => !!s).slice(0, 3);
  if (sugestoes.length === 0) throw new ErroApi(502, "A IA não conseguiu sugerir experiências. Tente de novo.");
  return {
    resumo: r.resumo ?? "",
    sugerir_interprete: Boolean(r.sugerir_interprete),
    sugestoes,
  };
}

// Tradução -----------------------------------------------------------------------
const NOMES: Record<Idioma, string> = { pt: "português do Brasil", en: "inglês", es: "espanhol" };

export type Traducao = { idioma_original: string; traducao: string };

export async function traduzir(texto: string, para: Idioma): Promise<Traducao> {
  if (!iaConfigurada()) return { idioma_original: "outro", traducao: texto };
  const r = await pedirJson<Traducao>(
    `Você traduz mensagens de WhatsApp entre turistas e mulheres de Salvador.
Detecte o idioma do texto e traduza para ${NOMES[para]}, de forma natural e calorosa.
Mantenha emojis, nomes, números, horários e o código "#123" como estão. Não acrescente nada.
Se o texto já estiver em ${NOMES[para]}, devolva igual.
Responda só JSON: {"idioma_original":"pt|en|es|outro","traducao":"..."}`,
    texto,
  );
  return { idioma_original: r.idioma_original ?? "outro", traducao: r.traducao || texto };
}

// Traduz os campos da ficha para inglês e espanhol de uma vez (RNF08: fica salvo no banco)
export async function traduzirFicha<K extends string>(
  campos: { [k in K]?: string | null },
): Promise<Record<"en" | "es", Record<K, string | null>>> {
  const preenchidos = Object.fromEntries(
    Object.entries(campos).filter(([, v]) => typeof v === "string" && v.trim()),
  ) as Record<K, string>;
  const vazio = Object.fromEntries(Object.keys(campos).map((k) => [k, null])) as Record<K, string | null>;

  if (!iaConfigurada() || Object.keys(preenchidos).length === 0) {
    return { en: { ...vazio, ...preenchidos }, es: { ...vazio, ...preenchidos } };
  }
  const r = await pedirJson<{ en: Record<K, string>; es: Record<K, string> }>(
    `Traduza os valores do JSON do português para inglês e espanhol, para turistas.
Tom acolhedor e simples. Mantenha nomes de pratos e lugares (moqueca, acarajé, Pelourinho).
Responda só JSON: {"en": {mesmas chaves}, "es": {mesmas chaves}}`,
    JSON.stringify(preenchidos),
  );
  return { en: { ...vazio, ...r.en }, es: { ...vazio, ...r.es } };
}

// Transcrição de áudio --------------------------------------------------------------
export async function transcrever(audio: Blob, nomeArquivo = "audio.ogg"): Promise<string> {
  if (!iaConfigurada()) {
    throw new ErroApi(503, "Transcrição indisponível: preencha OPENAI_API_KEY no .env.local");
  }
  const arquivo = new File([audio], nomeArquivo, { type: audio.type || "audio/ogg" });
  const r = await ia().audio.transcriptions.create({ model: MODELO_TRANSCRICAO, file: arquivo });
  return r.text.trim();
}
