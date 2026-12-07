import type { Empreendedora } from "./tipos";

// Perguntas do cadastro "Conte sua história" (E2). Pode importar no front.
// Estas 5 vão para a IA (/api/cadastro); a 6ª (PERGUNTA_EMPREENDEDORA) não.
export const PERGUNTAS = [
  "Qual é o seu nome e de onde você é?",
  "O que você sabe fazer que veio da sua família, da sua comunidade ou da sua fé?",
  "Conte a história desse saber: com quem você aprendeu e o que ele significa para você.",
  "Você prefere receber as pessoas no seu espaço ou ir até elas?",
  "Quanto tempo leva e quantas pessoas você consegue receber?",
] as const;

// A resposta da pergunta 3 é gravada e vai para a página dela
export const PERGUNTA_HISTORIA = 3;

// Pergunta 6 (E2) e de novo no perfil (E8): só mede o impacto, não aparece na página dela
export const PERGUNTA_EMPREENDEDORA = "Você se considera empreendedora?";
export const OPCOES_EMPREENDEDORA: Record<Empreendedora, string> = {
  sim: "Sim",
  mais_ou_menos: "Mais ou menos",
  ainda_nao: "Ainda não",
};

// Total de telas de pergunta (as 5 da IA + a de empreendedora)
export const TOTAL_PERGUNTAS = PERGUNTAS.length + 1;

export type Resposta = { pergunta: number; texto: string };

// Junta as respostas num texto só para a IA: "1. Pergunta\nResposta"
export function formatarRespostas(respostas: string | Resposta[]): string {
  if (typeof respostas === "string") return respostas.trim();
  return respostas
    .filter((r) => r.texto?.trim())
    .map((r) => `${r.pergunta}. ${PERGUNTAS[r.pergunta - 1] ?? ""}\n${r.texto.trim()}`)
    .join("\n\n");
}

// "O que a turista vai viver" (E3, T4): só textos, sem vazios, no máximo 4
export function normalizarPassos(passos: unknown): string[] {
  if (!Array.isArray(passos)) return [];
  return passos
    .filter((p): p is string => typeof p === "string")
    .map((p) => p.trim().slice(0, 200))
    .filter(Boolean)
    .slice(0, 4);
}

// Preço (E3) ---------------------------------------------------------------------------
// "Sugestão: R$ 120. Ingredientes (R$ 30) + seu tempo de 3h (R$ 75) + reserva (R$ 15)."
// Tempo = R$ 25 por hora; reserva = 12,5% do preço, em múltiplo de 5; o resto são os
// ingredientes ou materiais.
export const VALOR_HORA = 25;
const PARTE_RESERVA = 0.125;
const de5 = (v: number) => Math.round(v / 5) * 5;

// Menor preço por pessoa que paga o tempo dela e a reserva
export function precoMinimo(duracaoMin: number): number {
  const tempo = (VALOR_HORA * duracaoMin) / 60;
  return Math.ceil(tempo / (1 - PARTE_RESERVA) / 5) * 5;
}

// A sugestão acompanha a duração: cada hora a mais ou a menos soma ou tira R$ 25
export function sugestaoPara(base: number, duracaoBase: number, duracaoMin: number): number {
  if (duracaoMin === duracaoBase) return base;
  return Math.max(precoMinimo(duracaoMin), de5(base + (VALOR_HORA * (duracaoMin - duracaoBase)) / 60));
}

export type PartesPreco = { tempo: number; reserva: number; materiais: number };

// Do que é feito o preço sugerido. Sem sobra para materiais, a conta fica só tempo + reserva.
export function partesDoPreco(sugerido: number, duracaoMin: number): PartesPreco {
  const tempo = (VALOR_HORA * duracaoMin) / 60;
  const reserva = de5(sugerido * PARTE_RESERVA);
  const materiais = sugerido - tempo - reserva;
  if (materiais > 0) return { tempo, reserva, materiais };
  return { tempo, reserva: Math.max(0, sugerido - tempo), materiais: 0 };
}

// "3h", "1h30", "45 min"
export function horasCurtas(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (!h) return `${m} min`;
  return m ? `${h}h${String(m).padStart(2, "0")}` : `${h}h`;
}
