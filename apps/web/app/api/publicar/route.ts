import { randomUUID } from "node:crypto";
import { ErroApi, tratar } from "@/lib/api";
import type { Resposta } from "@/lib/cadastro";
import { traduzirFicha } from "@/lib/traducao";
import { checar, checarLinha, db } from "@/lib/supabase";
import { soDigitos, telefoneValido } from "@/lib/telefone";
import { ONDE, SABERES, type Onde, type ResultadoCadastro, type Saber } from "@/lib/tipos";

export const maxDuration = 60;

// A2 → Publicar: salva a mulher e a experiência, traduzidas para EN e ES, com o áudio da história.
// Corpo: FormData com
//   dados: JSON de /api/cadastro já conferido e ajustado por ela, mais
//          { autorizou: true, telefone?: "71999990000", respostas?: [{ pergunta, texto }],
//            traducoes?: { fonte, en, es } }  ← a prévia de /api/traduzir que ela viu na A2
//   audio: a gravação da pergunta 3 (opcional, mas é o coração da página)
// Também aceita JSON puro (sem áudio) com os mesmos campos de "dados".
type Dados = ResultadoCadastro & {
  autorizou?: boolean;
  telefone?: string;
  respostas?: Resposta[];
  traducoes?: { fonte?: Record<string, unknown>; en?: Record<string, unknown>; es?: Record<string, unknown> };
};

// Usa a tradução que ela viu na prévia, se foi feita exatamente destes textos; senão traduz de novo
function traducaoDaPrevia<K extends string>(t: Dados["traducoes"], pt: Record<K, string>) {
  if (!t?.fonte || !t.en || !t.es) return null;
  const chaves = Object.keys(pt) as K[];
  if (chaves.some((k) => (t.fonte?.[k] ?? "") !== (pt[k] ?? ""))) return null;
  const limpar = (o: Record<string, unknown>) =>
    Object.fromEntries(
      chaves.map((k) => {
        const v = o[k];
        return [k, typeof v === "string" && v.trim() ? v.slice(0, 6000) : null];
      }),
    ) as Record<K, string | null>;
  return { en: limpar(t.en), es: limpar(t.es) };
}

export async function POST(req: Request) {
  return tratar(async () => {
    let dados: Dados;
    let audio: Blob | null = null;
    if ((req.headers.get("content-type") ?? "").includes("multipart/form-data")) {
      const form = await req.formData();
      try {
        dados = JSON.parse(String(form.get("dados") ?? ""));
      } catch {
        throw new ErroApi(400, "Mande o campo 'dados' com o JSON do cadastro");
      }
      const a = form.get("audio");
      if (a instanceof Blob && a.size > 0) audio = a;
    } else {
      dados = await req.json().catch(() => {
        throw new ErroApi(400, "O corpo precisa ser FormData ou JSON");
      });
    }

    // Autorização para publicar a voz e a história (A1, antes da pergunta 3)
    if (dados.autorizou !== true) throw new ErroApi(400, "Sem autorização para publicar a história");
    const exp = dados.experiencia;
    if (!dados.nome?.trim() || !dados.historia?.trim() || !exp?.titulo?.trim()) {
      throw new ErroApi(400, "Faltam nome, história ou título da experiência");
    }
    const saber: Saber = SABERES.includes(dados.saber) ? dados.saber : "historias";
    const onde: Onde = ONDE.includes(exp.onde) ? exp.onde : "vai_ate_voce";

    // 1. Áudio da história no bucket público "historias"
    let audioUrl: string | null = null;
    let aviso: string | undefined;
    if (audio) {
      const ext = (audio instanceof File && audio.name.split(".").pop()) || (audio.type.includes("ogg") ? "ogg" : "webm");
      const caminho = `${randomUUID()}.${ext}`;
      const up = await db().storage.from("historias").upload(caminho, audio, { contentType: audio.type || "audio/webm" });
      if (up.error) {
        console.error(up.error);
        aviso = `O áudio não foi salvo (${up.error.message}). A história foi publicada só em texto.`;
      } else {
        audioUrl = db().storage.from("historias").getPublicUrl(caminho).data.publicUrl;
      }
    }

    // 2. Traduções (as da prévia da A2 ou uma chamada só)
    const pt = { resumo: dados.resumo, historia: dados.historia, titulo: exp.titulo, descricao: exp.descricao };
    const { en, es } = traducaoDaPrevia(dados.traducoes, pt) ?? (await traduzirFicha(pt));

    // 3. A mulher: se o telefone já existe (ensaio da demo), atualiza em vez de duplicar
    const telefone = dados.telefone ? soDigitos(dados.telefone) : null;
    let anfitriaId: string | null = null;
    if (telefoneValido(telefone)) {
      const ja = checar(await db().from("anfitrias_privado").select("anfitria_id").eq("telefone", telefone).maybeSingle(), "telefone");
      anfitriaId = ja?.anfitria_id ?? null;
    }
    const perfil = {
      nome: dados.nome.trim(),
      bairro: dados.bairro?.trim() || null,
      saber,
      historia_pt: pt.historia, historia_en: en.historia, historia_es: es.historia,
      resumo_pt: pt.resumo, resumo_en: en.resumo, resumo_es: es.resumo,
      ...(audioUrl ? { historia_audio_url: audioUrl } : {}),
      autorizou_publicacao: true,
      exemplo: false,
    };
    const anfitria = anfitriaId
      ? checarLinha(await db().from("anfitrias").update(perfil).eq("id", anfitriaId).select("id, codigo, nome").single(), "atualizar anfitriã")
      : checarLinha(await db().from("anfitrias").insert({ ...perfil, codigo: await codigoLivre() }).select("id, codigo, nome").single(), "cadastrar anfitriã");

    if (telefoneValido(telefone)) {
      checar(
        await db().from("anfitrias_privado")
          .upsert({ anfitria_id: anfitria.id, telefone, respostas_cadastro: dados.respostas ?? null })
          .select("anfitria_id"),
        "telefone da anfitriã",
      );
    }

    // 4. A experiência (a anterior dela sai do ar: uma experiência por mulher)
    await db().from("experiencias").update({ publicada: false }).eq("anfitria_id", anfitria.id);
    const experiencia = checarLinha(
      await db().from("experiencias").insert({
        anfitria_id: anfitria.id,
        onde,
        titulo_pt: pt.titulo, titulo_en: en.titulo, titulo_es: es.titulo,
        descricao_pt: pt.descricao, descricao_en: en.descricao, descricao_es: es.descricao,
        duracao_min: exp.duracao_min || null,
        preco_pessoa: exp.preco_sugerido_pessoa || null,
        max_pessoas: exp.max_pessoas || null,
        local_desc: onde === "vai_ate_voce" ? "No seu hotel, hostel ou Airbnb" : dados.bairro?.trim() || null,
      }).select("*").single(),
      "publicar experiência",
    );

    return Response.json(
      {
        anfitria,
        experiencia,
        historia_audio_url: audioUrl,
        mensagem: "Sua história e sua experiência estão no ar em português, inglês e espanhol!",
        aviso,
      },
      { status: 201 },
    );
  });
}

async function codigoLivre(): Promise<string> {
  for (let i = 0; i < 20; i++) {
    const codigo = String(100 + Math.floor(Math.random() * 900));
    const r = await db().from("anfitrias").select("id").eq("codigo", codigo).maybeSingle();
    if (!checar(r, "código livre")) return codigo;
  }
  throw new Error("Não achei código livre para a anfitriã");
}
