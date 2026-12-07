// Parceiros que divulgam a vitrine para os hóspedes: hotel, hostel e anfitrião de Airbnb (docs/PARCEIROS.md).
// Cada um tem um link próprio, /?p=<slug>, que vai no QR da recepção. Entrar é grátis; o parceiro ganha 5%
// das reservas que vierem pelo link dele (COMISSAO_PARCEIRO em lib/precos.ts), tirados da taxa de 15%.
//
// Na demo, a lista fica aqui e os três são FICTÍCIOS (nunca o nome de um hotel de verdade sem parceria).
// Depois do piloto, vira a tabela `parceiros` do banco.

export type TipoParceiro = "hotel" | "hostel" | "airbnb";

export type Parceiro = {
  slug: string; // vai no link: /?p=hostel-ladeira
  nome: string;
  tipo: TipoParceiro;
  bairro: string;
  exemplo: boolean;
};

export const PARCEIROS: Parceiro[] = [
  { slug: "hostel-ladeira", nome: "Hostel Ladeira", tipo: "hostel", bairro: "Santo Antônio Além do Carmo", exemplo: true },
  { slug: "hotel-mare-mansa", nome: "Hotel Maré Mansa", tipo: "hotel", bairro: "Barra", exemplo: true },
  { slug: "casa-rio-vermelho", nome: "Casa no Rio Vermelho", tipo: "airbnb", bairro: "Rio Vermelho", exemplo: true },
];

// Regra 4 do parceiro: vale o último link de parceiro que a turista usou nos 30 dias antes de reservar
export const VALIDADE_DIAS = 30;

export function parceiroPorSlug(slug: unknown): Parceiro | null {
  if (typeof slug !== "string") return null;
  return PARCEIROS.find((p) => p.slug === slug.trim().toLowerCase()) ?? null;
}
