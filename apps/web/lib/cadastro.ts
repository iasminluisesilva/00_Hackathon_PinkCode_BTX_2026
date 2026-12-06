// Perguntas do cadastro "Conte sua história" (A1). Pode importar no front.
export const PERGUNTAS = [
  "Qual é o seu nome e de onde você é?",
  "O que você sabe fazer que veio da sua família, da sua comunidade ou da sua fé?",
  "Conte a história desse saber: com quem você aprendeu e o que ele significa para você.",
  "Você prefere receber as pessoas no seu espaço ou ir até elas?",
  "Quanto tempo leva e quantas pessoas você consegue receber?",
] as const;

// A resposta da pergunta 3 é gravada e vai para a página dela
export const PERGUNTA_HISTORIA = 3;

export type Resposta = { pergunta: number; texto: string };

// Junta as respostas num texto só para a IA: "1. Pergunta\nResposta"
export function formatarRespostas(respostas: string | Resposta[]): string {
  if (typeof respostas === "string") return respostas.trim();
  return respostas
    .filter((r) => r.texto?.trim())
    .map((r) => `${r.pergunta}. ${PERGUNTAS[r.pergunta - 1] ?? ""}\n${r.texto.trim()}`)
    .join("\n\n");
}
