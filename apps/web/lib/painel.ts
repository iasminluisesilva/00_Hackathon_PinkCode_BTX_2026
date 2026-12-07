import "server-only";
import { VITRINE_DEMO } from "./demo";
import { vagasDosPedidos, type InterpreteDoPedido } from "./interpretes";
import { parceiroPorSlug } from "./parceiros";
import { idiomaInterprete, type IdiomaInterprete } from "./precos";
import { checar, db, supabaseConfigurado } from "./supabase";
import { idiomaSuportado } from "./textos";
import {
  EMPREENDEDORA,
  ONDE,
  SABERES,
  type Empreendedora,
  type Idioma,
  type Mensagem,
  type Onde,
  type Saber,
  type StatusPedido,
} from "./tipos";

// Leituras do painel da guardiã (E5 a E8). Só no servidor: pedidos e mensagens não são públicos
// (RLS), então usam a service role. Os pedidos são montados campo a campo: o telefone da turista
// nunca vai para o navegador.
//
// Colunas novas (database/migracao_telas.sql) podem ainda não existir: tudo é lido com "*" e
// tratado como opcional (data_desejada, necessidades, se_ve_empreendedora).

export type Origem = "supabase" | "demo";

export type Guardia = {
  id: string;
  codigo: string;
  nome: string;
  bairro: string | null;
  saber: Saber;
  foto_url: string | null;
  foto_desc_pt: string | null;
  autorizou_publicacao: boolean;
  exemplo: boolean; // perfil fictício da demo: não pode ser apagado
  se_ve_empreendedora: Empreendedora | null; // null também quando a coluna ainda não existe
};

export type ExperienciaGuardia = {
  id: string;
  titulo_pt: string;
  onde: Onde;
  duracao_min: number | null;
  preco_pessoa: number | null;
  max_pessoas: number | null;
  local_desc: string | null;
  publicada: boolean;
};

export type PedidoGuardia = {
  id: string;
  experiencia_id: string;
  titulo: string; // da experiência, em português
  preco_pessoa: number | null;
  turista_nome: string | null;
  idioma_turista: Idioma | null;
  pessoas: number | null;
  data_desejada: string | null; // "2026-12-12"
  necessidades: string | null;
  valor_total: number | null;
  status: StatusPedido;
  criado_em: string;
  // Intérprete (database/migracao_interpretes.sql; null enquanto não roda)
  interprete_idioma: IdiomaInterprete | null;
  valor_experiencia: number | null; // o que ela recebe: 100% do preço dela × pessoas
  interprete: InterpreteDoPedido | null; // a vaga: procurando (aberta) ou quem vai (preenchida)
  parceiro: string | null; // nome do hotel, hostel ou Airbnb que indicou (migracao_parceiros.sql)
};

export type DadosGuardia = {
  guardia: Guardia;
  experiencias: ExperienciaGuardia[];
  pedidos: PedidoGuardia[]; // do mais novo para o mais antigo
  origem: Origem;
};

type Linha = Record<string, unknown>;

const CODIGO = /^\d{2,6}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const STATUS: StatusPedido[] = ["novo", "aceito", "recusado", "realizado"];

const numero = (v: unknown): number | null => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
const texto = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v : null);

function paraGuardia(l: Linha): Guardia {
  const saber = l.saber as Saber;
  const empreendedora = l.se_ve_empreendedora as Empreendedora;
  return {
    id: String(l.id),
    codigo: String(l.codigo),
    nome: String(l.nome ?? ""),
    bairro: texto(l.bairro),
    saber: SABERES.includes(saber) ? saber : "historias",
    foto_url: texto(l.foto_url),
    foto_desc_pt: texto(l.foto_desc_pt),
    autorizou_publicacao: l.autorizou_publicacao === true,
    // Na dúvida (coluna vazia), trata como exemplo: perfil de demonstração não se apaga
    exemplo: l.exemplo !== false,
    se_ve_empreendedora: EMPREENDEDORA.includes(empreendedora) ? empreendedora : null,
  };
}

function paraExperiencia(l: Linha): ExperienciaGuardia {
  const onde = l.onde as Onde;
  return {
    id: String(l.id),
    titulo_pt: String(l.titulo_pt ?? ""),
    onde: ONDE.includes(onde) ? onde : "vai_ate_voce",
    duracao_min: numero(l.duracao_min),
    preco_pessoa: numero(l.preco_pessoa),
    max_pessoas: numero(l.max_pessoas),
    local_desc: texto(l.local_desc),
    publicada: l.publicada !== false,
  };
}

function paraPedido(l: Linha, exps: Map<string, ExperienciaGuardia>): PedidoGuardia {
  const exp = exps.get(String(l.experiencia_id));
  const status = l.status as StatusPedido;
  return {
    id: String(l.id),
    experiencia_id: String(l.experiencia_id),
    titulo: exp?.titulo_pt ?? "",
    preco_pessoa: exp?.preco_pessoa ?? null,
    turista_nome: texto(l.turista_nome),
    idioma_turista: idiomaSuportado(l.idioma_turista as string | null),
    pessoas: numero(l.pessoas),
    data_desejada: texto(l.data_desejada),
    necessidades: texto(l.necessidades),
    valor_total: numero(l.valor_total),
    status: STATUS.includes(status) ? status : "novo",
    criado_em: String(l.criado_em ?? ""),
    interprete_idioma: idiomaInterprete(l.interprete_idioma),
    valor_experiencia: numero(l.valor_experiencia),
    interprete: null,
    parceiro: parceiroPorSlug(l.parceiro)?.nome ?? null,
  };
}

export function codigoValido(c: string | null | undefined): c is string {
  return Boolean(c && CODIGO.test(c));
}

export function uuidValido(id: string | null | undefined): id is string {
  return Boolean(id && UUID.test(id));
}

// Coluna nova que o banco ainda não tem (database/migracao_telas.sql não rodou):
// PostgREST responde PGRST204 e o Postgres, 42703
export function colunaInexistente(erro: { code?: string } | null | undefined): boolean {
  return erro?.code === "PGRST204" || erro?.code === "42703";
}

export const AVISO_MIGRACAO =
  "Ainda não deu para guardar a sua resposta: o sistema precisa de uma atualização (equipe: rodar database/migracao_telas.sql).";

// ?codigo=012 → "012" (ou null se faltar ou vier estranho)
export async function codigoDaUrl(
  searchParams: Promise<Record<string, string | string[] | undefined>>,
): Promise<string | null> {
  const v = (await searchParams).codigo;
  const c = (Array.isArray(v) ? v[0] : v)?.trim();
  return codigoValido(c) ? c : null;
}

// Sem Supabase: as mulheres da reserva da demo, sem pedidos
function daDemo(codigo: string): DadosGuardia | null {
  const item = VITRINE_DEMO.find((i) => i.codigo === codigo);
  if (!item) return null;
  return {
    guardia: {
      id: item.anfitria_id,
      codigo: item.codigo,
      nome: item.nome,
      bairro: item.bairro,
      saber: item.saber,
      foto_url: item.foto_url,
      foto_desc_pt: item.foto_desc_pt,
      autorizou_publicacao: true,
      exemplo: true,
      se_ve_empreendedora: null,
    },
    experiencias: [
      {
        id: item.experiencia_id,
        titulo_pt: item.titulo_pt,
        onde: item.onde,
        duracao_min: item.duracao_min,
        preco_pessoa: item.preco_pessoa,
        max_pessoas: item.max_pessoas,
        local_desc: item.local_desc,
        publicada: true,
      },
    ],
    pedidos: [],
    origem: "demo",
  };
}

// A guardiã pelo código, com as experiências e os pedidos dela
export async function carregarGuardia(codigo: string): Promise<DadosGuardia | null> {
  if (!codigoValido(codigo)) return null;
  if (!supabaseConfigurado()) return daDemo(codigo);

  const a = checar(
    await db().from("anfitrias").select("*").eq("codigo", codigo).maybeSingle(),
    "empreendedora pelo código",
  ) as Linha | null;
  if (!a) return null;
  const guardia = paraGuardia(a);

  const linhasExp = (checar(
    await db().from("experiencias").select("*").eq("anfitria_id", guardia.id).order("criado_em", { ascending: false }),
    "experiências da empreendedora",
  ) ?? []) as Linha[];
  const experiencias = linhasExp.map(paraExperiencia);
  if (!experiencias.length) return { guardia, experiencias, pedidos: [], origem: "supabase" };

  const porId = new Map(experiencias.map((e) => [e.id, e]));
  const linhasPed = (checar(
    await db()
      .from("pedidos")
      .select("*")
      .in("experiencia_id", [...porId.keys()])
      .order("criado_em", { ascending: false }),
    "pedidos da empreendedora",
  ) ?? []) as Linha[];

  const pedidos = linhasPed.map((l) => paraPedido(l, porId));
  // A intérprete de cada pedido que pediu uma (vaga aberta = procurando; preenchida = quem vai)
  const vagas = await vagasDosPedidos(pedidos.filter((p) => p.interprete_idioma).map((p) => p.id));
  for (const p of pedidos) p.interprete = vagas.get(p.id) ?? null;
  return { guardia, experiencias, pedidos, origem: "supabase" };
}

// Um pedido dela, com a conversa. null no pedido = não existe ou é de outra guardiã.
export async function carregarPedido(
  codigo: string,
  pedidoId: string,
): Promise<{ dados: DadosGuardia; pedido: PedidoGuardia | null; mensagens: Mensagem[] } | null> {
  const dados = await carregarGuardia(codigo);
  if (!dados) return null;
  const pedido = uuidValido(pedidoId) ? (dados.pedidos.find((p) => p.id === pedidoId) ?? null) : null;
  if (!pedido) return { dados, pedido: null, mensagens: [] };
  const mensagens = checar(
    await db()
      .from("mensagens")
      .select("id, pedido_id, direcao, tipo, idioma_original, texto_original, texto_traduzido, transcricao, criado_em")
      .eq("pedido_id", pedido.id)
      .order("criado_em"),
    "mensagens do pedido",
  ) as Mensagem[];
  return { dados, pedido, mensagens: mensagens ?? [] };
}

// Mês "2026-12" no horário de Salvador
function mesEmSalvador(d: Date): string {
  const partes = new Intl.DateTimeFormat("en-US", { timeZone: "America/Bahia", year: "numeric", month: "2-digit" })
    .formatToParts(d);
  const ano = partes.find((p) => p.type === "year")?.value;
  const mes = partes.find((p) => p.type === "month")?.value;
  return `${ano}-${mes}`;
}

// O pedido entra no mês da data combinada; sem ela, no mês em que chegou.
// (Não existe "realizado_em" no banco: ver relatório da frente.)
function mesDoPedido(p: PedidoGuardia): string | null {
  if (p.data_desejada) return p.data_desejada.slice(0, 7);
  const d = new Date(p.criado_em);
  return Number.isNaN(d.getTime()) ? null : mesEmSalvador(d);
}

export type Resumo = {
  rendaMes: number;
  pedidosNovos: number;
  experienciasNoAr: number;
  realizados: number;
};

// Os 3 números do painel (E5). Chamar depois de ler searchParams ou o banco (Cache Components).
export function resumir(d: DadosGuardia, agora: Date = new Date()): Resumo {
  const mes = mesEmSalvador(agora);
  const realizados = d.pedidos.filter((p) => p.status === "realizado");
  return {
    rendaMes: realizados.filter((p) => mesDoPedido(p) === mes).reduce((soma, p) => soma + (p.valor_total ?? 0), 0),
    pedidosNovos: d.pedidos.filter((p) => p.status === "novo").length,
    // Com a história fora do ar, nenhuma experiência aparece para as turistas
    experienciasNoAr: d.guardia.autorizou_publicacao ? d.experiencias.filter((e) => e.publicada).length : 0,
    realizados: realizados.length,
  };
}
