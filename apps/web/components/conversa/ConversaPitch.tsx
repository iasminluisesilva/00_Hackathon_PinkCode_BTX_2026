"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { BatteryFull, Languages, RotateCcw, Signal, Wifi } from "lucide-react";
import { Logo, SeletorIdioma } from "@/components/Cabecalho";
import { Faixa, Gasto, Padrao } from "@/components/Padroes";
import { usePreferencias } from "@/components/Preferencias";
import { LOCALE, type Textos } from "@/lib/i18n";
import type { Idioma } from "@/lib/tipos";
import { Tela } from "./Conversa";
import { LINGUA } from "./textos";
import { useConversa, type Inicio, type Papel } from "./useConversa";

// Modo pitch (/pitch): a conversa do app vista pelos dois lados, em dois celulares lado a lado.
// Dentro de cada celular está a mesma tela de chat da /conversa (Tela), com a tradução de verdade
// (DeepL, via /api/chat). No uso real, a turista fica na /conversa e a anfitriã responde pelo painel.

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

// Altura do celular: cabe na tela do projetor sem rolar (com o título e as frases prontas)
const ALTURA_CELULAR = "h-[clamp(32rem,calc(100dvh-22rem),48rem)]";

type Rascunho = { texto: string; vez: number };

export function ConversaPitch({ inicio }: { inicio: Inicio }) {
  const { lang, t } = usePreferencias();
  const c = useConversa(inicio, { rota: "/pitch", nomePadrao: "Sofía" });
  // Texto posto no campo de cada celular pelas frases prontas ("vez" recomeça o campo, mesmo com a mesma frase)
  const [rascunhos, setRascunhos] = useState<Record<Papel, Rascunho>>({
    turista: { texto: "", vez: 0 },
    anfitria: { texto: "", vez: 0 },
  });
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

  const escolherFrase = (papel: Papel, texto: string) => {
    setRascunhos((atual) => ({ ...atual, [papel]: { texto, vez: atual[papel].vez + 1 } }));
    // O campo recomeça com a frase: foca nele depois de desenhar (id do Compositor da Tela)
    requestAnimationFrame(() => document.getElementById(`msg-${papel}`)?.focus());
  };

  const blocos = lados.map((lado) => {
    const podeEscrever = lado.papel === "turista" || Boolean(c.pedidoId);
    const rascunho = rascunhos[lado.papel];
    return (
      <div key={lado.papel} className="flex w-full max-w-[23rem] flex-col items-center gap-3">
        <p className="flex flex-wrap items-center justify-center gap-2 text-center text-base font-bold">
          <span className="rounded-full bg-creme px-3 py-0.5 uppercase tracking-[0.06em] text-tinta">
            {lado.papel === "turista" ? t.turista : t.anfitria}
          </span>
          {t.veEm(lado.nome, LINGUA[lang][lado.idioma])}
        </p>
        <Celular idioma={lado.idioma} agora={agora}>
          <Tela
            papel={lado.papel}
            idioma={lado.idioma}
            outra={lado.outra}
            outraIdioma={lado.outraIdioma}
            mensagens={mensagens}
            pendentes={c.pendentes.filter((p) => p.papel === lado.papel)}
            podeEscrever={podeEscrever}
            pedirNome={false}
            nomeTurista={c.nomeTurista}
            setNomeTurista={c.setNomeTurista}
            textoInicial={rascunho.texto}
            chaveTexto={rascunho.vez}
            enviar={(texto, audio) => c.enviar(lado.papel, texto, audio)}
            reenviar={c.reenviar}
            apagar={c.apagar}
            className="min-h-0 flex-1"
          />
        </Celular>
        <Frases
          t={t}
          frases={lado.frases}
          idioma={lado.idioma}
          podeEscrever={podeEscrever}
          escolher={(f) => escolherFrase(lado.papel, f)}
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

// Moldura de celular (enfeite) em volta da tela de chat do app
function Celular({
  idioma,
  agora,
  children,
}: {
  idioma: Idioma;
  agora: number | null;
  children: React.ReactNode;
}) {
  const hora =
    agora === null
      ? ""
      : new Intl.DateTimeFormat(LOCALE[idioma], { hour: "2-digit", minute: "2-digit" }).format(
          new Date(agora * 60_000),
        );
  return (
    <div className={`${ALTURA_CELULAR} w-full rounded-[2.75rem] bg-tinta p-2.5`}>
      {/* Texto e foco voltam ao normal: o bloco verde em volta deixa o texto creme e o foco âmbar */}
      <div className="flex h-full flex-col overflow-hidden rounded-[2.25rem] bg-creme text-tinta [&_:focus-visible]:outline-tinta!">
        <div
          aria-hidden
          className="relative flex h-9 shrink-0 items-center justify-between bg-tinta px-7 text-base font-semibold text-areia"
        >
          <span className="tabular-nums">{hora}</span>
          <span className="absolute left-1/2 top-2 h-6 w-24 -translate-x-1/2 rounded-full bg-black" />
          <span className="flex items-center gap-1">
            <Signal className="size-4" />
            <Wifi className="size-4" />
            <BatteryFull className="size-5" />
          </span>
        </div>
        {children}
        <div aria-hidden className="flex h-6 shrink-0 items-center justify-center bg-creme">
          <span className="h-1 w-28 rounded-full bg-tinta/70" />
        </div>
      </div>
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

export function PitchEsqueleto() {
  return (
    <Moldura>
      <div
        className="mt-6 flex flex-col items-center gap-8 lg:flex-row lg:justify-center lg:gap-10"
        role="status"
        aria-label="Carregando"
      >
        <div className={`${ALTURA_CELULAR} w-full max-w-[23rem] animate-pulsar rounded-[2.75rem] bg-tinta/60`} />
        <div className="hidden size-14 rounded-full bg-ambar/60 lg:mt-48 lg:block" />
        <div className={`hidden ${ALTURA_CELULAR} w-full max-w-[23rem] animate-pulsar rounded-[2.75rem] bg-tinta/60 lg:block`} />
      </div>
    </Moldura>
  );
}
