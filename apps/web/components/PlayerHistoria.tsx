"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AudioLines, Pause, Play } from "lucide-react";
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

type Props = { audioUrl: string | null; texto: string; t: Textos; langTexto: string };

// "A história dela": a voz dela + legenda. Feito para o bloco verde (fundo escuro).
// Sem marcação de tempo da transcrição, a frase atual é estimada pelo tamanho de cada frase.
export function PlayerHistoria({ audioUrl, texto, t, langTexto }: Props) {
  const audio = useRef<HTMLAudioElement>(null);
  const [tocando, setTocando] = useState(false);
  const [tempo, setTempo] = useState(0);
  const [duracao, setDuracao] = useState(0);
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
        <Legenda lista={lista} atual={-1} lang={langTexto} titulo={t.legenda} />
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
        onTimeUpdate={(e) => setTempo(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuracao(e.currentTarget.duration)}
        onDurationChange={(e) => setDuracao(e.currentTarget.duration)}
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
      <Legenda lista={lista} atual={atual} lang={langTexto} titulo={t.legenda} />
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
