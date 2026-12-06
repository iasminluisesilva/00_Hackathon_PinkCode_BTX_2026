import "server-only";
import { randomUUID } from "node:crypto";
import { ErroApi } from "./api";
import { transcrever, traduzir } from "./ia";
import { checar, checarLinha, db } from "./supabase";
import { telefoneValido, variantesTelefone } from "./telefone";
import { NOME_IDIOMA_PT, TEXTOS, idiomaSuportado } from "./textos";
import type { Canal, Idioma, Mensagem, Pedido } from "./tipos";
import { baixarMidia, enviarTexto, whatsappConfigurado } from "./whatsapp";

// Lógica única da conversa traduzida: o webhook do WhatsApp e o chat simulado (plano B) chamam
// processarMensagem. A diferença é só o canal: no simulado nada sai para o WhatsApp.

export type Papel = "turista" | "anfitria";

export type Entrada = {
  canal: Canal;
  de?: string; // telefone (WhatsApp) ou id da turista no simulado
  nome?: string; // nome do perfil do WhatsApp ou digitado no chat
  texto?: string;
  audio?: { mediaId?: string; arquivo?: Blob; nomeArquivo?: string };
  codigo?: string; // código da experiência, se não vier "#101" no texto
  contextId?: string; // WhatsApp: id da mensagem que a pessoa marcou ao responder
  waId?: string; // WhatsApp: id da mensagem recebida
  papel?: Papel; // app e chat: quem fala (pula a identificação pelo telefone)
  pedidoId?: string; // app e chat: conversa já aberta
};

export type Saida =
  | { status: "ok"; pedido: Pedido; mensagem: Mensagem; novoPedido: boolean; aviso?: string }
  | { status: "ignorada" | "sem_pedido" | "sem_conteudo"; motivo: string };

// Campos do pedido que podem sair da API (sem o telefone da turista)
export const SELECT_PEDIDO =
  "id, experiencia_id, anfitria_id, canal, turista_nome, idioma_turista, data_desejada, pessoas, " +
  "local_cliente, com_interprete, status, valor_total, criado_em, " +
  "experiencia:experiencias(codigo, titulo_pt, titulo_en, titulo_es), anfitria:anfitrias(nome)";

type PedidoInterno = Pedido & { turista_tel: string | null };

function semTelefone(p: PedidoInterno): Pedido {
  const copia: Partial<PedidoInterno> = { ...p };
  delete copia.turista_tel;
  return copia as Pedido;
}

function consultaPedido() {
  return db().from("pedidos").select(`${SELECT_PEDIDO}, turista_tel`);
}
async function um(consulta: PromiseLike<{ data: unknown; error: { message: string } | null }>) {
  return checar(await consulta, "buscar pedido") as PedidoInterno | null;
}

export async function pedidoPorId(id: string) {
  return um(consultaPedido().eq("id", id).maybeSingle());
}

async function pedidoPelaMensagemMarcada(contextId: string) {
  const r = await db().from("mensagens").select("pedido_id").eq("wa_id_enviada", contextId).limit(1).maybeSingle();
  const pedidoId = checar(r, "mensagem marcada")?.pedido_id;
  return pedidoId ? pedidoPorId(pedidoId) : null;
}

async function pedidoAbertoDaAnfitria(anfitriaId: string) {
  return um(
    consultaPedido().eq("anfitria_id", anfitriaId).in("status", ["novo", "aceito"])
      .order("criado_em", { ascending: false }).limit(1).maybeSingle(),
  );
}

async function pedidoAbertoDaTurista(de: string, canal: Canal) {
  const tels = canal === "whatsapp" ? variantesTelefone(de) : [de];
  return um(
    consultaPedido().in("turista_tel", tels).in("status", ["novo", "aceito"])
      .order("criado_em", { ascending: false }).limit(1).maybeSingle(),
  );
}

// Abre (ou reaproveita) o pedido da turista para a experiência com esse código
async function abrirPedido(e: Entrada, codigo: string, idioma: Idioma, texto: string) {
  const exp = checar(
    await db().from("experiencias").select("id").eq("codigo", codigo).eq("publicada", true).maybeSingle(),
    "experiência pelo código",
  );
  if (!exp || !e.de) return null;

  const tels = e.canal === "whatsapp" ? variantesTelefone(e.de) : [e.de];
  const existente = await um(
    consultaPedido().eq("experiencia_id", exp.id).in("turista_tel", tels).in("status", ["novo", "aceito"])
      .order("criado_em", { ascending: false }).limit(1).maybeSingle(),
  );
  if (existente) return { pedido: existente, novo: false };

  const pessoas = Number(texto.match(/(\d{1,3})\s*(pessoas|people|persons|personas|pax|amigas|amigos|friends)/i)?.[1]);
  const criado = checarLinha(
    await db().from("pedidos").insert({
      experiencia_id: exp.id,
      canal: e.canal,
      turista_nome: e.nome?.trim() || null,
      turista_tel: e.de,
      idioma_turista: idioma,
      pessoas: pessoas > 0 ? pessoas : null,
    }).select("id").single(),
    "criar pedido",
  );
  return { pedido: (await pedidoPorId(criado.id))!, novo: true };
}

async function telefoneDaAnfitria(anfitriaId: string) {
  const r = await db().from("anfitrias_privado").select("telefone").eq("anfitria_id", anfitriaId).maybeSingle();
  return checar(r, "telefone da anfitriã")?.telefone ?? null;
}

// Manda pelo WhatsApp quando o canal é real; no simulado (ou sem WhatsApp configurado) só gera um id.
// Falha de envio não derruba a conversa: a mensagem fica salva e o erro volta como aviso.
async function enviar(canal: Canal, para: string | null, texto: string): Promise<{ id: string | null; aviso?: string }> {
  if (canal !== "whatsapp" || !whatsappConfigurado() || !telefoneValido(para)) {
    return { id: `sim_${randomUUID()}` };
  }
  try {
    return { id: await enviarTexto(para, texto) };
  } catch (err) {
    console.error(err);
    return { id: null, aviso: err instanceof Error ? err.message : String(err) };
  }
}

async function guardarAudio(pedidoId: string, audio: Blob, nomeArquivo: string) {
  try {
    const ext = nomeArquivo.split(".").pop() || "ogg";
    const caminho = `${pedidoId}/${randomUUID()}.${ext}`;
    const r = await db().storage.from("audios").upload(caminho, audio, { contentType: audio.type || "audio/ogg" });
    if (r.error) throw r.error;
    return caminho;
  } catch (err) {
    console.error("áudio não foi guardado:", err);
    return null;
  }
}

const original = (texto: string, idioma: string, destino: string) =>
  idioma === destino ? "" : `\n\n_Original: ${texto}_`;

export async function processarMensagem(e: Entrada): Promise<Saida> {
  // 0. A Meta reenvia quando demora: ignora o que já foi processado
  if (e.waId) {
    const r = await db().from("mensagens").select("id").eq("wa_id_recebida", e.waId).maybeSingle();
    if (checar(r, "mensagem repetida")) return { status: "ignorada", motivo: "mensagem repetida" };
  }

  // 1. Conteúdo: áudio vira texto (a transcrição também é a legenda, RA09)
  let texto = e.texto?.trim() ?? "";
  let audio: Blob | null = null;
  if (e.audio) {
    if (e.audio.arquivo) audio = e.audio.arquivo;
    else if (e.audio.mediaId) audio = await baixarMidia(e.audio.mediaId);
    if (audio) texto = await transcrever(audio, e.audio.nomeArquivo ?? "audio.ogg");
  }
  if (!texto) return { status: "sem_conteudo", motivo: "mensagem vazia" };
  const tipo = audio ? "audio" : "texto";

  // 2. Quem está falando
  let papel = e.papel;
  let anfitriaId: string | null = null;
  if (!papel) {
    if (!e.de) throw new ErroApi(400, "Falta quem mandou a mensagem");
    const r = await db().from("anfitrias_privado").select("anfitria_id")
      .in("telefone", variantesTelefone(e.de)).limit(1).maybeSingle();
    anfitriaId = checar(r, "identificar anfitriã")?.anfitria_id ?? null;
    papel = anfitriaId ? "anfitria" : "turista";
  }

  // 3. Qual pedido (conversa)
  let pedido: PedidoInterno | null = null;
  if (e.pedidoId) {
    pedido = await pedidoPorId(e.pedidoId);
    if (!pedido) throw new ErroApi(404, "Pedido não encontrado");
  } else if (e.contextId) {
    pedido = await pedidoPelaMensagemMarcada(e.contextId);
  }

  let novoPedido = false;
  let tradu: { idioma_original: string; traducao: string };
  let destino: string | null;
  let corpo: string;
  const prefixoAudio = audio ? "🎙 " : "";

  if (papel === "turista") {
    tradu = await traduzir(texto, "pt");
    const idioma = idiomaSuportado(tradu.idioma_original) ?? pedido?.idioma_turista ?? "en";
    const codigo = e.codigo ?? texto.match(/#\s?(\d{2,6})/)?.[1];
    if (codigo && pedido?.experiencia?.codigo !== codigo) {
      const aberto = await abrirPedido(e, codigo, idioma, texto);
      if (aberto) ({ pedido, novo: novoPedido } = aberto);
    }
    if (!pedido && e.de) pedido = await pedidoAbertoDaTurista(e.de, e.canal);
    if (!pedido) {
      await enviar(e.canal, e.de ?? null, TEXTOS.semPedido(process.env.NEXT_PUBLIC_SITE_URL ?? ""));
      return { status: "sem_pedido", motivo: "sem código de experiência e sem conversa aberta" };
    }

    const exp = pedido.experiencia!;
    const quem = pedido.turista_nome || "Turista";
    destino = await telefoneDaAnfitria(pedido.anfitria_id);
    corpo = novoPedido
      ? `📩 *Novo pedido* · ${exp.titulo_pt} (#${exp.codigo})\n` +
        `De: ${quem} · fala ${NOME_IDIOMA_PT[tradu.idioma_original] ?? tradu.idioma_original}` +
        (pedido.pessoas ? ` · ${pedido.pessoas} pessoas` : "") +
        `\n\n${prefixoAudio}${tradu.traducao}${original(texto, tradu.idioma_original, "pt")}` +
        `\n\n↩️ Para responder, toque e segure esta mensagem e escolha "Responder".`
      : `💬 *${quem}* (#${exp.codigo}):\n${prefixoAudio}${tradu.traducao}${original(texto, tradu.idioma_original, "pt")}`;
  } else {
    if (!pedido && anfitriaId) pedido = await pedidoAbertoDaAnfitria(anfitriaId);
    if (!pedido) {
      await enviar(e.canal, e.de ?? null, TEXTOS.anfitriaSemPedido);
      return { status: "sem_pedido", motivo: "anfitriã sem pedido aberto" };
    }
    tradu = await traduzir(texto, pedido.idioma_turista);
    destino = pedido.turista_tel;
    corpo = `💬 *${pedido.anfitria?.nome ?? "Anfitriã"}*:\n${prefixoAudio}${tradu.traducao}` +
      original(texto, tradu.idioma_original, pedido.idioma_turista);
  }

  // 4. Encaminha e guarda tudo
  const envio = await enviar(pedido.canal, destino, corpo);
  const audioPath = audio ? await guardarAudio(pedido.id, audio, e.audio?.nomeArquivo ?? "audio.ogg") : null;
  const mensagem = checar(
    await db().from("mensagens").insert({
      pedido_id: pedido.id,
      direcao: papel === "turista" ? "turista_para_anfitria" : "anfitria_para_turista",
      tipo,
      idioma_original: tradu.idioma_original,
      idioma_destino: papel === "turista" ? "pt" : pedido.idioma_turista,
      texto_original: texto,
      texto_traduzido: tradu.traducao,
      transcricao: audio ? texto : null,
      audio_path: audioPath,
      wa_id_recebida: e.waId ?? null,
      wa_id_enviada: envio.id,
    }).select().single(),
    "salvar mensagem",
  ) as Mensagem;

  // Primeira mensagem: confirma para a turista, no idioma dela
  if (novoPedido) {
    await enviar(pedido.canal, pedido.turista_tel,
      TEXTOS.pedidoEnviado[pedido.idioma_turista](pedido.anfitria?.nome ?? "a anfitriã"));
  }

  const publico = semTelefone(pedido);
  return { status: "ok", pedido: publico, mensagem, novoPedido, aviso: envio.aviso };
}

// Aceitar / recusar (A5): atualiza o status e avisa a turista no idioma dela
export async function mudarStatus(pedidoId: string, status: "aceito" | "recusado" | "realizado" | "cancelado") {
  const pedido = await pedidoPorId(pedidoId);
  if (!pedido) throw new ErroApi(404, "Pedido não encontrado");
  checar(await db().from("pedidos").update({ status }).eq("id", pedidoId).select("id").single(), "mudar status");

  let aviso: string | undefined;
  const molde = status === "aceito" ? TEXTOS.pedidoAceito : status === "recusado" ? TEXTOS.pedidoRecusado : null;
  if (molde && pedido.experiencia) {
    const nome = pedido.anfitria?.nome ?? "A anfitriã";
    const idioma = pedido.idioma_turista;
    const titulo = pedido.experiencia[`titulo_${idioma}`] ?? pedido.experiencia.titulo_pt;
    const texto = molde[idioma](nome, titulo);
    const envio = await enviar(pedido.canal, pedido.turista_tel, texto);
    aviso = envio.aviso;
    checar(
      await db().from("mensagens").insert({
        pedido_id: pedido.id,
        direcao: "anfitria_para_turista",
        idioma_original: "pt",
        idioma_destino: idioma,
        texto_original: molde.pt(nome, pedido.experiencia.titulo_pt),
        texto_traduzido: texto,
        wa_id_enviada: envio.id,
      }).select("id").single(),
      "salvar aviso de status",
    );
  }
  const atualizado = (await pedidoPorId(pedidoId))!;
  const publico = semTelefone(atualizado);
  return { pedido: publico, aviso };
}

// Conversa completa para a T5 e a A5: pedido + mensagens (com link temporário dos áudios)
export async function carregarConversa(pedidoId: string) {
  const pedido = await pedidoPorId(pedidoId);
  if (!pedido) throw new ErroApi(404, "Pedido não encontrado");
  const mensagens = checar(
    await db().from("mensagens")
      .select("id, pedido_id, direcao, tipo, idioma_original, idioma_destino, texto_original, texto_traduzido, transcricao, audio_path, criado_em")
      .eq("pedido_id", pedidoId).order("criado_em"),
    "mensagens",
  ) as Mensagem[];

  const caminhos = mensagens.map((m) => m.audio_path).filter((c): c is string => !!c);
  const links = new Map<string, string>();
  if (caminhos.length) {
    const r = await db().storage.from("audios").createSignedUrls(caminhos, 60 * 60);
    for (const l of r.data ?? []) if (l.path && l.signedUrl) links.set(l.path, l.signedUrl);
  }
  return {
    pedido: semTelefone(pedido),
    mensagens: mensagens.map((m) => ({ ...m, audio_url: m.audio_path ? links.get(m.audio_path) ?? null : null })),
  };
}
