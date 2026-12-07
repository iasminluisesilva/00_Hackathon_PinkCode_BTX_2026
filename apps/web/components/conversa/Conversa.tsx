"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Info,
  Languages,
  LoaderCircle,
  Mic,
  RotateCcw,
  Send,
  Square,
  Trash2,
  Users,
} from "lucide-react";
import { useGravador, type Gravacao } from "@/components/cadastro/useGravador";
import { Padrao } from "@/components/Padroes";
import { usePreferencias } from "@/components/Preferencias";
import { limparRascunho, registrarConversa, useRascunho } from "@/lib/conversas-locais";
import { LOCALE, campo } from "@/lib/i18n";
import type { Idioma, ItemVitrine, Mensagem, Pedido, Saber } from "@/lib/tipos";

type Papel = "turista" | "anfitria";
type Dados = { pedido: Pedido; mensagens: Mensagem[] };
export type Inicio =
  | { tipo: "demo" }
  | { tipo: "pedido"; id: string }
  | { tipo: "nova"; item: ItemVitrine };

type Pendente = {
  id: string;
  papel: Papel;
  texto: string;
  audio?: Gravacao;
  estado: "enviando" | "erro";
  erro?: string;
};

// Textos de cada tela do chat, no idioma de quem está olhando para ela
const LINGUA: Record<Idioma, Record<string, string>> = {
  pt: { pt: "português", en: "inglês", es: "espanhol" },
  en: { pt: "Portuguese", en: "English", es: "Spanish" },
  es: { pt: "portugués", en: "inglés", es: "español" },
};

const CHAT = {
  pt: {
    fala: (l: string) => `fala ${l}`,
    rotulo: (nome: string) => `Mensagem para ${nome}`,
    placeholder: "Escreva em português",
    enviar: "Enviar",
    gravar: "Gravar áudio",
    pararEnviar: "Parar e enviar o áudio",
    gravando: "Gravando",
    verOriginal: "Ver original",
    esconderOriginal: "Esconder original",
    traduzidoDe: (l: string) => `Traduzido do ${l}`,
    traduzido: "Traduzido",
    voz: "Mensagem de voz, transcrita",
    enviando: "Enviando e traduzindo...",
    falhou: "Não foi enviada.",
    tentar: "Tentar de novo",
    apagar: "Apagar",
    microfone: "Não deu para usar o microfone. Escreva a mensagem.",
    vazioTurista: (nome: string) =>
      `Escreva para ${nome} em português. Ela recebe no idioma dela.`,
    vazioAnfitria:
      "Quando a turista escrever, a mensagem chega aqui em português.",
    esperando: "Espere a turista mandar a primeira mensagem.",
    seuNome: "Seu nome (opcional)",
  },
  en: {
    fala: (l: string) => `speaks ${l}`,
    rotulo: (nome: string) => `Message to ${nome}`,
    placeholder: "Write in English",
    enviar: "Send",
    gravar: "Record a voice note",
    pararEnviar: "Stop and send the voice note",
    gravando: "Recording",
    verOriginal: "See original",
    esconderOriginal: "Hide original",
    traduzidoDe: (l: string) => `Translated from ${l}`,
    traduzido: "Translated",
    voz: "Voice note, transcribed",
    enviando: "Sending and translating...",
    falhou: "Not sent.",
    tentar: "Try again",
    apagar: "Delete",
    microfone: "We couldn't use the microphone. Please type your message.",
    vazioTurista: (nome: string) =>
      `Write to ${nome} in English. She reads it in Portuguese.`,
    vazioAnfitria:
      "When the traveler writes, the message arrives here in Portuguese.",
    esperando: "Wait for the traveler to send the first message.",
    seuNome: "Your name (optional)",
  },
  es: {
    fala: (l: string) => `habla ${l}`,
    rotulo: (nome: string) => `Mensaje para ${nome}`,
    placeholder: "Escribe en español",
    enviar: "Enviar",
    gravar: "Grabar audio",
    pararEnviar: "Parar y enviar el audio",
    gravando: "Grabando",
    verOriginal: "Ver original",
    esconderOriginal: "Ocultar original",
    traduzidoDe: (l: string) => `Traducido del ${l}`,
    traduzido: "Traducido",
    voz: "Mensaje de voz, transcrito",
    enviando: "Enviando y traduciendo...",
    falhou: "No se envió.",
    tentar: "Intentar de nuevo",
    apagar: "Borrar",
    microfone: "No pudimos usar el micrófono. Escribe tu mensaje.",
    vazioTurista: (nome: string) =>
      `Escríbele a ${nome} en español. Ella lo lee en portugués.`,
    vazioAnfitria:
      "Cuando la turista escriba, el mensaje llega aquí en portugués.",
    esperando: "Espera a que la turista mande el primer mensaje.",
    seuNome: "Tu nombre (opcional)",
  },
} satisfies Record<Idioma, Record<string, unknown>>;

type TextosChat = (typeof CHAT)["pt"];

const ehIdioma = (l: string | null | undefined): l is Idioma =>
  l === "pt" || l === "en" || l === "es";
const daTurista = (m: { direcao: Mensagem["direcao"] }) =>
  m.direcao === "turista_para_anfitria";

// Junta o que veio do servidor com o que já está na tela (mensagens nunca somem)
function juntar(atual: Mensagem[], novas: Mensagem[]): Mensagem[] {
  const porId = new Map(atual.map((m) => [m.id, m]));
  for (const m of novas) porId.set(m.id, m);
  return [...porId.values()].sort((a, b) =>
    a.criado_em.localeCompare(b.criado_em),
  );
}

// T6: guarda a conversa na lista do aparelho (/conversas), com a hora da última mensagem
function lembrar(d: Dados, saber?: Saber) {
  const e = d.pedido.experiencia;
  registrarConversa({
    pedidoId: d.pedido.id,
    codigo: d.pedido.anfitria.codigo,
    titulo: e.titulo_pt,
    titulos: { pt: e.titulo_pt, en: e.titulo_en ?? undefined, es: e.titulo_es ?? undefined },
    nomeDela: d.pedido.anfitria.nome,
    saber,
    atualizadoEm: d.mensagens.at(-1)?.criado_em ?? d.pedido.criado_em,
  });
}

function urlInicial(inicio: Inicio): string | null {
  if (inicio.tipo === "demo") return "/api/chat?turista=demo-sofia";
  if (inicio.tipo === "pedido")
    return `/api/chat?pedido_id=${encodeURIComponent(inicio.id)}`;
  return null;
}

// T3 · Chat simulado (plano B): a mesma conversa do WhatsApp, vista pelos dois lados
export function Conversa({ inicio }: { inicio: Inicio }) {
  const { lang, t } = usePreferencias();
  const url = urlInicial(inicio);
  const [estado, setEstado] = useState<"carregando" | "pronta" | "erro">(
    url ? "carregando" : "pronta",
  );
  const [naoAchou, setNaoAchou] = useState(false);
  const [tentativa, setTentativa] = useState(0);
  const [dados, setDados] = useState<Dados | null>(null);
  const [pendentes, setPendentes] = useState<Pendente[]>([]);
  const [lado, setLado] = useState<Papel>("turista");
  // T5 · Pedido rápido: nome, pessoas, data, necessidades e a mensagem pronta vêm da aba (sessionStorage)
  const rascunho = useRascunho(inicio.tipo === "nova" ? inicio.item.codigo : null);
  const [nomeDigitado, setNomeTurista] = useState<string | null>(null);
  const nomeTurista = nomeDigitado ?? rascunho?.nome ?? "";
  const pedidoId = dados?.pedido.id ?? null;
  // A conversa de exemplo já aparece na lista (/conversas); as outras entram quando abrem ou mandam
  const lembrarAoAbrir = inicio.tipo === "pedido";

  const receber = useCallback((novo: Dados) => {
    setDados((d) => ({
      pedido: novo.pedido,
      mensagens: juntar(d?.mensagens ?? [], novo.mensagens),
    }));
  }, []);

  // Primeira carga
  useEffect(() => {
    if (!url) return;
    const controle = new AbortController();
    fetch(url, { signal: controle.signal, cache: "no-store" })
      .then(async (r) => {
        const j = await r.json().catch(() => ({}));
        if (!r.ok) {
          setNaoAchou(r.status === 404);
          throw new Error(j.erro ?? "");
        }
        receber(j as Dados);
        if (lembrarAoAbrir) lembrar(j as Dados);
        setEstado("pronta");
      })
      .catch(() => {
        if (!controle.signal.aborted) setEstado("erro");
      });
    return () => controle.abort();
  }, [url, tentativa, receber, lembrarAoAbrir]);

  // Tempo real: pedidos e mensagens não são públicos no Supabase, então pergunta a cada 2 s (API.md)
  useEffect(() => {
    if (!pedidoId) return;
    let vivo = true;
    const id = setInterval(async () => {
      if (document.hidden) return;
      try {
        const r = await fetch(
          `/api/chat?pedido_id=${encodeURIComponent(pedidoId)}`,
          { cache: "no-store" },
        );
        if (r.ok && vivo) receber((await r.json()) as Dados);
      } catch {
        // sem rede: tenta de novo no próximo ciclo
      }
    }, 2000);
    return () => {
      vivo = false;
      clearInterval(id);
    };
  }, [pedidoId, receber]);

  async function enviar(p: Pendente) {
    setPendentes((lista) => [
      ...lista.filter((x) => x.id !== p.id),
      { ...p, estado: "enviando", erro: undefined },
    ]);
    try {
      const base: Record<string, string> = { papel: p.papel };
      if (pedidoId) base.pedido_id = pedidoId;
      else if (inicio.tipo === "nova") {
        base.codigo = inicio.item.codigo;
        if (nomeTurista.trim()) base.nome = nomeTurista.trim();
        // T5: os dados do pedido rápido vão junto da 1ª mensagem e ficam gravados no pedido
        if (rascunho) {
          base.pessoas = String(rascunho.pessoas);
          if (rascunho.data) base.data_desejada = rascunho.data;
          if (rascunho.necessidades) base.necessidades = rascunho.necessidades;
        }
      }
      let r: Response;
      if (p.audio) {
        const form = new FormData();
        for (const [k, v] of Object.entries(base)) form.append(k, v);
        form.append("audio", p.audio.blob, `mensagem.${p.audio.ext}`);
        r = await fetch("/api/chat", { method: "POST", body: form });
      } else {
        r = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...base, texto: p.texto }),
        });
      }
      const j = await r.json().catch(() => ({}));
      if (!r.ok || j.status !== "ok") throw new Error(j.erro ?? j.motivo ?? "");
      if (!pedidoId)
        window.history.replaceState(
          null,
          "",
          `/conversa?pedido=${j.pedido.id}`,
        );
      receber({ pedido: j.pedido, mensagens: [j.mensagem] });
      if (inicio.tipo !== "demo") {
        lembrar({ pedido: j.pedido, mensagens: [j.mensagem] }, inicio.tipo === "nova" ? inicio.item.saber : undefined);
      }
      if (!pedidoId && inicio.tipo === "nova") limparRascunho(inicio.item.codigo);
      setPendentes((lista) => lista.filter((x) => x.id !== p.id));
    } catch (e) {
      const erro = e instanceof Error && e.message ? e.message : undefined;
      setPendentes((lista) =>
        lista.map((x) => (x.id === p.id ? { ...x, estado: "erro", erro } : x)),
      );
    }
  }

  const apagar = (id: string) =>
    setPendentes((lista) => lista.filter((x) => x.id !== id));

  if (estado === "carregando") return <ConversaEsqueleto />;
  if (estado === "erro") {
    return (
      <div
        className="mx-auto flex max-w-lg flex-col items-center gap-4 px-6 py-20 text-center"
        role="alert"
      >
        <h1 className="font-display text-4xl leading-tight text-tinta">
          {naoAchou ? t.semConversa : t.erroTitulo}
        </h1>
        {!naoAchou && <p className="text-lg text-tinta-suave">{t.erroTexto}</p>}
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            className="botao botao-urucum"
            onClick={() => {
              setEstado("carregando");
              setTentativa((n) => n + 1);
            }}
          >
            {t.tentar}
          </button>
          <Link href="/" className="botao botao-claro">
            {t.voltar}
          </Link>
        </div>
      </div>
    );
  }

  // Quem é quem
  const item = inicio.tipo === "nova" ? inicio.item : null;
  const nomeAnfitria = dados?.pedido.anfitria.nome ?? item?.nome ?? "";
  const codigo = dados?.pedido.anfitria.codigo ?? item?.codigo ?? "";
  const nomeT =
    dados?.pedido.turista_nome ||
    nomeTurista.trim() ||
    t.turista.charAt(0).toUpperCase() + t.turista.slice(1);
  const idiomaTurista: Idioma = dados?.pedido.idioma_turista ?? lang;
  const titulo = dados
    ? (dados.pedido.experiencia[`titulo_${lang}` as const] ??
      dados.pedido.experiencia.titulo_pt)
    : item
      ? campo(item, "titulo", lang)
      : "";
  const status = dados?.pedido.status;
  const mensagens = dados?.mensagens ?? [];

  const telas: {
    papel: Papel;
    nome: string;
    idioma: Idioma;
    outra: string;
    outraIdioma: Idioma;
  }[] = [
    {
      papel: "turista",
      nome: nomeT,
      idioma: idiomaTurista,
      outra: nomeAnfitria,
      outraIdioma: "pt",
    },
    {
      papel: "anfitria",
      nome: nomeAnfitria,
      idioma: "pt",
      outra: nomeT,
      outraIdioma: idiomaTurista,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-4 sm:px-6">
      {codigo && (
        <Link
          href={`/ela/${codigo}`}
          className="-ml-2 inline-flex min-h-11 items-center gap-2 rounded-full px-2 font-bold text-urucum hover:underline"
        >
          <ArrowLeft className="size-5" aria-hidden />
          {nomeAnfitria}
        </Link>
      )}

      <header className="mt-2 flex flex-col gap-3">
        <h1 className="text-balance font-display text-3xl leading-[1.05] text-tinta sm:text-5xl">
          {t.conversaTitulo}
        </h1>
        <p className="max-w-2xl text-pretty text-lg text-tinta-suave">
          {t.conversaSub}
        </p>
        <p className="flex w-fit items-start gap-2 rounded-2xl bg-mata-clara px-4 py-2 text-base font-medium text-mata">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
          {t.simulacao}
        </p>
      </header>

      {/* O pedido */}
      {titulo && (
        <div className="cartao mt-6 flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:gap-4">
          <p className="min-w-0 flex-1 text-lg font-extrabold leading-tight text-tinta">
            {titulo}
            <span className="block text-base font-bold text-urucum">
              {nomeAnfitria} · #{codigo}
            </span>
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {dados?.pedido.pessoas ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-areia px-3 py-1 text-base font-bold text-tinta">
                <Users className="size-4" aria-hidden />
                {dados.pedido.pessoas}
              </span>
            ) : null}
            {status && (
              <span className="rounded-full bg-ambar px-3 py-1 text-base font-extrabold text-tinta">
                {status === "novo"
                  ? t.pedidoNovo
                  : status === "aceito"
                    ? t.pedidoAceito
                    : t.pedidoFechado}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Celular: escolhe de quem é a tela. Computador: as duas lado a lado. */}
      <div className="mt-6 flex flex-wrap items-center gap-3 lg:hidden">
        <span className="font-bold text-tinta">{t.verLado}</span>
        <div
          role="group"
          aria-label={t.verLado}
          className="flex rounded-full bg-tinta/[0.07] p-1"
        >
          {telas.map((tela) => (
            <button
              key={tela.papel}
              type="button"
              aria-pressed={lado === tela.papel}
              onClick={() => setLado(tela.papel)}
              className={`min-h-11 rounded-full px-4 font-bold transition-colors ${
                lado === tela.papel
                  ? "bg-tinta text-areia"
                  : "text-tinta hover:bg-tinta/[0.08]"
              }`}
            >
              {tela.nome}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid gap-6 lg:mt-8 lg:grid-cols-2">
        {telas.map((tela) => (
          <div
            key={tela.papel}
            className={`${lado === tela.papel ? "flex" : "hidden"} min-w-0 flex-col gap-3 lg:flex`}
          >
            <p className="flex flex-wrap items-center gap-2 text-base font-bold text-tinta">
              <span className="rounded-full bg-tinta/[0.07] px-3 py-0.5 uppercase tracking-[0.06em]">
                {tela.papel === "turista" ? t.turista : t.anfitria}
              </span>
              {t.veEm(tela.nome, LINGUA[lang][tela.idioma])}
            </p>
            <Tela
              papel={tela.papel}
              idioma={tela.idioma}
              outra={tela.outra}
              outraIdioma={tela.outraIdioma}
              mensagens={mensagens}
              pendentes={pendentes.filter((p) => p.papel === tela.papel)}
              podeEscrever={tela.papel === "turista" || Boolean(pedidoId)}
              pedirNome={tela.papel === "turista" && !pedidoId}
              nomeTurista={nomeTurista}
              setNomeTurista={setNomeTurista}
              textoInicial={
                tela.papel === "turista" && !pedidoId && item
                  ? (rascunho?.mensagem ?? t.mensagemWhats(titulo, codigo))
                  : ""
              }
              enviar={(texto, audio) =>
                enviar({
                  id: `tmp-${Date.now()}`,
                  papel: tela.papel,
                  texto,
                  audio,
                  estado: "enviando",
                })
              }
              reenviar={enviar}
              apagar={apagar}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function Tela({
  papel,
  idioma,
  outra,
  outraIdioma,
  mensagens,
  pendentes,
  podeEscrever,
  pedirNome,
  nomeTurista,
  setNomeTurista,
  textoInicial,
  enviar,
  reenviar,
  apagar,
}: {
  papel: Papel;
  idioma: Idioma;
  outra: string;
  outraIdioma: Idioma;
  mensagens: Mensagem[];
  pendentes: Pendente[];
  podeEscrever: boolean;
  pedirNome: boolean;
  nomeTurista: string;
  setNomeTurista: (v: string) => void;
  textoInicial: string;
  enviar: (texto: string, audio?: Gravacao) => void;
  reenviar: (p: Pendente) => void;
  apagar: (id: string) => void;
}) {
  const C = CHAT[idioma];
  const lista = useRef<HTMLOListElement>(null);
  const total = mensagens.length + pendentes.length;

  // Desce até a última mensagem quando chega uma nova
  useEffect(() => {
    const el = lista.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [total]);

  return (
    <section
      aria-label={`${C.rotulo(outra)}`}
      lang={LOCALE[idioma]}
      className="cartao flex h-[68dvh] min-h-[26rem] flex-col overflow-hidden p-0 lg:h-[38rem]"
    >
      <header className="escuro flex items-center gap-3 bg-tinta px-4 py-3 text-areia">
        <span
          aria-hidden
          className={`grid size-11 shrink-0 place-items-center rounded-full text-lg font-extrabold ${
            papel === "turista" ? "bg-urucum text-creme" : "bg-mata text-creme"
          }`}
        >
          {outra.trim().charAt(0).toUpperCase() || "?"}
        </span>
        <div className="min-w-0">
          <p className="truncate font-extrabold">{outra}</p>
          <p className="text-base text-areia/90">
            {C.fala(LINGUA[idioma][outraIdioma])}
          </p>
        </div>
      </header>

      <div className="relative min-h-0 flex-1 bg-areia">
        <Padrao variante="pontos" cor="#e7e2da" />
        <ol
          ref={lista}
          role="log"
          className="relative flex h-full flex-col gap-3 overflow-y-auto px-3 py-4 sm:px-4"
        >
          {total === 0 && (
            <li className="m-auto max-w-xs rounded-2xl bg-creme/90 px-4 py-3 text-center text-base font-medium text-tinta-suave">
              {papel === "turista"
                ? C.vazioTurista(outra)
                : podeEscrever
                  ? C.vazioAnfitria
                  : C.esperando}
            </li>
          )}
          {mensagens.map((m) => (
            <Bolha key={m.id} m={m} papel={papel} idioma={idioma} C={C} />
          ))}
          {pendentes.map((p) => (
            <li key={p.id} className="flex justify-end">
              <div
                className={`escuro max-w-[85%] rounded-2xl rounded-br-md px-4 py-2.5 text-creme ${
                  p.estado === "erro" ? "bg-urucum" : "bg-mata/80"
                }`}
              >
                {p.audio ? (
                  <p className="flex items-center gap-1.5 text-base font-bold">
                    <Mic className="size-4" aria-hidden />
                    {C.voz}
                  </p>
                ) : (
                  <p className="whitespace-pre-line leading-snug">{p.texto}</p>
                )}
                {p.estado === "enviando" ? (
                  <p
                    className="mt-1 flex items-center justify-end gap-1.5 text-base text-areia"
                    role="status"
                  >
                    <LoaderCircle
                      className="size-3.5 animate-spin"
                      aria-hidden
                    />
                    {C.enviando}
                  </p>
                ) : (
                  <div
                    className="mt-1 flex flex-col items-end gap-1 text-base"
                    role="alert"
                  >
                    <p className="font-bold">
                      {C.falhou}
                      {p.erro ? ` ${p.erro}` : ""}
                    </p>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => reenviar(p)}
                        className="-my-2 inline-flex min-h-11 items-center gap-1 font-bold underline"
                      >
                        <RotateCcw className="size-3.5" aria-hidden />
                        {C.tentar}
                      </button>
                      <button
                        type="button"
                        onClick={() => apagar(p.id)}
                        className="-my-2 inline-flex min-h-11 items-center gap-1 font-bold underline"
                      >
                        <Trash2 className="size-3.5" aria-hidden />
                        {C.apagar}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>

      <Compositor
        key={textoInicial}
        papel={papel}
        outra={outra}
        C={C}
        podeEscrever={podeEscrever}
        pedirNome={pedirNome}
        nomeTurista={nomeTurista}
        setNomeTurista={setNomeTurista}
        textoInicial={textoInicial}
        enviar={enviar}
      />
    </section>
  );
}

function Bolha({
  m,
  papel,
  idioma,
  C,
}: {
  m: Mensagem;
  papel: Papel;
  idioma: Idioma;
  C: TextosChat;
}) {
  const [verOriginal, setVerOriginal] = useState(false);
  const minha = papel === "turista" ? daTurista(m) : !daTurista(m);
  const original = m.texto_original ?? "";
  const traduzida =
    !minha && Boolean(m.texto_traduzido) && m.texto_traduzido !== original;
  const texto = minha ? original : m.texto_traduzido || original;
  const linguaOriginal = ehIdioma(m.idioma_original)
    ? LINGUA[idioma][m.idioma_original]
    : null;
  const hora = new Intl.DateTimeFormat(LOCALE[idioma], {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(m.criado_em));

  return (
    <li className={`flex ${minha ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${
          minha
            ? "escuro rounded-br-md bg-mata text-creme"
            : "rounded-bl-md bg-creme text-tinta"
        }`}
      >
        {m.tipo === "audio" && (
          <p
            className={`mb-1 flex items-center gap-1.5 text-base font-bold ${
              minha ? "text-ambar-claro" : "text-urucum"
            }`}
          >
            <Mic className="size-3.5" aria-hidden />
            {C.voz}
          </p>
        )}
        <p
          lang={
            minha && ehIdioma(m.idioma_original) ? m.idioma_original : undefined
          }
          className="whitespace-pre-line leading-snug"
        >
          {texto}
        </p>
        {traduzida && verOriginal && (
          <p
            lang={ehIdioma(m.idioma_original) ? m.idioma_original : undefined}
            className="mt-2 border-t border-tinta/15 pt-2 text-base italic text-tinta-suave"
          >
            {original}
          </p>
        )}
        <div
          className={`mt-1.5 flex flex-wrap items-center justify-end gap-x-3 text-base ${minha ? "text-areia" : "text-tinta-suave"}`}
        >
          {traduzida && (
            <>
              <span className="inline-flex items-center gap-1 font-bold text-urucum">
                <Languages className="size-3.5" aria-hidden />
                {linguaOriginal ? C.traduzidoDe(linguaOriginal) : C.traduzido}
              </span>
              <button
                type="button"
                aria-expanded={verOriginal}
                onClick={() => setVerOriginal((v) => !v)}
                className="-my-2 inline-flex min-h-11 items-center font-bold text-tinta underline"
              >
                {verOriginal ? C.esconderOriginal : C.verOriginal}
              </button>
            </>
          )}
          <time dateTime={m.criado_em} className="tabular-nums">
            {hora}
          </time>
        </div>
      </div>
    </li>
  );
}

function mmss(s: number) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function Compositor({
  papel,
  outra,
  C,
  podeEscrever,
  pedirNome,
  nomeTurista,
  setNomeTurista,
  textoInicial,
  enviar,
}: {
  papel: Papel;
  outra: string;
  C: TextosChat;
  podeEscrever: boolean;
  pedirNome: boolean;
  nomeTurista: string;
  setNomeTurista: (v: string) => void;
  textoInicial: string;
  enviar: (texto: string, audio?: Gravacao) => void;
}) {
  const [texto, setTexto] = useState(textoInicial);
  const gravador = useGravador((g) => enviar("", g));
  const gravando = gravador.estado === "gravando";
  const idCampo = `msg-${papel}`;

  function mandar(e?: React.FormEvent) {
    e?.preventDefault();
    const limpo = texto.trim();
    if (!limpo || !podeEscrever) return;
    enviar(limpo);
    setTexto("");
  }

  return (
    <form
      onSubmit={mandar}
      className="flex flex-col gap-2 border-t border-tinta/10 bg-creme p-3"
    >
      {pedirNome && (
        <div className="flex items-center gap-2">
          <label
            htmlFor={`nome-${papel}`}
            className="shrink-0 text-base font-bold text-tinta"
          >
            {C.seuNome}
          </label>
          <input
            id={`nome-${papel}`}
            value={nomeTurista}
            onChange={(e) => setNomeTurista(e.target.value)}
            autoComplete="given-name"
            className="min-h-11 w-full min-w-0 rounded-xl border-[1.5px] border-linha bg-white focus:border-tinta px-3"
          />
        </div>
      )}
      {gravador.estado === "erro" && (
        <p role="alert" className="text-base font-bold text-urucum">
          {C.microfone}
        </p>
      )}
      <div className="flex items-end gap-2">
        <label htmlFor={idCampo} className="sr-only">
          {C.rotulo(outra)}
        </label>
        {gravando ? (
          <p
            className="flex min-h-12 flex-1 items-center gap-2 rounded-2xl bg-urucum-claro px-4 font-bold text-urucum"
            role="status"
          >
            <span
              className="size-2.5 animate-pulsar rounded-full bg-urucum"
              aria-hidden
            />
            {C.gravando} {mmss(gravador.segundos)}
          </p>
        ) : (
          <textarea
            id={idCampo}
            rows={2}
            value={texto}
            disabled={!podeEscrever}
            placeholder={podeEscrever ? C.placeholder : C.esperando}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.shiftKey &&
                !e.nativeEvent.isComposing
              )
                mandar(e);
            }}
            className="max-h-32 min-h-12 flex-1 resize-none rounded-2xl border-[1.5px] border-linha bg-white focus:border-tinta px-4 py-2.5 leading-snug placeholder:text-tinta-suave disabled:opacity-60"
          />
        )}
        <button
          type="button"
          disabled={!podeEscrever || gravador.estado === "pedindo"}
          onClick={gravando ? gravador.parar : gravador.gravar}
          aria-label={gravando ? C.pararEnviar : C.gravar}
          className={`botao size-12 shrink-0 p-0 ${gravando ? "bg-urucum text-creme" : "botao-claro"}`}
        >
          {gravando ? (
            <Square className="size-4" fill="currentColor" aria-hidden />
          ) : (
            <Mic className="size-5" aria-hidden />
          )}
        </button>
        {!gravando && (
          <button
            type="submit"
            disabled={!podeEscrever || !texto.trim()}
            aria-label={C.enviar}
            className="botao botao-mata size-12 shrink-0 p-0"
          >
            <Send className="size-5" aria-hidden />
          </button>
        )}
      </div>
    </form>
  );
}

export function ConversaEsqueleto() {
  return (
    <div
      className="mx-auto w-full max-w-6xl px-4 pt-6 sm:px-6"
      role="status"
      aria-label="Carregando"
    >
      <div className="h-12 w-3/4 animate-pulsar rounded-lg bg-areia-escura" />
      <div className="mt-3 h-5 w-1/2 animate-pulsar rounded bg-areia-escura" />
      <div className="mt-6 h-20 animate-pulsar rounded-card bg-areia-escura" />
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="h-[26rem] animate-pulsar rounded-card bg-areia-escura" />
        <div className="hidden h-[26rem] animate-pulsar rounded-card bg-areia-escura lg:block" />
      </div>
    </div>
  );
}
