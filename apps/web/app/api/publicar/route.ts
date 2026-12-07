import { randomUUID } from "node:crypto";
import { ErroApi, tratar } from "@/lib/api";
import { normalizarPassos, type Resposta } from "@/lib/cadastro";
import { coordenadas } from "@/lib/lugares";
import { traduzirFicha } from "@/lib/traducao";
import { checar, checarLinha, db } from "@/lib/supabase";
import { soDigitos, telefoneValido } from "@/lib/telefone";
import {
  ACESSIBILIDADE,
  EMPREENDEDORA,
  ONDE,
  SABERES,
  type Acessibilidade,
  type Empreendedora,
  type ItemVitrine,
  type Onde,
  type ResultadoCadastro,
  type Saber,
} from "@/lib/tipos";

export const maxDuration = 60;

// E3 → Publicar: salva a mulher e a experiência, traduzidas para EN e ES, com o áudio da história.
// Corpo: FormData com
//   dados: JSON de /api/cadastro já conferido e ajustado por ela, mais
//          { autorizou: true,                       ← checkbox da E1 (obrigatório)
//            telefone?: "71999990000", respostas?: [{ pergunta, texto }],
//            traducoes?: { fonte, en, es },          ← a prévia de /api/traduzir que ela viu na E3
//            acessibilidade?: ["sem_degraus", ...],  ← checklist da E3 (ACESSIBILIDADE)
//            local_desc?: "Curuzu, perto da igreja", ← bairro ou ponto de encontro (só no_espaco_dela)
//            se_ve_empreendedora?: "sim" }           ← pergunta 6 da E2 (EMPREENDEDORA)
//          experiencia.passos?: ["...", ...]          ← "O que a turista vai viver" (até 4)
//   audio: a gravação da pergunta 3 (opcional, mas é o coração da página)
//   foto:  imagem dela (opcional, até 5 MB). Sem foto, a página usa a ilustração.
// Também aceita JSON puro (sem áudio nem foto) com os mesmos campos de "dados".
type Dados = ResultadoCadastro & {
  autorizou?: boolean;
  telefone?: string;
  respostas?: Resposta[];
  traducoes?: { fonte?: Record<string, unknown>; en?: Record<string, unknown>; es?: Record<string, unknown> };
  acessibilidade?: unknown;
  local_desc?: unknown;
  se_ve_empreendedora?: unknown;
};

const FOTO_MAX = 5 * 1024 * 1024;
const FOTO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
  "image/heic": "heic",
  "image/heif": "heif",
};

// Extensão da foto pelo tipo (ou pelo nome, se o navegador não mandou o tipo). SVG não entra.
function extensaoFoto(foto: Blob): string | null {
  if (foto.type) return FOTO_EXT[foto.type] ?? null;
  let ext = foto instanceof File ? foto.name.split(".").pop()?.toLowerCase() : undefined;
  if (ext === "jpeg") ext = "jpg";
  return ext && Object.values(FOTO_EXT).includes(ext) ? ext : null;
}

// Colunas de database/migracao_telas.sql. Enquanto a migração não roda, o banco recusa o
// insert/update (PostgREST PGRST204 ou Postgres 42703): a rota publica sem elas e avisa.
const COLUNAS_NOVAS = ["passos_pt", "acessibilidade", "lat", "lng", "se_ve_empreendedora"];
const CITA_COLUNA_NOVA = new RegExp(`["'](${COLUNAS_NOVAS.join("|")})["']`);
type ErroBanco = { code?: string; message: string } | null;
const faltaColuna = (e: ErroBanco) =>
  !!e && (e.code === "PGRST204" || e.code === "42703" || CITA_COLUNA_NOVA.test(e.message));

const texto = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// "a, b e c"
const juntar = (itens: string[]) =>
  itens.length > 1 ? `${itens.slice(0, -1).join(", ")} e ${itens.at(-1)}` : (itens[0] ?? "");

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
    let foto: Blob | null = null;
    if ((req.headers.get("content-type") ?? "").includes("multipart/form-data")) {
      const form = await req.formData();
      try {
        dados = JSON.parse(String(form.get("dados") ?? ""));
      } catch {
        throw new ErroApi(400, "Mande o campo 'dados' com o JSON do cadastro");
      }
      const a = form.get("audio");
      if (a instanceof Blob && a.size > 0) audio = a;
      const f = form.get("foto");
      if (f instanceof Blob && f.size > 0) foto = f;
    } else {
      dados = await req.json().catch(() => {
        throw new ErroApi(400, "O corpo precisa ser FormData ou JSON");
      });
    }

    // Autorização para publicar a voz e a história (E1, antes da primeira pergunta)
    if (dados.autorizou !== true) throw new ErroApi(400, "Sem autorização para publicar a história");
    const exp = dados.experiencia;
    if (!dados.nome?.trim() || !dados.historia?.trim() || !exp?.titulo?.trim()) {
      throw new ErroApi(400, "Faltam nome, história ou título da experiência");
    }
    const saber: Saber = SABERES.includes(dados.saber) ? dados.saber : "historias";
    const onde: Onde = ONDE.includes(exp.onde) ? exp.onde : "vai_ate_voce";
    const nome = dados.nome.trim();
    const bairro = dados.bairro?.trim() || null;

    const extFoto = foto ? extensaoFoto(foto) : null;
    if (foto && !extFoto) throw new ErroApi(400, "A foto precisa ser uma imagem (JPG, PNG ou WebP)");
    if (foto && foto.size > FOTO_MAX) throw new ErroApi(413, "A foto passa de 5 MB. Escolha uma foto menor.");

    // Campos novos da E2/E3, já validados
    const passos = normalizarPassos(exp.passos);
    const acessibilidade = Array.isArray(dados.acessibilidade)
      ? [...new Set(dados.acessibilidade.filter((a): a is Acessibilidade => (ACESSIBILIDADE as readonly unknown[]).includes(a)))]
      : [];
    const seVe = (EMPREENDEDORA as readonly unknown[]).includes(dados.se_ve_empreendedora)
      ? (dados.se_ve_empreendedora as Empreendedora)
      : null;
    const localDesc =
      onde === "vai_ate_voce" ? "No seu hotel, hostel ou Airbnb" : texto(dados.local_desc, 160) || bairro;
    // Pin do mapa (T3): centro aproximado do bairro ou do ponto de encontro, se a gente conhece
    const pin =
      onde === "no_espaco_dela"
        ? coordenadas({ onde, local_desc: localDesc, bairro, lat: null, lng: null } as ItemVitrine)
        : null;

    const avisos: string[] = [];

    // 1. Áudio da história no bucket público "historias"
    let audioUrl: string | null = null;
    if (audio) {
      const ext = (audio instanceof File && audio.name.split(".").pop()) || (audio.type.includes("ogg") ? "ogg" : "webm");
      const caminho = `${randomUUID()}.${ext}`;
      const up = await db().storage.from("historias").upload(caminho, audio, { contentType: audio.type || "audio/webm" });
      if (up.error) {
        console.error(up.error);
        avisos.push(`O áudio não foi salvo (${up.error.message}). A história foi publicada só em texto.`);
      } else {
        audioUrl = db().storage.from("historias").getPublicUrl(caminho).data.publicUrl;
      }
    }

    // 2. Foto dela no mesmo bucket, em fotos/
    let fotoUrl: string | null = null;
    if (foto && extFoto) {
      const caminho = `fotos/${randomUUID()}.${extFoto}`;
      const up = await db().storage.from("historias").upload(caminho, foto, {
        contentType: extFoto === "jpg" ? "image/jpeg" : `image/${extFoto}`,
      });
      if (up.error) {
        console.error(up.error);
        avisos.push(`A foto não foi salva (${up.error.message}). A sua página usa a ilustração.`);
      } else {
        fotoUrl = db().storage.from("historias").getPublicUrl(caminho).data.publicUrl;
      }
    }

    // 3. Traduções (as da prévia da E3 ou uma chamada só)
    const pt = { resumo: dados.resumo, historia: dados.historia, titulo: exp.titulo, descricao: exp.descricao };
    const { en, es } = traducaoDaPrevia(dados.traducoes, pt) ?? (await traduzirFicha(pt));

    // 4. A mulher: se o telefone já existe (ensaio da demo), atualiza em vez de duplicar
    const telefone = dados.telefone ? soDigitos(dados.telefone) : null;
    let anfitriaId: string | null = null;
    if (telefoneValido(telefone)) {
      const ja = checar(await db().from("anfitrias_privado").select("anfitria_id").eq("telefone", telefone).maybeSingle(), "telefone");
      anfitriaId = ja?.anfitria_id ?? null;
    }
    const perfil = {
      nome,
      bairro,
      saber,
      historia_pt: pt.historia, historia_en: en.historia, historia_es: es.historia,
      resumo_pt: pt.resumo, resumo_en: en.resumo, resumo_es: es.resumo,
      ...(audioUrl ? { historia_audio_url: audioUrl } : {}),
      ...(fotoUrl
        ? { foto_url: fotoUrl, foto_desc_pt: `Foto de ${nome}`, foto_desc_en: `Photo of ${nome}`, foto_desc_es: `Foto de ${nome}` }
        : {}),
      autorizou_publicacao: true,
      exemplo: false,
    };
    const perfilNovo = seVe ? { se_ve_empreendedora: seVe } : {};
    const codigo = anfitriaId ? null : await codigoLivre();
    const salvarAnfitria = (extra: Record<string, unknown>) =>
      anfitriaId
        ? db().from("anfitrias").update({ ...perfil, ...extra }).eq("id", anfitriaId).select("id, codigo, nome").single()
        : db().from("anfitrias").insert({ ...perfil, ...extra, codigo }).select("id, codigo, nome").single();
    let ra = await salvarAnfitria(perfilNovo);
    const semEmpreendedora = seVe !== null && faltaColuna(ra.error);
    if (semEmpreendedora) ra = await salvarAnfitria({});
    const anfitria = checarLinha(ra, anfitriaId ? "atualizar anfitriã" : "cadastrar anfitriã");

    if (telefoneValido(telefone)) {
      checar(
        await db().from("anfitrias_privado")
          .upsert({ anfitria_id: anfitria.id, telefone, respostas_cadastro: dados.respostas ?? null })
          .select("anfitria_id"),
        "telefone da anfitriã",
      );
    }

    // 5. A experiência (a anterior dela sai do ar: uma experiência por mulher)
    await db().from("experiencias").update({ publicada: false }).eq("anfitria_id", anfitria.id);
    const experienciaBase = {
      anfitria_id: anfitria.id,
      onde,
      titulo_pt: pt.titulo, titulo_en: en.titulo, titulo_es: es.titulo,
      descricao_pt: pt.descricao, descricao_en: en.descricao, descricao_es: es.descricao,
      duracao_min: exp.duracao_min || null,
      preco_pessoa: exp.preco_sugerido_pessoa || null,
      max_pessoas: exp.max_pessoas || null,
      local_desc: localDesc,
    };
    const experienciaNova = {
      ...(passos.length ? { passos_pt: passos } : {}),
      ...(acessibilidade.length ? { acessibilidade } : {}),
      ...(pin ? { lat: pin[0], lng: pin[1] } : {}),
    };
    const salvarExperiencia = (extra: Record<string, unknown>) =>
      db().from("experiencias").insert({ ...experienciaBase, ...extra }).select("*").single();
    let re = await salvarExperiencia(experienciaNova);
    const semCamposNovos = Object.keys(experienciaNova).length > 0 && faltaColuna(re.error);
    if (semCamposNovos) re = await salvarExperiencia({});
    const experiencia = checarLinha(re, "publicar experiência");

    if (semEmpreendedora || semCamposNovos) {
      console.warn("Publicar: o banco ainda não tem as colunas de database/migracao_telas.sql");
      // O pin do mapa não entra no aviso: sem lat/lng, o mapa usa o bairro (lib/lugares.ts)
      const faltou = [
        semCamposNovos && passos.length ? "os passos da experiência" : "",
        semCamposNovos && acessibilidade.length ? "a acessibilidade" : "",
        semEmpreendedora ? "a resposta sobre empreender" : "",
      ].filter(Boolean);
      if (faltou.length) {
        avisos.push(
          `A sua página está no ar, mas ${juntar(faltou)} ainda não ${faltou.length > 1 ? "foram salvos" : "foi salvo"}: ` +
            "falta rodar database/migracao_telas.sql no Supabase.",
        );
      }
    }

    return Response.json(
      {
        anfitria,
        experiencia,
        historia_audio_url: audioUrl,
        foto_url: fotoUrl,
        mensagem: "Sua história e sua experiência estão no ar em português, inglês e espanhol!",
        aviso: avisos.length ? avisos.join(" ") : undefined,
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
