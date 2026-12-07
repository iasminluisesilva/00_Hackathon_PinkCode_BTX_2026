import "server-only";
import { randomUUID } from "node:crypto";
import { ErroApi } from "./api";
import { transcrever } from "./ia";
import { traduzir } from "./traducao";
import { checar, checarLinha, db } from "./supabase";
import { telefoneValido, variantesTelefone } from "./telefone";
import { NOME_IDIOMA_PT, TEXTOS, idiomaSuportado } from "./textos";
import type { Canal, Idioma, Mensagem, Pedido } from "./tipos";
import { baixarMidia, enviarTexto, whatsappConfigurado } from "./whatsapp";
import { calcularValor, comissaoParceiro, type IdiomaInterprete } from "./precos";

// Lógica única da conversa traduzida. Desde 07/12 a conversa acontece no app (/api/chat): a turista
// ganha um id "demo-..." e nada sai para o WhatsApp. O webhook do WhatsApp (/api/whatsapp) ainda chama
// processarMensagem, mas fica desligado sem as chaves da Meta (canal "whatsapp" = turista com telefone).

export type Papel = "turista" | "anfitria";

export type Entrada = {
  de?: string; // telefone (WhatsApp) ou id da turista no simulado ("demo-...")
  nome?: string; // nome do perfil do WhatsApp ou digitado no chat
  texto?: string;
  audio?: { mediaId?: string; arquivo?: Blob; nomeArquivo?: string };
  codigo?: string; // código da mulher, se não vier "#012" no texto
  contextId?: string; // WhatsApp: id da mensagem que a pessoa marcou ao responder
  waId?: string; // WhatsApp: id da mensagem recebida
  papel?: Papel; // chat do app: quem fala (pula a identificação pelo telefone)
  pedidoId?: string; // chat do app: conversa já aberta
  // T5 · Pedido rápido: só valem para o pedido novo
  pessoas?: number;
  dataDesejada?: string; // YYYY-MM-DD
  necessidades?: string; // necessidade de acessibilidade, texto livre
  interprete?: IdiomaInterprete; // R2: intérprete (o valor é calculado aqui, nunca vem do navegador)
  parceiro?: string; // slug do hotel, hostel ou Airbnb que indicou (lib/parceiros.ts, já validado)
};

// Coluna que ainda não existe no banco (database/migracao_telas.sql não rodou): PostgREST e Postgres
const COLUNA_INEXISTENTE = ["PGRST204", "42703"];

export type Saida =
  | { status: "ok"; pedido: Pedido; mensagem: Mensagem; novoPedido: boolean; aviso?: string }
  | { status: "ignorada" | "sem_pedido" | "sem_conteudo"; motivo: string };

const SELECT_PEDIDO =
  "id, experiencia_id, turista_nome, turista_tel, idioma_turista, pessoas, status, criado_em, " +
  "experiencia:experiencias(titulo_pt, titulo_en, titulo_es, anfitria_id, anfitria:anfitrias(codigo, nome))";

type LinhaPedido = Omit<Pedido, "canal" | "anfitria" | "experiencia"> & {
  turista_tel: string | null;
  experiencia: Pedido["experiencia"] & { anfitria: Pedido["anfitria"] };
};
type PedidoInterno = Pedido & { turista_tel: string | null };

const canalDe = (tel: string | null): Canal => (telefoneValido(tel) ? "whatsapp" : "simulado");

function normalizar(l: LinhaPedido | null): PedidoInterno | null {
  if (!l) return null;
  const { anfitria, ...experiencia } = l.experiencia;
  return { ...l, experiencia, anfitria, canal: canalDe(l.turista_tel), idioma_turista: idiomaSuportado(l.idioma_turista) ?? "en" };
}

// O que sai da API: sem o telefone da turista
function publico(p: PedidoInterno): Pedido {
  const copia: Partial<PedidoInterno> = { ...p };
  delete copia.turista_tel;
  return copia as Pedido;
}

const pedidos = () => db().from("pedidos").select(SELECT_PEDIDO);
async function um(consulta: PromiseLike<{ data: unknown; error: { message: string } | null }>) {
  return normalizar(checar(await consulta, "buscar pedido") as LinhaPedido | null);
}

export async function pedidoPorId(id: string) {
  return um(pedidos().eq("id", id).maybeSingle());
}

async function pedidoPelaMensagemMarcada(contextId: string) {
  const r = await db().from("mensagens").select("pedido_id").eq("wa_message_id", contextId).limit(1).maybeSingle();
  const pedidoId = checar(r, "mensagem marcada")?.pedido_id;
  return pedidoId ? pedidoPorId(pedidoId) : null;
}

async function experienciasDa(anfitriaId: string): Promise<string[]> {
  const r = await db().from("experiencias").select("id").eq("anfitria_id", anfitriaId);
  return (checar(r, "experiências da anfitriã") ?? []).map((e: { id: string }) => e.id);
}

async function pedidoAbertoDaAnfitria(anfitriaId: string) {
  const ids = await experienciasDa(anfitriaId);
  if (!ids.length) return null;
  return um(
    pedidos().in("experiencia_id", ids).in("status", ["novo", "aceito"])
      .order("criado_em", { ascending: false }).limit(1).maybeSingle(),
  );
}

function telefonesDa(de: string) {
  return telefoneValido(de) ? variantesTelefone(de) : [de];
}

export async function pedidoAbertoDaTurista(de: string) {
  return um(
    pedidos().in("turista_tel", telefonesDa(de)).in("status", ["novo", "aceito"])
      .order("criado_em", { ascending: false }).limit(1).maybeSingle(),
  );
}

// "#012" → a experiência publicada mais recente dela → abre (ou reaproveita) o pedido
async function abrirPedido(e: Entrada, codigo: string, idioma: Idioma, texto: string) {
  if (!e.de) return null;
  const a = checar(await db().from("anfitrias").select("id").eq("codigo", codigo).maybeSingle(), "anfitriã pelo código");
  if (!a) return null;
  const exp = checar(
    await db().from("experiencias").select("id, preco_pessoa, duracao_min").eq("anfitria_id", a.id).eq("publicada", true)
      .order("criado_em", { ascending: false }).limit(1).maybeSingle(),
    "experiência da anfitriã",
  );
  if (!exp) return null;

  const existente = await um(
    pedidos().eq("experiencia_id", exp.id).in("turista_tel", telefonesDa(e.de)).in("status", ["novo", "aceito"])
      .order("criado_em", { ascending: false }).limit(1).maybeSingle(),
  );
  if (existente) return { pedido: existente, novo: false };

  const pessoasNoTexto = Number(texto.match(/(\d{1,3})\s*(pessoas|people|persons|personas|pax|amigas|amigos|friends)/i)?.[1]);
  const pessoas = e.pessoas ?? (pessoasNoTexto > 0 ? pessoasNoTexto : null);
  const linha = {
    experiencia_id: exp.id,
    turista_nome: e.nome?.trim() || null,
    turista_tel: e.de,
    idioma_turista: idioma,
    pessoas,
  };
  // T5: data e necessidades são colunas novas (migracao_telas.sql)
  const extras = {
    ...(e.dataDesejada && { data_desejada: e.dataDesejada }),
    ...(e.necessidades && { necessidades: e.necessidades }),
  };
  // R2/R3: intérprete e valor dividido (migracao_interpretes.sql), calculados aqui no servidor
  const preco = Number(exp.preco_pessoa);
  const valor = preco > 0 ? calcularValor(preco, pessoas ?? 1, exp.duracao_min, e.interprete) : null;
  const doValor = {
    ...(e.interprete && valor && { interprete_idioma: e.interprete }),
    ...(valor && {
      valor_experiencia: valor.experiencia,
      valor_interprete: valor.valorInterprete,
      taxa_servico: valor.taxa,
    }),
  };
  // Parceiro que indicou (docs/PARCEIROS.md, migracao_parceiros.sql): 5% de experiência + intérprete, tirados
  // da taxa de 15%. Fica anotado desde o pedido, mas só é pago se a experiência se realizar.
  const doParceiro = {
    ...(e.parceiro && { parceiro: e.parceiro }),
    ...(e.parceiro && valor && { comissao_parceiro: comissaoParceiro(valor) }),
  };
  // Se o banco ainda não tiver as colunas novas, grava sem elas: primeiro sem as do parceiro, depois sem as
  // da intérprete, depois sem nenhuma
  const tentativas = [
    { ...linha, ...extras, ...doValor, ...doParceiro },
    { ...linha, ...extras, ...doValor },
    { ...linha, ...extras },
    linha,
  ].filter((t, i, todas) => i === 0 || Object.keys(t).length < Object.keys(todas[i - 1]).length);
  let r = await db().from("pedidos").insert(tentativas[0]).select("id").single();
  for (const t of tentativas.slice(1)) {
    if (!r.error || !COLUNA_INEXISTENTE.includes(r.error.code)) break;
    r = await db().from("pedidos").insert(t).select("id").single();
  }
  const criado = checarLinha(r, "criar pedido");
  return { pedido: (await pedidoPorId(criado.id))!, novo: true };
}

async function telefoneDaAnfitria(anfitriaId: string) {
  const r = await db().from("anfitrias_privado").select("telefone").eq("anfitria_id", anfitriaId).maybeSingle();
  return checar(r, "telefone da anfitriã")?.telefone ?? null;
}

// Manda pelo WhatsApp quando dá; no simulado (ou sem WhatsApp configurado) só gera um id.
// Falha de envio não derruba a conversa: a mensagem fica salva e o erro volta como aviso.
async function enviar(para: string | null, texto: string): Promise<{ id: string | null; aviso?: string }> {
  if (!whatsappConfigurado() || !telefoneValido(para)) return { id: `sim_${randomUUID()}` };
  try {
    return { id: await enviarTexto(para, texto) };
  } catch (err) {
    console.error(err);
    return { id: null, aviso: err instanceof Error ? err.message : String(err) };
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

  // 1. Conteúdo: áudio vira texto (a transcrição é também a legenda)
  let texto = e.texto?.trim() ?? "";
  let audio: Blob | null = null;
  if (e.audio) {
    audio = e.audio.arquivo ?? (e.audio.mediaId ? await baixarMidia(e.audio.mediaId) : null);
    if (audio) texto = await transcrever(audio, e.audio.nomeArquivo ?? "audio.ogg");
  }
  if (!texto) return { status: "sem_conteudo", motivo: "mensagem vazia" };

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

  // 3. Qual conversa (pedido)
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
  const icone = audio ? "🎙 " : "";

  if (papel === "turista") {
    tradu = await traduzir(texto, "pt");
    const idioma = idiomaSuportado(tradu.idioma_original) ?? pedido?.idioma_turista ?? "en";
    const codigo = e.codigo ?? texto.match(/#\s?(\d{2,6})/)?.[1];
    if (codigo && pedido?.anfitria.codigo !== codigo) {
      const aberto = await abrirPedido(e, codigo, idioma, texto);
      if (aberto) ({ pedido, novo: novoPedido } = aberto);
    }
    if (!pedido && e.de) pedido = await pedidoAbertoDaTurista(e.de);
    if (!pedido) {
      await enviar(e.de ?? null, TEXTOS.semPedido(process.env.NEXT_PUBLIC_SITE_URL ?? ""));
      return { status: "sem_pedido", motivo: "sem código da mulher e sem conversa aberta" };
    }

    const quem = pedido.turista_nome || "Turista";
    destino = await telefoneDaAnfitria(pedido.experiencia.anfitria_id);
    corpo = novoPedido
      ? `📩 *Novo pedido* · ${pedido.experiencia.titulo_pt}\n` +
        `De: ${quem} · fala ${NOME_IDIOMA_PT[tradu.idioma_original] ?? tradu.idioma_original}` +
        (pedido.pessoas ? ` · ${pedido.pessoas} pessoas` : "") +
        `\n\n${icone}${tradu.traducao}${original(texto, tradu.idioma_original, "pt")}` +
        `\n\n↩️ Para responder, toque e segure esta mensagem e escolha "Responder".`
      : `💬 *${quem}*:\n${icone}${tradu.traducao}${original(texto, tradu.idioma_original, "pt")}`;
  } else {
    if (!pedido && anfitriaId) pedido = await pedidoAbertoDaAnfitria(anfitriaId);
    if (!pedido) {
      await enviar(e.de ?? null, TEXTOS.anfitriaSemPedido);
      return { status: "sem_pedido", motivo: "anfitriã sem pedido aberto" };
    }
    tradu = await traduzir(texto, pedido.idioma_turista, "pt");
    destino = pedido.turista_tel;
    corpo = `💬 *${pedido.anfitria.nome}*:\n${icone}${tradu.traducao}` +
      original(texto, tradu.idioma_original, pedido.idioma_turista);
  }

  // 4. Encaminha e guarda tudo
  const envio = pedido.canal === "whatsapp" ? await enviar(destino, corpo) : { id: `sim_${randomUUID()}` };
  const mensagem = checarLinha(
    await db().from("mensagens").insert({
      pedido_id: pedido.id,
      direcao: papel === "turista" ? "turista_para_anfitria" : "anfitria_para_turista",
      tipo: audio ? "audio" : "texto",
      idioma_original: tradu.idioma_original,
      texto_original: texto,
      texto_traduzido: tradu.traducao,
      transcricao: audio ? texto : null,
      wa_message_id: envio.id,
      wa_id_recebida: e.waId ?? null,
    }).select("id, pedido_id, direcao, tipo, idioma_original, texto_original, texto_traduzido, transcricao, criado_em").single(),
    "salvar mensagem",
  ) as Mensagem;

  // Primeira mensagem: confirma para a turista, no idioma dela
  if (novoPedido && pedido.canal === "whatsapp") {
    await enviar(pedido.turista_tel, TEXTOS.pedidoEnviado[pedido.idioma_turista](pedido.anfitria.nome));
  }

  return { status: "ok", pedido: publico(pedido), mensagem, novoPedido, aviso: "aviso" in envio ? envio.aviso : undefined };
}

// Conversa completa para a T3: pedido + mensagens
export async function carregarConversa(pedidoId: string) {
  const pedido = await pedidoPorId(pedidoId);
  if (!pedido) throw new ErroApi(404, "Pedido não encontrado");
  const mensagens = checar(
    await db().from("mensagens")
      .select("id, pedido_id, direcao, tipo, idioma_original, texto_original, texto_traduzido, transcricao, criado_em")
      .eq("pedido_id", pedidoId).order("criado_em"),
    "mensagens",
  ) as Mensagem[];
  return { pedido: publico(pedido), mensagens };
}
