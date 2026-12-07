// Valor da reserva com intérprete (RESERVA_E_INTERPRETES.md, "Quem recebe o quê").
// Serve no navegador (resumo do pedido, R3) e no servidor (o valor gravado no pedido é sempre
// recalculado aqui, nunca o que veio do navegador).
//
// A taxa de 15% (paga por quem compra) e os 5% do parceiro estão decididos (docs/PARCEIROS.md).
// A hora de intérprete é VALOR DE EXEMPLO, PARA A DEMO: a real é definida no piloto, com elas.

export const IDIOMAS_INTERPRETE = ["en", "es", "libras"] as const;
export type IdiomaInterprete = (typeof IDIOMAS_INTERPRETE)[number];

export const TAXA_SERVICO = 0.15; // 15% sobre experiência + intérprete, paga por quem compra (turista ou empresa)
export const HORA_INTERPRETE: Record<IdiomaInterprete, number> = { en: 40, es: 40, libras: 60 }; // R$ por hora, exemplo

// Intérprete precisa de 48h de antecedência; a vaga expira 48h antes da experiência
export const ANTECEDENCIA_HORAS = 48;

export function idiomaInterprete(v: unknown): IdiomaInterprete | null {
  return IDIOMAS_INTERPRETE.includes(v as IdiomaInterprete) ? (v as IdiomaInterprete) : null;
}

export type Valor = {
  experiencia: number; // vai 100% para a empreendedora
  valorInterprete: number; // vai 100% para a intérprete
  horas: number; // horas cobradas da intérprete (duração arredondada para cima)
  taxa: number; // taxa de serviço da plataforma
  total: number; // o que a turista paga
};

export function calcularValor(
  precoPessoa: number,
  pessoas: number,
  duracaoMin: number | null | undefined,
  interprete?: IdiomaInterprete | null,
): Valor {
  const experiencia = Math.max(0, precoPessoa) * Math.max(1, pessoas);
  // Sem duração informada, conta 2h (a duração mais comum das experiências)
  const horas = Math.max(1, Math.ceil((duracaoMin && duracaoMin > 0 ? duracaoMin : 120) / 60));
  const valorInterprete = interprete ? HORA_INTERPRETE[interprete] * horas : 0;
  const taxa = Math.round((experiencia + valorInterprete) * TAXA_SERVICO);
  return { experiencia, valorInterprete, horas, taxa, total: experiencia + valorInterprete + taxa };
}

// Parceiro que divulga (hotel, hostel, anfitrião de Airbnb): 5% da mesma base da taxa, só nas reservas
// feitas pelo link ou QR dele e já realizadas. Sai da taxa de serviço: a turista não paga a mais e a
// guardiã continua com 100%. Regras em docs/PARCEIROS.md.
export const COMISSAO_PARCEIRO = 0.05;

export function comissaoParceiro(valor: Pick<Valor, "experiencia" | "valorInterprete">): number {
  return Math.round((valor.experiencia + valor.valorInterprete) * COMISSAO_PARCEIRO);
}

// Nome do idioma da intérprete, em português (painéis da guardiã e da intérprete)
export const NOME_IDIOMA_INTERPRETE: Record<IdiomaInterprete, string> = {
  en: "inglês",
  es: "espanhol",
  libras: "Libras",
};
