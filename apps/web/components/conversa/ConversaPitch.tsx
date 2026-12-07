"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  ArrowLeft,
  BatteryFull,
  CheckCheck,
  CircleAlert,
  Clock3,
  EllipsisVertical,
  Languages,
  Mic,
  Phone,
  Play,
  RotateCcw,
  Send,
  Signal,
  Smile,
  Square,
  Trash2,
  Video,
  Wifi,
} from "lucide-react";
import { useGravador, type Gravacao } from "@/components/cadastro/useGravador";
import { Logo, SeletorIdioma } from "@/components/Cabecalho";
import { Faixa, Gasto, Padrao } from "@/components/Padroes";
import { usePreferencias } from "@/components/Preferencias";
import { LOCALE, type Textos } from "@/lib/i18n";
import type { Idioma, Mensagem } from "@/lib/tipos";
import { CHAT, LINGUA, type TextosChat } from "./textos";
import {
  daTurista,
  ehIdioma,
  useConversa,
  type Inicio,
  type Papel,
  type Pendente,
} from "./useConversa";

// Modo pitch (/pitch): a mesma conversa simulada da /conversa, mas em dois celulares com cara de
// WhatsApp, lado a lado. A tradução é a de verdade (DeepL, via /api/chat). Sem o logo do WhatsApp:
// só o visual (verde, fundo bege, bolhas, tiques), para a banca reconhecer o canal.

// Cores do celular (fora da paleta do site de propósito: é a tela de outro app)
const W = {
  verde: "#008069", // barra do topo e botão de enviar (4,9:1 com branco)
  fundo: "#efeae2",
  minha: "#d9fdd3",
  cinza: "#54656f", // hora, rótulos (≥ 4,5:1 no branco e no verde-claro)
  tique: "#1a8ad4",
  link: "#0a6a8c",
  aviso: "#fff3c4",
};
const FONTE_CELULAR = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

// Frases prontas para a apresentação: quem apresenta toca e a frase entra no campo do celular
const FRASES_TURISTA: Record<Idioma, (ela: string) => string[]> = {
  es: (ela) => [
    `¡Hola, ${ela}! Me encantó su historia. ¿Podemos cocinar juntas el sábado?`,
    "Somos cuatro personas y mi madre usa silla de ruedas. ¿Está bien?",
    "¡Perfecto! ¿Qué vamos a cocinar?",
  ],
  en: (ela) => [
    `Hi, ${ela}! I loved your story. Can we cook together on Saturday?`,
    "There are four of us and my mother uses a wheelchair. Is that okay?",
    "Perfect! What are we going to cook?",
  ],
  pt: (ela) => [
    `Oi, ${ela}! Amei a sua história. Podemos cozinhar juntas no sábado?`,
    "Somos quatro pessoas e minha mãe usa cadeira de rodas. Tudo bem?",
    "Perfeito! O que vamos cozinhar?",
  ],
};
const frasesAnfitria = (turista: string) => [
  `Oi, ${turista}! Que alegria. Sábado eu posso sim, minha filha.`,
  "Pode ficar tranquila: eu vou até o hotel de vocês e levo tudo. Sua mãe vai ficar bem acomodada.",
  "Vamos fazer moqueca de peixe e cocada. Vocês vão amar!",
];

// Relógio da barra de status: só no navegador (no servidor fica vazio, sem diferença na hidratação)
const assinarMinuto = (avisar: () => void) => {
  const id = setInterval(avisar, 10_000);
  return () => clearInterval(id);
};
const minutoAtual = () => Math.floor(Date.now() / 60_000);
const semMinuto = () => null;
const useMinuto = () =>
  useSyncExternalStore<number | null>(assinarMinuto, minutoAtual, semMinuto);

const formatarHora = (d: Date, idioma: Idioma) =>
  new Intl.DateTimeFormat(LOCALE[idioma], { hour: "2-digit", minute: "2-digit" }).format(d);

function mmss(s: number) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function ConversaPitch({ inicio }: { inicio: Inicio }) {
  const { lang, t } = usePreferencias();
  const c = useConversa(inicio, { rota: "/pitch", nomePadrao: "Sofía" });
  const [textos, setTextos] = useState<Record<Papel, string>>({ turista: "", anfitria: "" });
  const agora = useMinuto();

  if (c.estado === "carregando") return <PitchEsqueleto />;
  if (c.estado === "erro") {
    return (
      <Moldura>
        <div className="mx-auto flex max-w-lg flex-col items-center gap-4 py-16 text-center" role="alert">
          <h2 className="font-display text-4xl leading-tight">
            {c.naoAchou ? t.semConversa : t.erroTitulo}
          </h2>
          {!c.naoAchou && <p className="text-lg">{t.erroTexto}</p>}
          <button type="button" className="botao botao-ambar" onClick={c.tentarDeNovo}>
            {t.tentar}
          </button>
        </div>
      </Moldura>
    );
  }

  const item = inicio.tipo === "nova" ? inicio.item : null;
  const nomeAnfitria = c.dados?.pedido.anfitria.nome ?? item?.nome ?? "";
  const codigo = c.dados?.pedido.anfitria.codigo ?? item?.codigo ?? "";
  const nomeT =
    c.dados?.pedido.turista_nome ||
    c.nomeTurista.trim() ||
    t.turista.charAt(0).toUpperCase() + t.turista.slice(1);
  // Antes da 1ª mensagem ainda não se sabe o idioma da turista: a demo começa em espanhol (Sofía)
  const idiomaTurista: Idioma = c.dados?.pedido.idioma_turista ?? "es";
  const mensagens = c.dados?.mensagens ?? [];
  const traduzindo = c.pendentes.some((p) => p.estado === "enviando");

  const lados: {
    papel: Papel;
    nome: string;
    idioma: Idioma;
    outra: string;
    outraIdioma: Idioma;
    frases: string[];
  }[] = [
    {
      papel: "turista",
      nome: nomeT,
      idioma: idiomaTurista,
      outra: nomeAnfitria,
      outraIdioma: "pt",
      frases: FRASES_TURISTA[idiomaTurista](nomeAnfitria),
    },
    {
      papel: "anfitria",
      nome: nomeAnfitria,
      idioma: "pt",
      outra: nomeT,
      outraIdioma: idiomaTurista,
      frases: frasesAnfitria(nomeT),
    },
  ];

  const escrever = (papel: Papel, texto: string) =>
    setTextos((atual) => ({ ...atual, [papel]: texto }));

  const blocos = lados.map((lado) => {
    const podeEscrever = lado.papel === "turista" || Boolean(c.pedidoId);
    return (
      <div key={lado.papel} className="flex w-full max-w-[23rem] flex-col items-center gap-3">
        <p className="flex flex-wrap items-center justify-center gap-2 text-center text-base font-bold">
          <span className="rounded-full bg-creme px-3 py-0.5 uppercase tracking-[0.06em] text-tinta">
            {lado.papel === "turista" ? t.turista : t.anfitria}
          </span>
          {t.veEm(lado.nome, LINGUA[lang][lado.idioma])}
        </p>
        <Celular
          papel={lado.papel}
          idioma={lado.idioma}
          outra={lado.outra}
          outraIdioma={lado.outraIdioma}
          mensagens={mensagens}
          pendentes={c.pendentes.filter((p) => p.papel === lado.papel)}
          podeEscrever={podeEscrever}
          agora={agora}
          texto={textos[lado.papel]}
          setTexto={(v) => escrever(lado.papel, v)}
          enviar={(texto, audio) => c.enviar(lado.papel, texto, audio)}
          reenviar={c.reenviar}
          apagar={c.apagar}
        />
        <Frases
          t={t}
          frases={lado.frases}
          idioma={lado.idioma}
          podeEscrever={podeEscrever}
          escolher={(f) => {
            escrever(lado.papel, f);
            document.getElementById(`pitch-msg-${lado.papel}`)?.focus();
          }}
        />
      </div>
    );
  });

  return (
    <Moldura codigo={codigo}>
      <div className="mt-6 flex flex-col items-center gap-8 lg:flex-row lg:items-start lg:justify-center lg:gap-10">
        {blocos[0]}
        <Ponte
          t={t}
          de={LINGUA[lang][idiomaTurista]}
          para={LINGUA[lang].pt}
          traduzindo={traduzindo}
        />
        {blocos[1]}
      </div>
    </Moldura>
  );
}

// Página: topo claro com o logo e um bloco verde com textura onde ficam os celulares
function Moldura({ codigo, children }: { codigo?: string; children: React.ReactNode }) {
  const { t } = usePreferencias();
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="rounded-lg">
          <Logo />
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <SeletorIdioma />
          {codigo && (
            // Link comum (recarrega a página): a conversa nova começa do zero, sem estado antigo
            <a href={`/pitch?codigo=${encodeURIComponent(codigo)}`} className="botao botao-claro">
              <RotateCcw className="size-5" aria-hidden />
              {t.pitchNova}
            </a>
          )}
        </div>
      </header>
      <main id="conteudo" className="escuro relative flex flex-1 flex-col overflow-hidden bg-mata text-creme">
        <Padrao variante="losangos" cor="#0b5728" escala={1.3} />
        <Gasto />
        <div className="relative mx-auto w-full max-w-7xl flex-1 px-4 pb-10 pt-6 sm:px-6">
          <h1 className="text-balance font-display text-3xl leading-tight sm:text-4xl lg:text-5xl">
            {t.pitchTitulo}
          </h1>
          <p className="mt-2 max-w-3xl text-pretty text-lg">{t.pitchSub}</p>
          {children}
        </div>
        <Faixa />
      </main>
    </div>
  );
}

// Entre os dois celulares: os idiomas e o Conectaê traduzindo no meio
function Ponte({
  t,
  de,
  para,
  traduzindo,
}: {
  t: Textos;
  de: string;
  para: string;
  traduzindo: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-3 text-center lg:mt-48">
      <div className="flex items-center gap-3 lg:flex-col">
        <span className="rounded-full bg-creme px-4 py-1 text-base font-bold text-tinta">{de}</span>
        <span
          aria-hidden
          className={`grid size-14 place-items-center rounded-full bg-ambar text-tinta ${traduzindo ? "animate-pulsar" : ""}`}
        >
          <Languages className="size-7" />
        </span>
        <span className="rounded-full bg-creme px-4 py-1 text-base font-bold text-tinta">{para}</span>
      </div>
      <p className="max-w-[9rem] font-display text-2xl leading-tight text-ambar-claro">
        {t.pitchPonte}
      </p>
    </div>
  );
}

function Frases({
  t,
  frases,
  idioma,
  podeEscrever,
  escolher,
}: {
  t: Textos;
  frases: string[];
  idioma: Idioma;
  podeEscrever: boolean;
  escolher: (frase: string) => void;
}) {
  return (
    <details className="w-full">
      <summary className="inline-flex min-h-11 cursor-pointer items-center rounded-full px-3 font-bold hover:bg-creme/10">
        {t.pitchFrases}
      </summary>
      <p className="mt-1 px-3 text-base">{t.pitchFrasesDica}</p>
      <ul className="mt-2 flex flex-col gap-2" lang={LOCALE[idioma]}>
        {frases.map((f) => (
          <li key={f}>
            <button
              type="button"
              disabled={!podeEscrever}
              onClick={() => escolher(f)}
              className="w-full rounded-2xl bg-creme/10 px-4 py-2.5 text-left text-base leading-snug transition-colors hover:bg-creme/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {f}
            </button>
          </li>
        ))}
      </ul>
    </details>
  );
}

function Celular({
  papel,
  idioma,
  outra,
  outraIdioma,
  mensagens,
  pendentes,
  podeEscrever,
  agora,
  texto,
  setTexto,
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
  agora: number | null;
  texto: string;
  setTexto: (v: string) => void;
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

  const hoje = agora === null ? null : new Date(agora * 60_000);
  const rotuloDia = (d: Date) =>
    hoje && d.toDateString() === hoje.toDateString()
      ? C.hoje
      : new Intl.DateTimeFormat(LOCALE[idioma], { day: "numeric", month: "long" }).format(d);

  // Mensagens com um separador a cada dia novo, como no WhatsApp
  const itens: React.ReactNode[] = [];
  let diaAnterior = "";
  for (const m of mensagens) {
    const d = new Date(m.criado_em);
    if (d.toDateString() !== diaAnterior) {
      diaAnterior = d.toDateString();
      itens.push(<Selo key={`dia-${diaAnterior}`}>{rotuloDia(d)}</Selo>);
    }
    itens.push(<Bolha key={m.id} m={m} papel={papel} idioma={idioma} C={C} />);
  }
  if (pendentes.length > 0 && hoje && diaAnterior !== hoje.toDateString()) {
    itens.push(<Selo key="dia-hoje">{C.hoje}</Selo>);
  }

  return (
    <section
      aria-label={C.rotulo(outra)}
      lang={LOCALE[idioma]}
      className="h-[clamp(32rem,calc(100dvh-22rem),48rem)] w-full rounded-[2.75rem] bg-tinta p-2.5"
    >
      <div
        className="flex h-full flex-col overflow-hidden rounded-[2.25rem] text-[#111b21]"
        style={{ backgroundColor: W.fundo, fontFamily: FONTE_CELULAR }}
      >
        {/* Barra de status do celular (enfeite) */}
        <div
          aria-hidden
          className="relative flex h-9 shrink-0 items-center justify-between px-7 text-base font-semibold text-white"
          style={{ backgroundColor: W.verde }}
        >
          <span className="tabular-nums">{hoje ? formatarHora(hoje, idioma) : ""}</span>
          <span className="absolute left-1/2 top-2 h-6 w-24 -translate-x-1/2 rounded-full bg-tinta" />
          <span className="flex items-center gap-1">
            <Signal className="size-4" />
            <Wifi className="size-4" />
            <BatteryFull className="size-5" />
          </span>
        </div>

        <header
          className="flex shrink-0 items-center gap-2 px-2 pb-2.5 pt-1 text-white"
          style={{ backgroundColor: W.verde }}
        >
          <ArrowLeft aria-hidden className="size-6 shrink-0" />
          <span
            aria-hidden
            className={`grid size-10 shrink-0 place-items-center rounded-full text-lg font-bold ${
              papel === "turista" ? "bg-ambar text-tinta" : "bg-urucum-claro text-urucum-escuro"
            }`}
          >
            {outra.trim().charAt(0).toUpperCase() || "?"}
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-lg font-semibold">{outra}</p>
            <p className="truncate text-base">{C.fala(LINGUA[idioma][outraIdioma])}</p>
          </div>
          <span aria-hidden className="flex shrink-0 items-center gap-4 pr-2">
            <Video className="size-6" />
            <Phone className="size-5" />
            <EllipsisVertical className="size-5" />
          </span>
        </header>

        <div className="relative min-h-0 flex-1">
          <Padrao variante="pintas" cor="#e7e0d5" escala={0.9} />
          <ol
            ref={lista}
            role="log"
            tabIndex={0}
            className="relative flex h-full flex-col gap-1.5 overflow-y-auto px-3 py-3 focus-visible:outline-offset-[-3px]"
          >
            <li
              className="mx-auto mb-1 max-w-[92%] rounded-lg px-3 py-1.5 text-center text-base leading-snug text-[#3b3a30]"
              style={{ backgroundColor: W.aviso }}
            >
              {C.aviso}
            </li>
            {itens}
            {pendentes.map((p) => (
              <BolhaPendente key={p.id} p={p} C={C} reenviar={reenviar} apagar={apagar} />
            ))}
            {!podeEscrever && total === 0 && <Selo>{C.esperando}</Selo>}
          </ol>
        </div>

        <Teclado
          papel={papel}
          outra={outra}
          C={C}
          podeEscrever={podeEscrever}
          texto={texto}
          setTexto={setTexto}
          enviar={enviar}
        />
        {/* Barrinha de "início" do celular (enfeite) */}
        <div aria-hidden className="flex h-6 shrink-0 items-center justify-center">
          <span className="h-1 w-28 rounded-full bg-tinta/70" />
        </div>
      </div>
    </section>
  );
}

function Selo({ children }: { children: React.ReactNode }) {
  return (
    <li className="mx-auto my-1 rounded-lg bg-white px-3 py-1 text-center text-base" style={{ color: W.cinza }}>
      {children}
    </li>
  );
}

// Ondinha do áudio (enfeite): o texto da mensagem é a transcrição
const ALTURAS = [35, 60, 45, 80, 55, 95, 40, 70, 50, 85, 30, 65, 75, 45, 90, 55, 35, 60, 40, 70];

function OndaAudio({ C }: { C: TextosChat }) {
  return (
    <>
      <div aria-hidden className="flex items-center gap-2 py-1">
        <span className="grid size-9 shrink-0 place-items-center rounded-full text-white" style={{ backgroundColor: W.cinza }}>
          <Play className="size-4 translate-x-px" fill="currentColor" />
        </span>
        <span className="flex h-7 min-w-36 flex-1 items-center gap-[3px]">
          {ALTURAS.map((h, i) => (
            <span key={i} className="w-[3px] rounded-full bg-[#8696a0]" style={{ height: `${h}%` }} />
          ))}
        </span>
        <Mic className="size-5 shrink-0" style={{ color: W.tique }} />
      </div>
      <p className="mb-0.5 text-base" style={{ color: W.cinza }}>
        {C.voz}
      </p>
    </>
  );
}

function Bolha({ m, papel, idioma, C }: { m: Mensagem; papel: Papel; idioma: Idioma; C: TextosChat }) {
  const [verOriginal, setVerOriginal] = useState(false);
  const minha = papel === "turista" ? daTurista(m) : !daTurista(m);
  const original = m.texto_original ?? "";
  const traduzida = !minha && Boolean(m.texto_traduzido) && m.texto_traduzido !== original;
  const texto = minha ? original : m.texto_traduzido || original;
  const linguaOriginal = ehIdioma(m.idioma_original) ? LINGUA[idioma][m.idioma_original] : null;

  return (
    <li className={`flex ${minha ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] rounded-xl px-3 pb-1 pt-1.5 ${minha ? "rounded-tr-sm" : "rounded-tl-sm"}`}
        style={{ backgroundColor: minha ? W.minha : "#ffffff" }}
      >
        {traduzida && (
          <p className="flex items-center gap-1.5 text-base italic" style={{ color: W.cinza }}>
            <Languages className="size-4 shrink-0" aria-hidden />
            {linguaOriginal ? C.traduzidoDe(linguaOriginal) : C.traduzido}
          </p>
        )}
        {m.tipo === "audio" && <OndaAudio C={C} />}
        <p
          lang={minha && ehIdioma(m.idioma_original) ? m.idioma_original : undefined}
          className="whitespace-pre-line text-lg leading-snug"
        >
          {texto}
        </p>
        {traduzida && verOriginal && (
          <p
            lang={ehIdioma(m.idioma_original) ? m.idioma_original : undefined}
            className="mt-1.5 border-t border-[#54656f]/25 pt-1.5 text-base italic"
            style={{ color: W.cinza }}
          >
            {original}
          </p>
        )}
        <div className="flex items-center justify-end gap-x-3 text-base" style={{ color: W.cinza }}>
          {traduzida && (
            <button
              type="button"
              aria-expanded={verOriginal}
              onClick={(e) => {
                const bolha = e.currentTarget.closest("li");
                setVerOriginal((v) => !v);
                // A bolha cresce: rola o necessário para o original aparecer inteiro
                requestAnimationFrame(() => bolha?.scrollIntoView({ block: "nearest", behavior: "smooth" }));
              }}
              className="-my-2 mr-auto inline-flex min-h-11 items-center font-semibold underline-offset-2 hover:underline"
              style={{ color: W.link }}
            >
              {verOriginal ? C.esconderOriginal : C.verOriginal}
            </button>
          )}
          <span className="inline-flex items-center gap-1">
            <time dateTime={m.criado_em} className="tabular-nums">
              {formatarHora(new Date(m.criado_em), idioma)}
            </time>
            {minha && (
              <>
                <CheckCheck className="size-4" style={{ color: W.tique }} aria-hidden />
                <span className="sr-only">{C.lida}</span>
              </>
            )}
          </span>
        </div>
      </div>
    </li>
  );
}

function BolhaPendente({
  p,
  C,
  reenviar,
  apagar,
}: {
  p: Pendente;
  C: TextosChat;
  reenviar: (p: Pendente) => void;
  apagar: (id: string) => void;
}) {
  return (
    <li className="flex justify-end">
      <div className="max-w-[85%] rounded-xl rounded-tr-sm px-3 pb-1 pt-1.5" style={{ backgroundColor: W.minha }}>
        {p.audio ? <OndaAudio C={C} /> : <p className="whitespace-pre-line text-lg leading-snug">{p.texto}</p>}
        {p.estado === "enviando" ? (
          <p role="status" className="flex items-center justify-end gap-1.5 text-base" style={{ color: W.cinza }}>
            <Clock3 className="size-4" aria-hidden />
            {C.enviando}
          </p>
        ) : (
          <div role="alert" className="mt-1 flex flex-col items-end gap-1 text-base">
            <p className="flex items-center gap-1.5 font-semibold text-urucum">
              <CircleAlert className="size-4 shrink-0" aria-hidden />
              {C.falhou}
              {p.erro ? ` ${p.erro}` : ""}
            </p>
            <div className="flex gap-3 text-tinta">
              <button
                type="button"
                onClick={() => reenviar(p)}
                className="-my-2 inline-flex min-h-11 items-center gap-1 font-semibold underline"
              >
                <RotateCcw className="size-4" aria-hidden />
                {C.tentar}
              </button>
              <button
                type="button"
                onClick={() => apagar(p.id)}
                className="-my-2 inline-flex min-h-11 items-center gap-1 font-semibold underline"
              >
                <Trash2 className="size-4" aria-hidden />
                {C.apagar}
              </button>
            </div>
          </div>
        )}
      </div>
    </li>
  );
}

// Campo de mensagem como o do WhatsApp: com texto, o botão redondo envia; vazio, ele grava áudio
function Teclado({
  papel,
  outra,
  C,
  podeEscrever,
  texto,
  setTexto,
  enviar,
}: {
  papel: Papel;
  outra: string;
  C: TextosChat;
  podeEscrever: boolean;
  texto: string;
  setTexto: (v: string) => void;
  enviar: (texto: string, audio?: Gravacao) => void;
}) {
  const gravador = useGravador((g) => enviar("", g));
  const gravando = gravador.estado === "gravando";
  const temTexto = Boolean(texto.trim());
  const idCampo = `pitch-msg-${papel}`;

  function mandar(e?: React.FormEvent) {
    e?.preventDefault();
    const limpo = texto.trim();
    if (!limpo || !podeEscrever) return;
    enviar(limpo);
    setTexto("");
  }

  return (
    <form onSubmit={mandar} className="flex shrink-0 flex-col gap-1.5 px-2 pt-1.5">
      {gravador.estado === "erro" && (
        <p role="alert" className="rounded-lg bg-white px-3 py-1.5 text-base font-semibold text-urucum">
          {C.microfone}
        </p>
      )}
      <div className="flex items-end gap-2">
        <label htmlFor={idCampo} className="sr-only">
          {C.rotulo(outra)}
        </label>
        {gravando ? (
          <p
            role="status"
            className="flex min-h-12 flex-1 items-center gap-2 rounded-3xl bg-white px-4 text-lg font-semibold text-urucum"
          >
            <span className="size-2.5 animate-pulsar rounded-full bg-urucum" aria-hidden />
            {C.gravando} {mmss(gravador.segundos)}
          </p>
        ) : (
          <div className="flex min-h-12 flex-1 items-end gap-2 rounded-3xl bg-white pl-3 pr-4 has-[textarea:focus-visible]:outline-3 has-[textarea:focus-visible]:outline-offset-2 has-[textarea:focus-visible]:outline-tinta">
            <Smile aria-hidden className="mb-3 size-6 shrink-0" style={{ color: W.cinza }} />
            <textarea
              id={idCampo}
              rows={1}
              value={texto}
              disabled={!podeEscrever}
              // Desativado, o aviso "espere a turista" já aparece na conversa; aqui fica o idioma
              placeholder={C.placeholder}
              onChange={(e) => setTexto(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) mandar(e);
              }}
              // O anel de foco fica na pílula inteira (has-[textarea:focus-visible]), não só no campo
              style={{ outline: "none" }}
              className="max-h-28 min-h-12 min-w-0 flex-1 resize-none bg-transparent py-2.5 text-lg leading-snug placeholder:text-[#54656f] disabled:opacity-60"
            />
          </div>
        )}
        {gravando ? (
          <button
            type="button"
            onClick={gravador.parar}
            aria-label={C.pararEnviar}
            className="grid size-12 shrink-0 place-items-center rounded-full bg-urucum text-white"
          >
            <Square className="size-4" fill="currentColor" aria-hidden />
          </button>
        ) : temTexto ? (
          <button
            type="submit"
            disabled={!podeEscrever}
            aria-label={C.enviar}
            className="grid size-12 shrink-0 place-items-center rounded-full text-white disabled:opacity-60"
            style={{ backgroundColor: W.verde }}
          >
            <Send className="size-5 translate-x-px" aria-hidden />
          </button>
        ) : (
          <button
            type="button"
            disabled={!podeEscrever || gravador.estado === "pedindo"}
            onClick={gravador.gravar}
            aria-label={C.gravar}
            className="grid size-12 shrink-0 place-items-center rounded-full text-white disabled:opacity-60"
            style={{ backgroundColor: W.verde }}
          >
            <Mic className="size-5" aria-hidden />
          </button>
        )}
      </div>
    </form>
  );
}

export function PitchEsqueleto() {
  return (
    <Moldura>
      <div
        className="mt-6 flex flex-col items-center gap-8 lg:flex-row lg:justify-center lg:gap-10"
        role="status"
        aria-label="Carregando"
      >
        <div className="h-[clamp(32rem,calc(100dvh-22rem),48rem)] w-full max-w-[23rem] animate-pulsar rounded-[2.75rem] bg-tinta/60" />
        <div className="hidden size-14 rounded-full bg-ambar/60 lg:mt-48 lg:block" />
        <div className="hidden h-[clamp(32rem,calc(100dvh-22rem),48rem)] w-full max-w-[23rem] animate-pulsar rounded-[2.75rem] bg-tinta/60 lg:block" />
      </div>
    </Moldura>
  );
}
