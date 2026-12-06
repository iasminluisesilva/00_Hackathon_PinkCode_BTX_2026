import { connection, type NextRequest } from "next/server";
import { resolverAnfitria } from "@/lib/anfitrias";
import { ErroApi, lerJson, tratar } from "@/lib/api";
import { traduzirFicha } from "@/lib/ia";
import { checar, checarLinha, db } from "@/lib/supabase";
import { soDigitos, telefoneValido } from "@/lib/telefone";
import type { Sugestao } from "@/lib/tipos";

export const maxDuration = 60;

// A4: todas as experiências da anfitriã, inclusive as pausadas
// GET /api/experiencias?anfitria_id=... (ou ?anfitria_codigo=012)
export async function GET(req: NextRequest) {
  await connection();
  return tratar(async () => {
    const anfitriaId = await resolverAnfitria(req.nextUrl.searchParams);
    const r = await db().from("experiencias").select("*").eq("anfitria_id", anfitriaId)
      .order("criado_em", { ascending: false });
    return Response.json({ experiencias: checar(r, "listar experiências") });
  });
}

// A3: publicar a sugestão escolhida, já traduzida para inglês e espanhol
type Corpo = {
  sugestao: Sugestao;
  ajustes?: {
    titulo?: string;
    descricao?: string;
    preco_pessoa?: number;
    duracao_min?: number;
    min_pessoas?: number;
    max_pessoas?: number | null;
    dias_horarios?: string;
    local_desc?: string;
    lat?: number;
    lng?: number;
  };
  questionario_id?: string;
  anfitria_id?: string; // anfitriã que já existe (login da demo)
  anfitria?: { nome: string; telefone?: string; bairro?: string; historia?: string; consentimento?: boolean }; // cadastro novo
};

export async function POST(req: Request) {
  return tratar(async () => {
    const { sugestao, ajustes = {}, questionario_id, ...quem } = await lerJson<Corpo>(req);
    if (!sugestao?.titulo || !sugestao.tema) throw new ErroApi(400, "Mande a sugestão escolhida em 'sugestao'");

    const anfitriaId = quem.anfitria_id ?? (await cadastrarAnfitria(quem.anfitria, questionario_id));

    // "Vá até elas" precisa de pin no mapa. Sem local, "ambas" vira "elas vêm até você".
    let porta = sugestao.porta;
    const temPin = typeof ajustes.lat === "number" && typeof ajustes.lng === "number";
    if (!temPin && porta === "ambas") porta = "vem_ate_voce";
    if (!temPin && porta === "va_ate_elas") {
      throw new ErroApi(400, "Para 'Vá até elas', mande lat e lng do local em 'ajustes'");
    }

    const pt = {
      titulo: ajustes.titulo ?? sugestao.titulo,
      descricao: ajustes.descricao ?? sugestao.descricao,
      dias_horarios: ajustes.dias_horarios ?? null,
      local_desc: ajustes.local_desc ?? (porta === "vem_ate_voce" ? "No seu hotel, hostel ou Airbnb" : null),
    };
    const { en, es } = await traduzirFicha(pt);

    const nova = checarLinha(
      await db().from("experiencias").insert({
        anfitria_id: anfitriaId,
        questionario_id: questionario_id ?? null,
        tema: sugestao.tema,
        categoria_doc: sugestao.categoria_doc,
        porta,
        titulo_pt: pt.titulo, titulo_en: en.titulo, titulo_es: es.titulo,
        descricao_pt: pt.descricao, descricao_en: en.descricao, descricao_es: es.descricao,
        dias_horarios_pt: pt.dias_horarios, dias_horarios_en: en.dias_horarios, dias_horarios_es: es.dias_horarios,
        local_desc_pt: pt.local_desc, local_desc_en: en.local_desc, local_desc_es: es.local_desc,
        duracao_min: ajustes.duracao_min ?? sugestao.duracao_min,
        preco_pessoa: ajustes.preco_pessoa ?? sugestao.preco_sugerido_pessoa,
        min_pessoas: ajustes.min_pessoas ?? sugestao.min_pessoas ?? 1,
        max_pessoas: ajustes.max_pessoas !== undefined ? ajustes.max_pessoas : sugestao.max_pessoas,
        lat: temPin ? ajustes.lat : null,
        lng: temPin ? ajustes.lng : null,
        exemplo: false,
      }).select("*").single(),
      "publicar experiência",
    );

    if (questionario_id) {
      await db().from("questionarios").update({ status: "publicado", anfitria_id: anfitriaId }).eq("id", questionario_id);
    }

    return Response.json(
      { experiencia: nova, mensagem: "Sua experiência está no ar em português, inglês e espanhol!" },
      { status: 201 },
    );
  });
}

// Cadastro novo pelo app: reaproveita a anfitriã se o telefone já existe
async function cadastrarAnfitria(dados: Corpo["anfitria"], questionarioId?: string): Promise<string> {
  let nome = dados?.nome?.trim();
  let telefone = dados?.telefone ? soDigitos(dados.telefone) : null;
  if (!nome && questionarioId) {
    const q = checar(await db().from("questionarios").select("nome, telefone").eq("id", questionarioId).maybeSingle(), "questionário");
    nome = q?.nome ?? undefined;
    telefone ??= q?.telefone ?? null;
  }
  if (!nome) throw new ErroApi(400, "Mande anfitria_id (já cadastrada) ou anfitria.nome (cadastro novo)");

  if (telefoneValido(telefone)) {
    const ja = checar(await db().from("anfitrias_privado").select("anfitria_id").eq("telefone", telefone).maybeSingle(), "telefone");
    if (ja) return ja.anfitria_id;
  }

  const historia = dados?.historia?.trim() || null;
  const fichaHistoria = historia ? await traduzirFicha({ historia }) : null;
  const codigo = await codigoLivre();
  const nova = checarLinha(
    await db().from("anfitrias").insert({
      codigo,
      nome,
      bairro: dados?.bairro ?? null,
      historia_pt: historia,
      historia_en: fichaHistoria?.en.historia ?? null,
      historia_es: fichaHistoria?.es.historia ?? null,
      exemplo: false,
    }).select("id").single(),
    "cadastrar anfitriã",
  );
  if (telefoneValido(telefone)) {
    checar(
      await db().from("anfitrias_privado").insert({
        anfitria_id: nova.id,
        telefone,
        consentimento_em: dados?.consentimento ? new Date().toISOString() : null,
      }).select("anfitria_id").single(),
      "telefone da anfitriã",
    );
  }
  return nova.id;
}

async function codigoLivre(): Promise<string> {
  for (let i = 0; i < 20; i++) {
    const codigo = String(100 + Math.floor(Math.random() * 900));
    const r = await db().from("anfitrias").select("id").eq("codigo", codigo).maybeSingle();
    if (!checar(r, "código livre")) return codigo;
  }
  throw new Error("Não achei código livre para a anfitriã");
}
