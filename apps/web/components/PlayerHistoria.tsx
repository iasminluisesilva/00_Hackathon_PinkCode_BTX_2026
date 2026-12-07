"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AudioLines, ChevronDown, Pause, Play } from "lucide-react";
import type { Textos } from "@/lib/i18n";

// Divide a história em frases para a legenda acompanhar o áudio
export function frases(texto: string): string[] {
  return texto
    .split(/(?<=[.!?…:])\s+/)
    .map((f) => f.trim())
    .filter(Boolean);
}

function mmss(s: number) {
  if (!Number.isFinite(s)) return "0:00";
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
}

type Props = {
  audioUrl: string | null;
  texto: string;
  t: Textos;
  langTexto: string;
  // T4: a legenda mostra só a frase da vez e um botão abre a transcrição completa.
  // Sem esta prop, a legenda mostra a história inteira (como antes).
  transcricao?: { ver: string; esconder: string };
};

// "A história dela": a voz dela + legenda. Feito para o bloco verde (fundo escuro).
// Sem marcação de tempo da transcrição, a frase atual é estimada pelo tamanho de cada frase.
export function PlayerHistoria({ audioUrl, texto, t, langTexto, transcricao }: Props) {
  const audio = useRef<HTMLAudioElement>(null);
  const [tocando, setTocando] = useState(false);
  const [tempo, setTempo] = useState(0);
  const [duracao, setDuracao] = useState(0);
  const medindo = useRef(false);
  const lista = useMemo(() => frases(texto), [texto]);

  // Onde cada frase termina, de 0 a 1
  const limites = useMemo(() => {
    const total = lista.reduce((n, f) => n + f.length, 0) || 1;
    return lista.reduce<number[]>((acc, f) => [...acc, (acc.at(-1) ?? 0) + f.length / total], []);
  }, [lista]);

  const progresso = duracao ? tempo / duracao : 0;
  const atual = tocando || tempo > 0 ? limites.findIndex((l) => progresso <= l) : -1;

  useEffect(() => {
    const a = audio.current;
    return () => a?.pause();
  }, []);

  function alternar() {
    const a = audio.current;
    if (!a) return;
    if (a.paused) void a.play();
    else a.pause();
  }

  if (!audioUrl) {
    return (
      <div className="flex flex-col gap-5">
        <p className="flex items-start gap-2 rounded-2xl bg-ambar-claro px-4 py-3 text-base font-medium text-tinta">
          <AudioLines className="mt-0.5 size-4 shrink-0" aria-hidden />
          {t.semAudio}
        </p>
        {transcricao ? (
          <LegendaETranscricao lista={lista} atual={-1} lang={langTexto} titulo={t.legenda} rotulos={transcricao} />
        ) : (
          <Legenda lista={lista} atual={-1} lang={langTexto} titulo={t.legenda} />
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <audio
        ref={audio}
        src={audioUrl}
        preload="metadata"
        onPlay={() => setTocando(true)}
        onPause={() => setTocando(false)}
        onEnded={() => setTocando(false)}
        onTimeUpdate={(e) => {
          if (!medindo.current) setTempo(e.currentTarget.currentTime);
        }}
        onLoadedMetadata={(e) => {
          const a = e.currentTarget;
          // Áudio gravado no Chrome (webm) chega sem duração: pular para o fim faz o navegador medir
          if (a.duration === Infinity) {
            medindo.current = true;
            a.currentTime = 1e101;
            return;
          }
          setDuracao(a.duration);
        }}
        onDurationChange={(e) => {
          const a = e.currentTarget;
          if (!Number.isFinite(a.duration)) return;
          setDuracao(a.duration);
          if (medindo.current) {
            medindo.current = false;
            a.currentTime = 0;
          }
        }}
      />
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={alternar}
          aria-label={tocando ? t.pausar : t.tocar}
          className="botao size-16 shrink-0 rounded-full bg-ambar p-0 text-tinta"
        >
          {tocando ? <Pause className="size-7" fill="currentColor" /> : <Play className="ml-1 size-7" fill="currentColor" />}
        </button>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <input
            type="range"
            min={0}
            max={duracao || 0}
            step={0.1}
            value={tempo}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (audio.current) audio.current.currentTime = v;
              setTempo(v);
            }}
            aria-label={t.tocar}
            aria-valuetext={`${mmss(tempo)} / ${mmss(duracao)}`}
            className="h-3 w-full cursor-pointer appearance-none rounded-full accent-ambar"
            style={{ background: `linear-gradient(to right, #de8f05 ${progresso * 100}%, #fffcf7 ${progresso * 100}%)` }}
          />
          <div className="flex justify-between text-base font-bold tabular-nums text-areia">
            <span>{mmss(tempo)}</span>
            <span>{mmss(duracao)}</span>
          </div>
        </div>
      </div>
      {transcricao ? (
        <LegendaETranscricao lista={lista} atual={atual} lang={langTexto} titulo={t.legenda} rotulos={transcricao} />
      ) : (
        <Legenda lista={lista} atual={atual} lang={langTexto} titulo={t.legenda} />
      )}
    </div>
  );
}

// Legenda sempre visível com a frase da vez (antes de tocar, a primeira) e, embaixo,
// "Ver transcrição completa", que abre a história inteira com a frase da vez marcada.
function LegendaETranscricao({
  lista,
  atual,
  lang,
  titulo,
  rotulos,
}: {
  lista: string[];
  atual: number;
  lang: string;
  titulo: string;
  rotulos: { ver: string; esconder: string };
}) {
  const [aberta, setAberta] = useState(false);
  const id = useId();
  const frase = lista[Math.max(atual, 0)] ?? "";
  return (
    <div className="flex flex-col gap-4">
      <figure className="flex flex-col gap-2">
        <figcaption className="text-base font-extrabold uppercase tracking-[0.08em] text-ambar-claro">{titulo}</figcaption>
        <blockquote lang={lang} className="text-xl font-medium leading-relaxed text-creme sm:text-2xl">
          {frase}
        </blockquote>
      </figure>
      {lista.length > 1 && (
        <>
          <button
            type="button"
            aria-expanded={aberta}
            aria-controls={id}
            onClick={() => setAberta((v) => !v)}
            className="botao min-h-11 w-fit bg-creme/15 px-4 text-base text-creme hover:bg-creme/25"
          >
            <ChevronDown className={`size-5 transition-transform ${aberta ? "rotate-180" : ""}`} aria-hidden />
            {aberta ? rotulos.esconder : rotulos.ver}
          </button>
          <div id={id} hidden={!aberta} className="rounded-2xl bg-mata-escura/60 p-4 sm:p-5">
            <p lang={lang} className="text-lg leading-relaxed text-creme">
              {lista.map((f, i) => (
                <span
                  key={i}
                  className={`box-decoration-clone ${i === atual ? "rounded bg-ambar px-1 text-tinta" : ""}`}
                >
                  {f}{" "}
                </span>
              ))}
            </p>
          </div>
        </>
      )}
    </div>
  );
}

function Legenda({ lista, atual, lang, titulo }: { lista: string[]; atual: number; lang: string; titulo: string }) {
  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="text-base font-extrabold uppercase tracking-[0.08em] text-ambar-claro">{titulo}</figcaption>
      <blockquote lang={lang} className="text-xl font-medium leading-relaxed text-creme sm:text-2xl">
        {lista.map((f, i) => (
          <span
            key={i}
            className={`box-decoration-clone transition-colors duration-300 ${
              atual === -1 ? "" : i === atual ? "rounded bg-ambar px-1 text-tinta" : "text-creme/70"
            }`}
          >
            {f}{" "}
          </span>
        ))}
      </blockquote>
    </figure>
  );
}
