// Tipos das linhas do banco usadas pelo front e pelo back (database/schema.sql)
export type Idioma = "pt" | "en" | "es";
export const IDIOMAS: Idioma[] = ["pt", "en", "es"];

// data/categorias.json
export const SABERES = ["culinaria", "samba", "capoeira", "trancas", "artesanato", "historias"] as const;
export type Saber = (typeof SABERES)[number];
export const ONDE = ["vai_ate_voce", "no_espaco_dela"] as const;
export type Onde = (typeof ONDE)[number];

export type StatusPedido = "novo" | "aceito" | "recusado" | "realizado";
export type Canal = "whatsapp" | "simulado";

// Saída da IA no cadastro (apps/bot/prompts/questionario.md), conferida pela mulher na A2
export type ResultadoCadastro = {
  nome: string;
  bairro: string;
  saber: Saber;
  resumo: string;
  historia: string;
  experiencia: {
    titulo: string;
    descricao: string;
    onde: Onde;
    duracao_min: number;
    max_pessoas: number | null;
    preco_sugerido_pessoa: number;
  };
  exemplo?: boolean; // true quando a IA não está configurada e a resposta é fixa
};

// Linha da view vitrine (T1, T2)
export type ItemVitrine = {
  anfitria_id: string;
  codigo: string;
  nome: string;
  bairro: string | null;
  saber: Saber;
  foto_url: string | null;
  foto_desc_pt: string | null;
  foto_desc_en: string | null;
  foto_desc_es: string | null;
  historia_audio_url: string | null;
  historia_pt: string | null;
  historia_en: string | null;
  historia_es: string | null;
  resumo_pt: string | null;
  resumo_en: string | null;
  resumo_es: string | null;
  experiencia_id: string;
  onde: Onde;
  titulo_pt: string;
  titulo_en: string | null;
  titulo_es: string | null;
  descricao_pt: string | null;
  descricao_en: string | null;
  descricao_es: string | null;
  duracao_min: number | null;
  preco_pessoa: number | null;
  max_pessoas: number | null;
  local_desc: string | null;
};

export type Mensagem = {
  id: string;
  pedido_id: string;
  direcao: "turista_para_anfitria" | "anfitria_para_turista";
  tipo: "texto" | "audio";
  idioma_original: string | null;
  texto_original: string | null;
  texto_traduzido: string | null;
  transcricao: string | null;
  criado_em: string;
};

export type Pedido = {
  id: string;
  experiencia_id: string;
  turista_nome: string | null;
  idioma_turista: Idioma;
  pessoas: number | null;
  status: StatusPedido;
  criado_em: string;
  canal: Canal; // calculado: turista com telefone de verdade = whatsapp
  experiencia: { titulo_pt: string; titulo_en: string | null; titulo_es: string | null; anfitria_id: string };
  anfitria: { codigo: string; nome: string };
};
