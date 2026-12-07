import "server-only";
import { io } from "next/cache";
import { VITRINE_DEMO } from "./demo";
import { idiomaInterprete, type IdiomaInterprete } from "./precos";
import { checar, db, supabaseConfigurado } from "./supabase";
import { SABERES, type Onde, type Saber } from "./tipos";

// Painel da intérprete (RESERVA_E_INTERPRETES.md, I1 a I4). Só no servidor: vagas, pedidos e
// necessidades da turista não são públicos (RLS), então usam a service role.
//
// Enquanto database/migracao_interpretes.sql não roda (ou sem Supabase), tudo vem da demonstração
// abaixo: duas intérpretes, três vagas abertas e alguns trabalhos delas (para a agenda e os ganhos
// não ficarem vazios). Aceitar uma vaga muda só a tela.

export type OrigemInterprete = "supabase" | "demo";

export type Interprete = {
  id: string;
  nome: string;
  bairro: string | null;
  foto_url: string | null;
  sobre: string | null; // "Estudante de Letras na UFBA"
  idiomas: IdiomaInterprete[];
  libras_certificada: boolean;
  verificada: boolean;
  bairros_atende: string[] | null; // null ou vazio: atende Salvador toda
  exemplo: boolean;
};

export type StatusVaga = "aberta" | "preenchida" | "expirada";

export type Vaga = {
  id: string;
  pedido_id: string;
  idioma: IdiomaInterprete;
  valor: number; // o que a intérprete recebe
  status: StatusVaga;
  interprete_id: string | null;
  interprete_nome: string | null;
  aberta_em: string;
  expira_em: string | null;
  // Do pedido
  pedido_status: string;
  pessoas: number | null;
  data_desejada: string | null; // "2026-12-12"
  necessidades: string | null;
  // Da experiência e da guardiã (para ela já chegar sabendo o contexto)
  titulo: string;
  onde: Onde;
  duracao_min: number | null;
  local_desc: string | null;
  passos: string[];
  guardia: {
    codigo: string;
    nome: string;
    bairro: string | null;
    saber: Saber;
    foto_url: string | null;
    resumo: string | null;
    historia: string | null;
  };
};

type Linha = Record<string, unknown>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const idValido = (v: string | null | undefined): v is string => Boolean(v && UUID.test(v));

// Tabela ou coluna que ainda não existe: PostgREST (PGRST205, PGRST204) e Postgres (42P01, 42703)
const FALTA_MIGRACAO = ["PGRST205", "PGRST204", "42P01", "42703"];
export const faltaMigracao = (e: { code?: string } | null | undefined) => FALTA_MIGRACAO.includes(e?.code ?? "");

// Rodízio justo: nas primeiras 6h, a vaga aparece só para quem fez menos trabalhos no mês
const RODIZIO_HORAS = 6;

const numero = (v: unknown): number | null => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
const texto = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v : null);
const lista = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

// ── Demonstração ───────────────────────────────────────────────────────────────────────────────
// Os mesmos ids do seed (database/migracao_interpretes.sql): o link de uma intérprete funciona
// antes e depois da migração.

export const INTERPRETES_DEMO: Interprete[] = [
  {
    id: "7d1e5a10-0000-4000-8000-000000000001",
    nome: "Júlia",
    bairro: "Federação",
    foto_url: null,
    sobre: "Estudante de Letras (inglês e espanhol) na UFBA",
    idiomas: ["en", "es"],
    libras_certificada: false,
    verificada: true,
    bairros_atende: null,
    exemplo: true,
  },
  {
    id: "7d1e5a10-0000-4000-8000-000000000002",
    nome: "Rita",
    bairro: "Liberdade",
    foto_url: null,
    sobre: "Tradutora e intérprete de Libras certificada",
    idiomas: ["libras"],
    libras_certificada: true,
    verificada: true,
    bairros_atende: null,
    exemplo: true,
  },
];

// Próximo sábado (ou o outro, se faltar menos de 48h), mais `dias`, no formato YYYY-MM-DD
function diaDemo(dias: number, agora: Date): string {
  const d = new Date(agora);
  d.setUTCDate(d.getUTCDate() + ((6 - d.getUTCDay() + 7) % 7 || 7) + dias);
  if (d.getTime() - agora.getTime() < 72 * 3600_000) d.setUTCDate(d.getUTCDate() + 7);
  return d.toISOString().slice(0, 10);
}

function vagasDemo(agora: Date): Vaga[] {
  const de = (codigo: string) => VITRINE_DEMO.find((i) => i.codigo === codigo)!;
  const [julia, rita] = INTERPRETES_DEMO;
  const passado = (dias: number) => hojeEmSalvador(new Date(agora.getTime() - dias * 86_400_000));
  const montar = (
    n: number,
    codigo: string,
    idioma: IdiomaInterprete,
    pessoas: number,
    dia: string,
    necessidades: string | null,
    abertaHaHoras: number,
    dela?: { ela: Interprete; pedido: "aceito" | "realizado" },
  ): Vaga => {
    const i = de(codigo);
    const horas = Math.ceil((i.duracao_min ?? 120) / 60);
    return {
      id: `7d1e5a10-0000-4000-8000-0000000001${String(n).padStart(2, "0")}`,
      pedido_id: `7d1e5a10-0000-4000-8000-0000000002${String(n).padStart(2, "0")}`,
      idioma,
      valor: (idioma === "libras" ? 60 : 40) * horas,
      status: dela ? "preenchida" : "aberta",
      interprete_id: dela?.ela.id ?? null,
      interprete_nome: dela?.ela.nome ?? null,
      aberta_em: new Date(agora.getTime() - abertaHaHoras * 3600_000).toISOString(),
      expira_em: null,
      pedido_status: dela?.pedido ?? "aceito",
      pessoas,
      data_desejada: dia,
      necessidades,
      titulo: i.titulo_pt,
      onde: i.onde,
      duracao_min: i.duracao_min,
      local_desc: i.local_desc,
      passos: i.passos_pt ?? [],
      guardia: {
        codigo: i.codigo,
        nome: i.nome,
        bairro: i.bairro,
        saber: i.saber,
        foto_url: i.foto_url,
        resumo: i.resumo_pt,
        historia: i.historia_pt,
      },
    };
  };
  return [
    montar(1, "030", "en", 2, diaDemo(0, agora), null, 2),
    montar(2, "012", "libras", 4, diaDemo(1, agora), "Duas pessoas surdas no grupo. Preferem ficar de frente para a cozinha.", 10),
    montar(3, "021", "es", 3, diaDemo(7, agora), null, 20),
    // Já são delas: confirmadas (agenda e "a receber") e realizadas (ganhos)
    montar(4, "021", "es", 2, diaDemo(3, agora), null, 40, { ela: julia, pedido: "aceito" }),
    montar(5, "030", "en", 3, passado(2), null, 200, { ela: julia, pedido: "realizado" }),
    montar(6, "012", "en", 4, passado(13), null, 400, { ela: julia, pedido: "realizado" }),
    montar(7, "021", "es", 2, passado(27), null, 700, { ela: julia, pedido: "realizado" }),
    montar(8, "030", "en", 2, passado(41), null, 1000, { ela: julia, pedido: "realizado" }),
    montar(9, "012", "libras", 5, diaDemo(5, agora), "Uma pessoa surda e uma ouvinte que não fala português.", 50, {
      ela: rita,
      pedido: "aceito",
    }),
    montar(10, "012", "libras", 3, passado(6), "Duas pessoas surdas no grupo.", 300, { ela: rita, pedido: "realizado" }),
    montar(11, "030", "libras", 2, passado(20), null, 600, { ela: rita, pedido: "realizado" }),
  ];
}

// ── Leitura das linhas do banco ───────────────────────────────────────────────────────────────

function paraInterprete(l: Linha): Interprete {
  return {
    id: String(l.id),
    nome: String(l.nome ?? ""),
    bairro: texto(l.bairro),
    foto_url: texto(l.foto_url),
    sobre: texto(l.sobre),
    idiomas: lista(l.idiomas).map(idiomaInterprete).filter((x): x is IdiomaInterprete => x !== null),
    libras_certificada: l.libras_certificada === true,
    verificada: l.verificada === true,
    bairros_atende: lista(l.bairros_atende).length ? lista(l.bairros_atende) : null,
    exemplo: l.exemplo !== false,
  };
}

// Linha de vagas_interprete com pedido → experiência → guardiã e a intérprete (SELECT_VAGA)
function paraVaga(l: Linha): Vaga | null {
  const idioma = idiomaInterprete(l.idioma);
  const pedido = l.pedido as Linha | null;
  const exp = pedido?.experiencia as Linha | null;
  const a = exp?.anfitria as Linha | null;
  if (!idioma || !pedido || !exp || !a) return null;
  const status = l.status as StatusVaga;
  const saber = a.saber as Saber;
  return {
    id: String(l.id),
    pedido_id: String(pedido.id),
    idioma,
    valor: numero(l.valor) ?? 0,
    status: ["aberta", "preenchida", "expirada"].includes(status) ? status : "aberta",
    interprete_id: texto(l.interprete_id),
    interprete_nome: texto((l.interprete as Linha | null)?.nome),
    aberta_em: String(l.aberta_em ?? ""),
    expira_em: texto(l.expira_em),
    pedido_status: String(pedido.status ?? "novo"),
    pessoas: numero(pedido.pessoas),
    data_desejada: texto(pedido.data_desejada),
    necessidades: texto(pedido.necessidades),
    titulo: String(exp.titulo_pt ?? ""),
    onde: exp.onde === "no_espaco_dela" ? "no_espaco_dela" : "vai_ate_voce",
    duracao_min: numero(exp.duracao_min),
    local_desc: texto(exp.local_desc),
    passos: lista(exp.passos_pt),
    guardia: {
      codigo: String(a.codigo ?? ""),
      nome: String(a.nome ?? ""),
      bairro: texto(a.bairro),
      saber: SABERES.includes(saber) ? saber : "historias",
      foto_url: texto(a.foto_url),
      resumo: texto(a.resumo_pt),
      historia: texto(a.historia_pt),
    },
  };
}

const SELECT_VAGA =
  "*, interprete:interpretes(nome), pedido:pedidos(*, experiencia:experiencias(*, anfitria:anfitrias(*)))";

// ── Consultas ─────────────────────────────────────────────────────────────────────────────────

export type DadosInterprete = {
  interprete: Interprete;
  vagas: Vaga[]; // mural: abertas e compatíveis com ela, da mais próxima para a mais distante
  minhas: Vaga[]; // agenda: as que ela aceitou
  origem: OrigemInterprete;
};

// As intérpretes da entrada (I0). Demo enquanto a tabela não existe.
export async function listarInterpretes(): Promise<{ lista: Interprete[]; origem: OrigemInterprete }> {
  if (!supabaseConfigurado()) return { lista: INTERPRETES_DEMO, origem: "demo" };
  const r = await db().from("interpretes").select("*").eq("ativa", true).order("nome");
  if (faltaMigracao(r.error)) return { lista: INTERPRETES_DEMO, origem: "demo" };
  const linhas = (checar(r, "intérpretes") ?? []) as Linha[];
  return { lista: linhas.map(paraInterprete), origem: "supabase" };
}

const mesDe = (iso: string | null) => (iso ? iso.slice(0, 7) : null);
const hojeEmSalvador = (agora: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bahia" }).format(agora); // "2026-12-07"

// Ela vê a vaga? Mesmo idioma, não expirou, sem outro trabalho no mesmo dia e o rodízio justo
function compativel(
  v: Vaga,
  ela: Interprete,
  ocupados: Set<string>,
  trabalhosNoMes: Map<string, number>,
  colegas: Interprete[],
  agora: Date,
): boolean {
  if (v.status !== "aberta" || !ela.idiomas.includes(v.idioma)) return false;
  if (v.expira_em && new Date(v.expira_em) < agora) return false;
  if (v.data_desejada && (v.data_desejada < hojeEmSalvador(agora) || ocupados.has(v.data_desejada))) return false;
  if (ela.bairros_atende && v.onde === "no_espaco_dela" && v.guardia.bairro && !ela.bairros_atende.includes(v.guardia.bairro)) {
    return false;
  }
  const horasAberta = (agora.getTime() - new Date(v.aberta_em).getTime()) / 3600_000;
  if (horasAberta < RODIZIO_HORAS) {
    const doIdioma = colegas.filter((c) => c.verificada && c.idiomas.includes(v.idioma));
    const menor = Math.min(...doIdioma.map((c) => trabalhosNoMes.get(c.id) ?? 0));
    if ((trabalhosNoMes.get(ela.id) ?? 0) > menor) return false;
  }
  return true;
}

function montar(ela: Interprete, todas: Vaga[], colegas: Interprete[], origem: OrigemInterprete, agora: Date): DadosInterprete {
  const mes = hojeEmSalvador(agora).slice(0, 7);
  const minhas = todas
    .filter((v) => v.interprete_id === ela.id && v.status === "preenchida")
    .sort((a, b) => (a.data_desejada ?? "9").localeCompare(b.data_desejada ?? "9"));
  const ocupados = new Set(
    minhas.filter((v) => v.pedido_status !== "cancelado" && v.data_desejada).map((v) => v.data_desejada!),
  );
  const trabalhosNoMes = new Map<string, number>();
  for (const v of todas) {
    if (v.status === "preenchida" && v.interprete_id && mesDe(v.data_desejada) === mes) {
      trabalhosNoMes.set(v.interprete_id, (trabalhosNoMes.get(v.interprete_id) ?? 0) + 1);
    }
  }
  const vagas = todas
    .filter((v) => compativel(v, ela, ocupados, trabalhosNoMes, colegas, agora))
    .sort((a, b) => (a.data_desejada ?? "9").localeCompare(b.data_desejada ?? "9"));
  return { interprete: ela, vagas, minhas, origem };
}

// Mural (I2) e agenda (I4) de uma intérprete. null = não existe.
export async function carregarInterprete(id: string, quando?: Date): Promise<DadosInterprete | null> {
  if (!idValido(id)) return null;
  // Cache Components: a hora vem de cada pedido, não do prerender (sem isso, a demo quebra sem banco)
  await io();
  const agora = quando ?? new Date();
  const demo = () => {
    const ela = INTERPRETES_DEMO.find((i) => i.id === id);
    return ela ? montar(ela, vagasDemo(agora), INTERPRETES_DEMO, "demo", agora) : null;
  };
  if (!supabaseConfigurado()) return demo();

  const rEla = await db().from("interpretes").select("*").eq("id", id).maybeSingle();
  if (faltaMigracao(rEla.error)) return demo();
  const linha = checar(rEla, "intérprete") as Linha | null;
  if (!linha) return null;
  const ela = paraInterprete(linha);

  const colegas = ((checar(await db().from("interpretes").select("*").eq("ativa", true), "intérpretes") ?? []) as Linha[]).map(
    paraInterprete,
  );
  // Todas as vagas: o mural precisa das abertas, a agenda das dela e o rodízio das preenchidas do mês.
  // Na escala do piloto são poucas linhas; com volume, filtrar por data aqui.
  const linhas = (checar(
    await db().from("vagas_interprete").select(SELECT_VAGA).order("aberta_em", { ascending: false }),
    "vagas",
  ) ?? []) as Linha[];
  const vagas = linhas.map(paraVaga).filter((v): v is Vaga => v !== null);
  return montar(ela, vagas, colegas, "supabase", agora);
}

// Uma vaga (I3), para quem está olhando. null = não existe.
export async function carregarVaga(
  interpreteId: string,
  vagaId: string,
  agora?: Date,
): Promise<{ dados: DadosInterprete; vaga: Vaga | null } | null> {
  const dados = await carregarInterprete(interpreteId, agora);
  if (!dados) return null;
  if (!idValido(vagaId)) return { dados, vaga: null };
  // A vaga que ela vê no mural ou que já é dela. Fora disso (de outra pessoa, de outro idioma), não mostra.
  const vaga = [...dados.vagas, ...dados.minhas].find((v) => v.id === vagaId) ?? null;
  if (vaga || dados.origem === "demo") return { dados, vaga };
  // Vaga que acabou de ser preenchida por outra: mostra o aviso em vez de "não encontrada"
  const r = await db().from("vagas_interprete").select(SELECT_VAGA).eq("id", vagaId).maybeSingle();
  const outra = paraVaga((checar(r, "vaga") ?? {}) as Linha);
  return { dados, vaga: outra && dados.interprete.idiomas.includes(outra.idioma) ? outra : null };
}

// ── Lado da guardiã (E6): a intérprete de cada pedido ───────────────────────────────────────────

export type InterpreteDoPedido = { status: StatusVaga; nome: string | null };

// Vagas dos pedidos, por id do pedido. Sem a tabela (migração não rodou), volta vazio.
export async function vagasDosPedidos(pedidoIds: string[]): Promise<Map<string, InterpreteDoPedido>> {
  const mapa = new Map<string, InterpreteDoPedido>();
  if (!pedidoIds.length || !supabaseConfigurado()) return mapa;
  const r = await db()
    .from("vagas_interprete")
    .select("pedido_id, status, aberta_em, interprete:interpretes(nome)")
    .in("pedido_id", pedidoIds)
    .order("aberta_em", { ascending: true });
  if (faltaMigracao(r.error)) return mapa;
  for (const l of (checar(r, "vagas dos pedidos") ?? []) as Linha[]) {
    const status = l.status as StatusVaga;
    // A mais recente vence (uma vaga devolvida pode ter sido reaberta)
    mapa.set(String(l.pedido_id), {
      status: ["aberta", "preenchida", "expirada"].includes(status) ? status : "aberta",
      nome: texto((l.interprete as Linha | null)?.nome),
    });
  }
  return mapa;
}
