import { nomeSaber } from "@/lib/i18n";
import type { Acessibilidade, Idioma, ItemVitrine, Onde, Saber } from "@/lib/tipos";

// Estado dos filtros da turista (T1 lista, T2 painel, T3 mapa): um só estado para as três telas.

export const FAIXAS_PRECO = ["ate50", "50a100", "mais100"] as const;
export type FaixaPreco = (typeof FAIXAS_PRECO)[number];

export const FAIXAS_DURACAO = ["ate1h", "1a3h", "mais3h"] as const;
export type FaixaDuracao = (typeof FAIXAS_DURACAO)[number];

export type Filtros = {
  onde: Onde | null; // null = tanto faz
  saber: Saber | null; // null = todos
  acessibilidade: Acessibilidade[]; // precisa ter todos os marcados
  preco: FaixaPreco | null;
  duracao: FaixaDuracao | null;
  pessoas: number; // tamanho do grupo; 1 = qualquer experiência serve
};

export const FILTROS_VAZIOS: Filtros = {
  onde: null,
  saber: null,
  acessibilidade: [],
  preco: null,
  duracao: null,
  pessoas: 1,
};

export const PESSOAS_MAX = 30;

// Limites em reais e em minutos. As faixas se encostam nas pontas (R$ 50 entra em "até 50" e em "50 a 100").
const PRECO: Record<FaixaPreco, (v: number) => boolean> = {
  ate50: (v) => v <= 50,
  "50a100": (v) => v >= 50 && v <= 100,
  mais100: (v) => v > 100,
};

const DURACAO: Record<FaixaDuracao, (min: number) => boolean> = {
  ate1h: (m) => m <= 60,
  "1a3h": (m) => m >= 60 && m <= 180,
  mais3h: (m) => m > 180,
};

// Número do botão "Filtros": cada filtro ativo conta um (cada acessibilidade marcada também)
export function contarFiltros(f: Filtros): number {
  return (
    (f.onde ? 1 : 0) +
    (f.saber ? 1 : 0) +
    f.acessibilidade.length +
    (f.preco ? 1 : 0) +
    (f.duracao ? 1 : 0) +
    (f.pessoas > 1 ? 1 : 0)
  );
}

// Busca sem acento e sem maiúscula: "Culinária" acha "culinaria"
export function normalizar(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

// Onde a busca procura: título, nome, bairro, saber e descrição, no idioma da turista e em português
function textoDeBusca(item: ItemVitrine, lang: Idioma): string {
  const v = (k: keyof ItemVitrine) => (typeof item[k] === "string" ? (item[k] as string) : "");
  return normalizar(
    [
      v(`titulo_${lang}`),
      v("titulo_pt"),
      item.nome,
      item.bairro ?? "",
      nomeSaber(item.saber, lang),
      nomeSaber(item.saber, "pt"),
      v(`descricao_${lang}`),
      v("descricao_pt"),
    ].join(" "),
  );
}

export function filtrar(itens: ItemVitrine[], f: Filtros, busca: string, lang: Idioma): ItemVitrine[] {
  // Cada palavra da busca precisa aparecer em algum lugar ("capoeira pelourinho")
  const palavras = normalizar(busca).split(" ").filter(Boolean);
  return itens.filter((item) => {
    if (f.onde && item.onde !== f.onde) return false;
    if (f.saber && item.saber !== f.saber) return false;
    const tem = item.acessibilidade ?? [];
    if (f.acessibilidade.some((a) => !tem.includes(a))) return false;
    if (f.preco && (item.preco_pessoa == null || !PRECO[f.preco](item.preco_pessoa))) return false;
    if (f.duracao && (item.duracao_min == null || !DURACAO[f.duracao](item.duracao_min))) return false;
    // Sem máximo informado, a experiência conta como "cabe"
    if (f.pessoas > 1 && item.max_pessoas != null && item.max_pessoas < f.pessoas) return false;
    if (palavras.length) {
      const texto = textoDeBusca(item, lang);
      if (!palavras.every((p) => texto.includes(p))) return false;
    }
    return true;
  });
}
