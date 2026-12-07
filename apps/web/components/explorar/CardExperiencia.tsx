"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Clock, Home, MapPin, Play, Square, Users } from "lucide-react";
import {
  LOCALE,
  campo,
  formatarDuracao,
  formatarPreco,
  nomeAcessibilidade,
  nomeOnde,
  nomeSaber,
} from "@/lib/i18n";
import type { Idioma, ItemVitrine } from "@/lib/tipos";
import { ICONE_ACESSIBILIDADE } from "../Acessibilidade";
import { BotaoSalvar } from "../BotaoSalvar";
import { usePreferencias } from "../Preferencias";
import { ICONE_SABER, Retrato } from "../Retrato";
import { TEXTOS, type TextosExplorar } from "./textos";

// ---------- Textos da mulher no idioma certo ----------

// O título caiu no português (sem tradução): marca o lang para o leitor de tela pronunciar certo
export function langDoTitulo(item: ItemVitrine, lang: Idioma): string | undefined {
  if (lang === "pt") return undefined;
  return item[`titulo_${lang}`]?.trim() ? undefined : "pt-BR";
}

function noIdioma(item: ItemVitrine, nome: "historia" | "resumo", lang: Idioma): { texto: string; idioma: Idioma } {
  const proprio = item[`${nome}_${lang}`]?.trim();
  if (proprio) return { texto: proprio, idioma: lang };
  return { texto: item[`${nome}_pt`]?.trim() ?? "", idioma: "pt" };
}

// Primeiras frases da história, até uns 160 caracteres (o "trecho")
function comeco(texto: string, limite = 160): string {
  let saida = "";
  for (const frase of texto.split(/(?<=[.!?…])\s+/)) {
    if (saida && `${saida} ${frase}`.length > limite) break;
    saida = saida ? `${saida} ${frase}` : frase;
  }
  return saida;
}

type Fala = { texto: string; idioma: Idioma };

// Trecho lido em voz alta (sem gravação) e usado como legenda: começo da história, senão o resumo
function trechoDe(item: ItemVitrine, lang: Idioma): Fala {
  const historia = noIdioma(item, "historia", lang);
  if (historia.texto) return { texto: comeco(historia.texto), idioma: historia.idioma };
  return noIdioma(item, "resumo", lang);
}

// ---------- "Ouvir a história": um trecho por vez na página ----------

const TRECHO_SEGUNDOS = 20;
let pararAtual: (() => void) | null = null;

// Fora do React: com gravação, toca os primeiros ~20 s com new Audio(); sem, lê o trecho com a
// voz do navegador. Devolve a função que para. Começar outro trecho para o que estava tocando.
function tocar(audioUrl: string | null, fala: Fala, aoAcabar: () => void): () => void {
  pararAtual?.();
  let ativo = true;
  let soltar = () => {};
  const acabar = () => {
    if (!ativo) return;
    ativo = false;
    soltar();
    if (pararAtual === acabar) pararAtual = null;
    aoAcabar();
  };

  if (audioUrl) {
    const audio = new Audio(audioUrl);
    const aoTempo = () => {
      const t = audio.currentTime;
      if (t >= TRECHO_SEGUNDOS) acabar();
      // Abaixa o volume nos 2 últimos segundos para o corte não ser seco
      else if (t > TRECHO_SEGUNDOS - 2) audio.volume = Math.max(0, (TRECHO_SEGUNDOS - t) / 2);
    };
    audio.addEventListener("timeupdate", aoTempo);
    audio.addEventListener("ended", acabar);
    audio.addEventListener("error", acabar);
    soltar = () => {
      audio.removeEventListener("timeupdate", aoTempo);
      audio.removeEventListener("ended", acabar);
      audio.removeEventListener("error", acabar);
      audio.pause();
    };
    audio.play().catch(acabar);
  } else {
    const voz = window.speechSynthesis;
    const frase = new SpeechSynthesisUtterance(fala.texto);
    frase.lang = LOCALE[fala.idioma];
    const escolhida = voz.getVoices().find((v) => v.lang.toLowerCase().startsWith(fala.idioma));
    if (escolhida) frase.voice = escolhida;
    frase.rate = 0.95;
    frase.onend = acabar;
    frase.onerror = acabar;
    soltar = () => voz.cancel();
    voz.cancel();
    voz.speak(frase);
  }

  pararAtual = acabar;
  return acabar;
}

const semAssinatura = () => () => {};

function useTrecho(item: ItemVitrine, lang: Idioma) {
  const legenda = useMemo(() => trechoDe(item, lang), [item, lang]);
  // No servidor e na hidratação, supõe que tem voz; o navegador corrige depois
  const temVoz = useSyncExternalStore(semAssinatura, () => "speechSynthesis" in window, () => true);
  const audioUrl = item.historia_audio_url;
  const disponivel = Boolean(audioUrl) || (temVoz && Boolean(legenda.texto));
  const [tocando, setTocando] = useState(false);
  const parar = useRef<(() => void) | null>(null);

  // Saiu da tela ou trocou o idioma no meio: para
  useEffect(() => {
    const ref = parar;
    return () => ref.current?.();
  }, [lang]);

  function alternar() {
    if (parar.current) {
      parar.current();
      return;
    }
    parar.current = tocar(audioUrl, legenda, () => {
      parar.current = null;
      setTocando(false);
    });
    setTocando(true);
  }

  return { disponivel, tocando, alternar, legenda };
}

// ---------- Selos: onde + acessibilidade (no máximo 2 visíveis + "+N") ----------

export function Selos({
  item,
  lang,
  T,
  comOnde = true,
}: {
  item: ItemVitrine;
  lang: Idioma;
  T: TextosExplorar;
  comOnde?: boolean;
}) {
  const acess = item.acessibilidade ?? [];
  if (!comOnde && acess.length === 0) return null;
  const resto = acess.slice(2);
  const nomesResto = resto.map((a) => nomeAcessibilidade(a, lang)).join(", ");
  const IconeOnde = item.onde === "vai_ate_voce" ? MapPin : Home;
  // Impeccable · polish: em vez de 3 a 4 pílulas coloridas por card (a "sopa de tags" das páginas
  // geradas), texto com ícone. O "onde" mantém a cor dele (mata ou urucum) e vem primeiro;
  // a acessibilidade vem em tinta, uma informação por item, sem fundo.
  return (
    <ul aria-label={T.selos} className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-base font-bold leading-tight">
      {comOnde && (
        <li className={`inline-flex items-center gap-1.5 ${item.onde === "vai_ate_voce" ? "text-mata" : "text-urucum"}`}>
          <IconeOnde className="size-4 shrink-0" aria-hidden />
          {nomeOnde(item.onde, lang)}
        </li>
      )}
      {acess.slice(0, 2).map((a) => {
        const Icone = ICONE_ACESSIBILIDADE[a];
        return (
          <li key={a} className="inline-flex items-center gap-1.5 text-tinta">
            <Icone className="size-4 shrink-0" aria-hidden />
            {nomeAcessibilidade(a, lang)}
          </li>
        );
      })}
      {resto.length > 0 && (
        <li title={nomesResto} className="text-tinta-suave">
          <span aria-hidden>+{resto.length}</span>
          <span className="sr-only">{T.maisSelos(resto.length, nomesResto)}</span>
        </li>
      )}
    </ul>
  );
}

// ---------- Card da experiência (T1) ----------

export function CardExperiencia({ item }: { item: ItemVitrine }) {
  const { lang } = usePreferencias();
  const T: TextosExplorar = TEXTOS[lang];
  const titulo = campo(item, "titulo", lang);
  const trecho = useTrecho(item, lang);
  const IconeSaber = ICONE_SABER[item.saber];

  return (
    // Impeccable · polish: sem o "card que sobe" no hover; quem responde ao ponteiro é o título (sublinhado)
    <article className="cartao group relative flex h-full flex-col overflow-hidden">
      <div className="relative aspect-[4/3]">
        <Retrato
          nome={item.nome}
          saber={item.saber}
          fotoUrl={item.foto_url}
          alt={campo(item, "foto_desc", lang) || item.nome}
          semIcone
        />
        {/* O saber escrito no lugar do ícone da ilustração (o canto direito é do ♡) */}
        <span className="absolute left-3 top-3 inline-flex max-w-[calc(100%-5rem)] items-center gap-1.5 rounded-full bg-creme px-3 py-0.5 text-base font-bold leading-tight text-tinta">
          <IconeSaber className="size-4 shrink-0" aria-hidden />
          {nomeSaber(item.saber, lang)}
        </span>
        <div className="absolute right-3 top-3 z-10">
          <BotaoSalvar codigo={item.codigo} titulo={titulo} />
        </div>
        {/* Legenda do trecho enquanto toca, por cima da ilustração (não mexe na altura do card) */}
        {trecho.tocando && trecho.legenda.texto && (
          <p
            lang={trecho.legenda.idioma === "pt" ? "pt-BR" : trecho.legenda.idioma}
            className="absolute inset-x-3 bottom-3 line-clamp-4 rounded-2xl bg-tinta/90 px-3 py-2 text-base leading-snug text-creme"
          >
            <span className="sr-only">{T.legenda}: </span>
            {trecho.legenda.texto}
          </p>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <h3 lang={langDoTitulo(item, lang)} className="font-display text-[1.75rem] leading-tight text-tinta">
            {/* O link cobre o card inteiro: um alvo de toque grande e um só item no leitor de tela */}
            <Link
              href={`/ela/${item.codigo}`}
              className="decoration-urucum decoration-[3px] underline-offset-[0.18em] group-hover:underline after:absolute after:inset-0 after:rounded-card focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-3 focus-visible:after:outline-offset-4 focus-visible:after:outline-tinta"
            >
              {titulo}
            </Link>
          </h3>
          <p className="mt-1 font-bold text-urucum">
            {item.nome}
            {item.bairro ? ` · ${item.bairro}` : ""}
          </p>
        </div>

        {item.duracao_min || item.max_pessoas ? (
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-base text-tinta-suave">
            {item.duracao_min ? (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-4 shrink-0" aria-hidden />
                {formatarDuracao(item.duracao_min)}
              </span>
            ) : null}
            {item.max_pessoas ? (
              <span className="inline-flex items-center gap-1.5">
                <Users className="size-4 shrink-0" aria-hidden />
                {T.ate(item.max_pessoas)}
              </span>
            ) : null}
          </p>
        ) : null}

        <Selos item={item} lang={lang} T={T} />

        {/* Rodapé: ▶ ouvir à esquerda e o preço em texto à direita (se faltar espaço, o preço desce, sempre à direita) */}
        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-tinta/10 pt-4">
          {trecho.disponivel && (
            <button
              type="button"
              onClick={trecho.alternar}
              aria-pressed={trecho.tocando}
              className={`botao relative z-10 min-h-11 px-4 text-base ${trecho.tocando ? "bg-tinta text-areia" : "botao-claro"}`}
            >
              {trecho.tocando ? (
                <Square className="size-4" fill="currentColor" aria-hidden />
              ) : (
                <Play className="size-4" fill="currentColor" aria-hidden />
              )}
              {trecho.tocando ? T.parar : T.ouvir}
              <span className="sr-only">
                {trecho.tocando ? T.sufixoParar(item.nome) : T.sufixoOuvir(item.nome)}
              </span>
            </button>
          )}
          {/* "por pessoa" fica embaixo, no tamanho mínimo do projeto (16 px), para o valor mandar */}
          {item.preco_pessoa != null && (
            <p className="ml-auto shrink-0 text-right">
              <span className="block text-[1.75rem] font-extrabold leading-none tabular-nums text-tinta">
                {formatarPreco(item.preco_pessoa, lang)}
              </span>{" "}
              <span className="mt-1 block text-base leading-tight text-tinta-suave">{T.porPessoa}</span>
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

export function CardExperienciaEsqueleto() {
  return (
    <div className="cartao overflow-hidden" aria-hidden>
      <div className="aspect-[4/3] animate-pulsar bg-areia-escura" />
      <div className="flex flex-col gap-3 p-5">
        <div className="h-8 w-4/5 animate-pulsar rounded-lg bg-areia-escura" />
        <div className="h-5 w-1/2 animate-pulsar rounded bg-areia-escura" />
        <div className="h-5 w-2/3 animate-pulsar rounded bg-areia-escura" />
        <div className="flex gap-2">
          <div className="h-7 w-32 animate-pulsar rounded-full bg-areia-escura" />
          <div className="h-7 w-28 animate-pulsar rounded-full bg-areia-escura" />
        </div>
        <div className="mt-2 flex items-end justify-between border-t border-tinta/10 pt-4">
          <div className="h-11 w-40 animate-pulsar rounded-full bg-areia-escura" />
          <div className="h-10 w-20 animate-pulsar rounded-lg bg-areia-escura" />
        </div>
      </div>
    </div>
  );
}
