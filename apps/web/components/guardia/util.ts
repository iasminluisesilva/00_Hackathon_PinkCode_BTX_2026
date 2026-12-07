import { formatarPreco } from "@/lib/i18n";
import { NOME_IDIOMA_PT } from "@/lib/textos";
import type { Empreendedora, Idioma, StatusPedido } from "@/lib/tipos";

// Ajudantes das telas da guardiã (E0, E5 a E8): servem no servidor e no navegador.

// Na demo não tem login: o perfil escolhido na E0 fica no aparelho e vai na URL (?codigo=012)
export const CHAVE_GUARDIA = "guardia";
export const CODIGO_VALIDO = /^\d{2,6}$/;

export const CLASSE_MAIN = "mx-auto flex w-full max-w-4xl flex-1 flex-col gap-10 px-4 pb-28 pt-6 sm:px-6 sm:pt-10 lg:pb-16";

// Link de uma tela dela, levando o código junto
export function rota(caminho: string, codigo: string | null | undefined, extra?: Record<string, string>): string {
  const p = new URLSearchParams();
  if (codigo) p.set("codigo", codigo);
  for (const [k, v] of Object.entries(extra ?? {})) p.set(k, v);
  const q = p.toString();
  return q ? `${caminho}?${q}` : caminho;
}

// Abas da lista de pedidos (E6)
export const ABAS = ["novos", "aceitos", "realizados"] as const;
export type Aba = (typeof ABAS)[number];

export function abaDaUrl(v: string | string[] | undefined): Aba {
  const a = Array.isArray(v) ? v[0] : v;
  return ABAS.includes(a as Aba) ? (a as Aba) : "novos";
}

// Aba onde o pedido aparece na lista (para o "voltar" do detalhe)
export function abaDoStatus(s: StatusPedido): Aba {
  return s === "aceito" ? "aceitos" : s === "realizado" ? "realizados" : "novos";
}

export const reais = (v: number | null | undefined) => formatarPreco(v ?? 0, "pt");

// Pílula de status do pedido (TELAS.md, E6)
export const STATUS_PEDIDO: Record<StatusPedido, { rotulo: string; classe: string }> = {
  novo: { rotulo: "Novo", classe: "bg-ambar-claro text-tinta" },
  aceito: { rotulo: "Aceito", classe: "bg-mata-clara text-mata" },
  realizado: { rotulo: "Realizado", classe: "bg-tinta text-areia" },
  recusado: { rotulo: "Recusado", classe: "bg-tinta/[0.07] text-tinta" },
};

export function linguaDa(idioma: Idioma | string | null | undefined): string | null {
  return idioma ? (NOME_IDIOMA_PT[idioma] ?? null) : null;
}

export function pessoasTexto(n: number | null | undefined): string | null {
  if (!n) return null;
  return n === 1 ? "1 pessoa" : `${n} pessoas`;
}

// Mesma data no servidor e no navegador: fuso fixo de Salvador
const FUSO = "America/Bahia";

// "sábado, 12 de dezembro" (data que a turista quer) ou "pediu em 6 de dezembro"
export function dataDoPedido(p: { data_desejada?: string | null; criado_em: string }): string {
  if (p.data_desejada) {
    const d = new Date(`${p.data_desejada.slice(0, 10)}T12:00:00Z`);
    if (!Number.isNaN(d.getTime())) {
      return new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(d);
    }
  }
  const d = new Date(p.criado_em);
  if (Number.isNaN(d.getTime())) return "";
  return `pediu em ${new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", timeZone: FUSO }).format(d)}`;
}

export function horaDa(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: FUSO }).format(d);
}

// "720", "720,50", "R$ 1.200,00" → número (ou null se não der para entender)
export function lerValor(entrada: string): number | null {
  let v = entrada.replace(/R\$|\s/gi, "");
  if (!v) return null;
  if (v.includes(",")) v = v.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(v)) v = v.replace(/\./g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(v)) return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

// Sugestão do valor recebido: preço por pessoa × pessoas
export function valorSugerido(preco: number | null, pessoas: number | null): number | null {
  return preco && pessoas ? Math.round(preco * pessoas * 100) / 100 : null;
}

// Pergunta "Você se considera empreendedora?" (E2, E8)
export const RESPOSTAS_EMPREENDEDORA: { valor: Empreendedora; rotulo: string }[] = [
  { valor: "sim", rotulo: "Sim" },
  { valor: "mais_ou_menos", rotulo: "Mais ou menos" },
  { valor: "ainda_nao", rotulo: "Ainda não" },
];
