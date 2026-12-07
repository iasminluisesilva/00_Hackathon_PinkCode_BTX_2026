// Tipos das linhas do banco usadas pelo front e pelo back (database/schema.sql)
export type Idioma = "pt" | "en" | "es";
export const IDIOMAS: Idioma[] = ["pt", "en", "es"];

// data/categorias.json
export const SABERES = ["culinaria", "samba", "capoeira", "trancas", "artesanato", "historias"] as const;
export type Saber = (typeof SABERES)[number];
export const ONDE = ["vai_ate_voce", "no_espaco_dela"] as const;
export type Onde = (typeof ONDE)[number];

// Acessibilidade que a experiência oferece (TELAS.md: filtro T2, selos T1/T4, checklist E3)
export const ACESSIBILIDADE = ["sem_degraus", "banheiro_adaptado", "surdos", "audiodescricao", "ambiente_calmo"] as const;
export type Acessibilidade = (typeof ACESSIBILIDADE)[number];

// Resposta da pergunta 6 da guardiã (E2) e do perfil (E8): mede o impacto
export const EMPREENDEDORA = ["sim", "mais_ou_menos", "ainda_nao"] as const;
export type Empreendedora = (typeof EMPREENDEDORA)[number];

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
    passos?: string[]; // "O que você vai viver" (T4): 3 ou 4 passos curtos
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
  // Campos novos (database/migracao_telas.sql). Opcionais: o banco pode ainda não ter.
  lat?: number | null;
  lng?: number | null;
  acessibilidade?: Acessibilidade[] | null;
  passos_pt?: string[] | null;
  passos_en?: string[] | null; // só na reserva da demo (o banco guarda passos_pt)
  passos_es?: string[] | null;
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
  data_desejada?: string | null; // T5 (coluna nova, opcional)
  necessidades?: string | null; // T5: necessidade de acessibilidade, texto livre
  valor_total?: number | null; // E6: valor recebido quando ela marca como realizada
  status: StatusPedido;
  criado_em: string;
  canal: Canal; // calculado: "simulado" = chat do app (o normal desde 07/12); telefone de verdade = whatsapp (desligado)
  experiencia: { titulo_pt: string; titulo_en: string | null; titulo_es: string | null; anfitria_id: string };
  anfitria: { codigo: string; nome: string };
};
