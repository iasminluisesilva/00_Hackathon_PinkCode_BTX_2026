import "server-only";
import OpenAI from "openai";
import { ErroApi } from "./api";
import { normalizarPassos, precoMinimo } from "./cadastro";
import { ONDE, SABERES, type Idioma, type Onde, type ResultadoCadastro, type Saber } from "./tipos";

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

// Cadastro: 5 respostas → resumo, história, experiência sugerida e passos ----------------
// Mesmo prompt de apps/bot/prompts/questionario.md
const PROMPT_CADASTRO = `Você ajuda mulheres negras de Salvador a transformar o saber que carregam em uma experiência
cultural paga para turistas, com respeito à história delas.

Regras:
- Use apenas estes saberes: ${SABERES.join(", ")}.
- onde: vai_ate_voce (ela vai até a pessoa) ou no_espaco_dela (a pessoa vai até ela).
- A história é dela: não invente fatos, não exagere, mantenha as palavras dela.
  Apenas corrija pequenos erros da transcrição e organize em até 4 frases.
- O resumo tem uma frase curta, em terceira pessoa, para o card da vitrine.
- passos: 3 ou 4 passos curtos (uma frase cada, até 12 palavras), na ordem, do que a turista
  vai viver na experiência. Use só o que ela contou: não invente pratos, lugares nem fatos.
- Nunca sugira passeio guiado pela cidade (profissão regulamentada).
- Escreva em português simples.
- Preço em reais por pessoa, realista para Salvador, que pague o tempo dela (pelo menos R$ 25 por hora),
  os ingredientes ou materiais e uma reserva.
- Responda SOMENTE com o JSON abaixo.

{
  "nome": "Dona Cida",
  "bairro": "Curuzu",
  "saber": "culinaria",
  "resumo": "Aprendeu a cozinhar com a avó, que criou os filhos vendendo quitute.",
  "historia": "Aprendi a cozinhar com minha avó...",
  "experiencia": {
    "titulo": "Cozinha de avó: moqueca e vatapá",
    "descricao": "Ela vai até o seu Airbnb ou hotel, cozinha com você e conta a história de cada prato.",
    "onde": "vai_ate_voce",
    "duracao_min": 180,
    "max_pessoas": 10,
    "preco_sugerido_pessoa": 120,
    "passos": [
      "Ela chega com os temperos e conta de onde vem cada um",
      "Vocês preparam juntos a moqueca e o vatapá",
      "Enquanto a panela ferve, ela conta a história de cada prato",
      "Todo mundo come junto, à moda da casa da avó"
    ]
  }
}`;

const EXEMPLO_CADASTRO: ResultadoCadastro = {
  exemplo: true,
  nome: "Dona Cida",
  bairro: "Curuzu",
  saber: "culinaria",
  resumo: "Aprendeu a cozinhar com a avó, que criou os filhos vendendo quitute.",
  historia:
    "Aprendi a cozinhar com minha avó, que vendia quitute na rua para criar os filhos. Moqueca, vatapá, caruru: cada prato tem uma reza e uma história. Nunca vendi, mas tudo que eu sei veio dela.",
  experiencia: {
    titulo: "Cozinha de avó: moqueca e vatapá",
    descricao: "Ela vai até o seu Airbnb ou hotel, cozinha com você e conta a história de cada prato.",
    onde: "vai_ate_voce",
    duracao_min: 180,
    max_pessoas: 10,
    preco_sugerido_pessoa: 120,
    passos: [
      "Ela chega com os temperos e conta de onde vem cada um",
      "Vocês preparam juntos a moqueca e o vatapá",
      "Enquanto a panela ferve, ela conta a história de cada prato",
      "Todo mundo come junto, à moda da casa da avó",
    ],
  },
};

export async function sugerirCadastro(respostas: string): Promise<ResultadoCadastro> {
  if (!iaConfigurada()) {
    console.warn("OPENAI_API_KEY vazia: devolvendo cadastro de exemplo");
    return EXEMPLO_CADASTRO;
  }
  const r = await pedirJson<Partial<ResultadoCadastro>>(PROMPT_CADASTRO, respostas);
  const exp: Partial<ResultadoCadastro["experiencia"]> = r.experiencia ?? {};
  if (!r.historia || !exp.titulo) {
    throw new ErroApi(502, "A IA não conseguiu montar a página. Tente de novo.");
  }
  const duracao = Number(exp.duracao_min) || 120;
  return {
    nome: r.nome?.trim() ?? "",
    bairro: r.bairro?.trim() ?? "",
    saber: SABERES.includes(r.saber as Saber) ? (r.saber as Saber) : "historias", // só saberes da lista
    resumo: r.resumo ?? "",
    historia: r.historia,
    experiencia: {
      titulo: exp.titulo,
      descricao: exp.descricao ?? "",
      onde: ONDE.includes(exp.onde as Onde) ? (exp.onde as Onde) : "vai_ate_voce",
      duracao_min: duracao,
      max_pessoas: Number(exp.max_pessoas) || null,
      // Nunca abaixo do que paga o tempo dela (R$ 25 por hora) e a reserva: a conta da E3 fecha
      preco_sugerido_pessoa: Math.max(Math.round(Number(exp.preco_sugerido_pessoa) || 0), precoMinimo(duracao)),
      passos: normalizarPassos(exp.passos),
    },
  };
}

// Tradução pela OpenAI: plano B do DeepL (lib/traducao.ts decide qual usar) ----------------
const NOMES: Record<Idioma, string> = { pt: "português do Brasil", en: "inglês", es: "espanhol" };

export type Traducao = { idioma_original: string; traducao: string };

export async function traduzirComIa(texto: string, para: Idioma): Promise<Traducao> {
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

// Os campos da página (já sem os vazios) para inglês e espanhol, de uma vez
export async function traduzirFichaComIa(
  campos: Record<string, string>,
): Promise<Record<"en" | "es", Record<string, string>>> {
  const r = await pedirJson<{ en?: Record<string, string>; es?: Record<string, string> }>(
    `Traduza os valores do JSON do português para inglês e espanhol, para turistas.
A história é contada pela própria mulher: mantenha a primeira pessoa, o tom e as palavras dela.
Mantenha nomes de pratos, lugares e termos da cultura afro-baiana (moqueca, acarajé, Curuzu, terreiro).
Responda só JSON: {"en": {mesmas chaves}, "es": {mesmas chaves}}`,
    JSON.stringify(campos),
  );
  return { en: r.en ?? {}, es: r.es ?? {} };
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
