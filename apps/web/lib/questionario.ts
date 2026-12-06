// Perguntas do cadastro da anfitriã (A2). Pode importar no front.
export const PERGUNTAS = [
  "O que você sabe fazer bem? Pode falar à vontade.",
  "Onde você aprendeu isso?",
  "Você já vende ou faz isso para outras pessoas? Tem um ponto fixo?",
  "Você pode receber gente no seu espaço, prefere ir até o cliente ou as duas coisas?",
  "Quantas pessoas você consegue atender de uma vez?",
  "Fala alguma outra língua, mesmo que pouco?",
  "Em quais dias e horários você pode?",
] as const;

export type Resposta = { pergunta: number; texto: string };

// Junta as respostas num texto só para a IA: "1. Pergunta\nResposta"
export function formatarRespostas(respostas: string | Resposta[]): string {
  if (typeof respostas === "string") return respostas.trim();
  return respostas
    .filter((r) => r.texto?.trim())
    .map((r) => `${r.pergunta}. ${PERGUNTAS[r.pergunta - 1] ?? ""}\n${r.texto.trim()}`)
    .join("\n\n");
}
