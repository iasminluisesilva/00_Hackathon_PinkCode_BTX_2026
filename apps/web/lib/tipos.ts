// Tipos das linhas do banco usadas pelo front e pelo back (database/schema.sql)
export type Idioma = "pt" | "en" | "es";
export const IDIOMAS: Idioma[] = ["pt", "en", "es"];
export type Porta = "vem_ate_voce" | "va_ate_elas" | "ambas";
export type CategoriaDoc = "aula_oficina" | "comida_venda" | "venda_evento";
export type StatusPedido = "novo" | "aceito" | "recusado" | "realizado" | "cancelado";
export type Canal = "whatsapp" | "simulado";

export const TEMAS = [
  "culinaria",
  "samba_danca",
  "capoeira",
  "trancas_beleza",
  "artesanato",
  "historia_afro",
  "futebol",
] as const;
export type Tema = (typeof TEMAS)[number];

export type Mensagem = {
  id: string;
  pedido_id: string;
  direcao: "turista_para_anfitria" | "anfitria_para_turista";
  tipo: "texto" | "audio";
  idioma_original: string | null;
  idioma_destino: string | null;
  texto_original: string | null;
  texto_traduzido: string | null;
  transcricao: string | null;
  audio_path: string | null;
  criado_em: string;
};

export type Pedido = {
  id: string;
  experiencia_id: string;
  anfitria_id: string;
  canal: Canal;
  turista_nome: string | null;
  idioma_turista: Idioma;
  data_desejada: string | null;
  pessoas: number | null;
  local_cliente: string | null;
  com_interprete: boolean;
  status: StatusPedido;
  valor_total: number | null;
  criado_em: string;
  experiencia?: { codigo: string; titulo_pt: string; titulo_en: string | null; titulo_es: string | null };
  anfitria?: { nome: string };
};

// Sugestão da IA no questionário (apps/bot/prompts/questionario.md)
export type Sugestao = {
  tema: Tema;
  categoria_doc: CategoriaDoc;
  porta: Porta;
  titulo: string;
  descricao: string;
  duracao_min: number;
  pessoas: string;
  min_pessoas: number;
  max_pessoas: number | null;
  preco_sugerido_pessoa: number;
};

export type ResultadoQuestionario = {
  resumo: string;
  sugerir_interprete: boolean;
  sugestoes: Sugestao[];
  exemplo?: boolean; // true quando a IA não está configurada e a resposta é fixa
};
