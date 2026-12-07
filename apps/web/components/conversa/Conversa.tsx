"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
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
import { LOCALE, campo } from "@/lib/i18n";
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

export type { Inicio } from "./useConversa";

// T3 · Chat simulado (plano B): a mesma conversa do WhatsApp, vista pelos dois lados
export function Conversa({ inicio }: { inicio: Inicio }) {
  const { lang, t } = usePreferencias();
  const {
    estado,
    naoAchou,
    tentarDeNovo,
    dados,
    pedidoId,
    pendentes,
    enviar,
    reenviar,
    apagar,
    rascunho,
    nomeTurista,
    setNomeTurista,
  } = useConversa(inicio);
  const [lado, setLado] = useState<Papel>("turista");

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
            onClick={tentarDeNovo}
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
              enviar={(texto, audio) => enviar(tela.papel, texto, audio)}
              reenviar={reenviar}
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
