"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { ArrowLeft, Check, LoaderCircle, Mic, PenLine, RotateCcw, ShieldCheck, Square } from "lucide-react";
import { PERGUNTAS, PERGUNTA_HISTORIA } from "@/lib/cadastro";
import type { ResultadoCadastro } from "@/lib/tipos";
import { BotaoOuvir } from "../BotaoOuvir";
import { Logo } from "../Cabecalho";
import { Revisao } from "./Revisao";
import { useGravador, type Gravacao } from "./useGravador";

type Resposta = { texto: string; audio?: Gravacao; transcrevendo?: boolean; aviso?: string; escrevendo?: boolean };
type Etapa = "inicio" | "pergunta" | "autorizacao" | "preparando" | "revisao";

const I_HISTORIA = PERGUNTA_HISTORIA - 1;

// A1 · "Conte sua história" → A2 · Sugestão e publicação. Tudo numa tela só para o áudio
// da história ficar na memória até ela publicar.
export function Cadastro() {
  const [etapa, setEtapa] = useState<Etapa>("inicio");
  const [i, setI] = useState(0);
  const [respostas, setRespostas] = useState<Resposta[]>(() => PERGUNTAS.map(() => ({ texto: "" })));
  const [autorizou, setAutorizou] = useState(false);
  const [sugestao, setSugestao] = useState<ResultadoCadastro | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const atualizar = useCallback((k: number, r: Partial<Resposta>) => {
    setRespostas((rs) => rs.map((x, j) => (j === k ? { ...x, ...r } : x)));
  }, []);

  function avancar() {
    if (i === I_HISTORIA - 1 && !autorizou) return setEtapa("autorizacao");
    if (i < PERGUNTAS.length - 1) return setI(i + 1);
    void preparar();
  }

  function voltar() {
    if (i === 0) return setEtapa("inicio");
    setI(i - 1);
  }

  async function preparar() {
    setEtapa("preparando");
    setErro(null);
    try {
      const r = await fetch("/api/cadastro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ respostas: respostas.map((x, k) => ({ pergunta: k + 1, texto: x.texto })) }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.erro ?? "Não deu certo agora.");
      setSugestao(j as ResultadoCadastro);
      setEtapa("revisao");
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não deu certo agora.");
    }
  }

  return (
    <div lang="pt-BR" className="flex min-h-dvh flex-col">
      <header className="border-b border-tinta/10">
        <div className="mx-auto flex h-16 max-w-2xl items-center justify-between px-4 sm:px-6">
          <Link href="/" aria-label="Conectaê, início">
            <Logo />
          </Link>
          <Link href="/" className="inline-flex min-h-11 items-center rounded-full px-3 text-base font-bold text-urucum hover:underline">
            Sair
          </Link>
        </div>
      </header>

      <main id="conteudo" className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-6 sm:px-6 sm:py-10">
        {etapa === "inicio" && <Inicio aoComecar={() => setEtapa("pergunta")} />}

        {etapa === "pergunta" && (
          <Pergunta
            key={i}
            indice={i}
            resposta={respostas[i]}
            atualizar={(r) => atualizar(i, r)}
            avancar={avancar}
            voltar={voltar}
          />
        )}

        {etapa === "autorizacao" && (
          <Autorizacao
            autorizou={autorizou}
            setAutorizou={setAutorizou}
            continuar={() => {
              setI(I_HISTORIA);
              setEtapa("pergunta");
            }}
            voltar={() => setEtapa("pergunta")}
          />
        )}

        {etapa === "preparando" && (
          <Preparando
            erro={erro}
            tentar={preparar}
            voltar={() => {
              setErro(null);
              setEtapa("pergunta");
            }}
          />
        )}

        {etapa === "revisao" && sugestao && (
          <Revisao
            sugestao={sugestao}
            setSugestao={setSugestao}
            audioHistoria={respostas[I_HISTORIA].audio ?? null}
            respostas={respostas.map((x, k) => ({ pergunta: k + 1, texto: x.texto }))}
            voltar={() => {
              setI(PERGUNTAS.length - 1);
              setEtapa("pergunta");
            }}
          />
        )}
      </main>
    </div>
  );
}

function Inicio({ aoComecar }: { aoComecar: () => void }) {
  return (
    <div className="flex flex-1 flex-col justify-center gap-8">
      <div className="flex flex-col gap-4">
        <p className="w-fit rounded-full bg-ambar px-4 py-1.5 text-base font-extrabold text-tinta">Para as guardiãs dos saberes</p>
        <h1 className="text-balance font-display text-5xl leading-[1.05] text-tinta sm:text-6xl">
          Conte sua história.
        </h1>
        <p className="text-pretty text-xl text-tinta-suave">
          São 5 perguntas, uma de cada vez. Você responde falando, como numa conversa, ou escrevendo. A gente
          organiza tudo e sugere uma experiência para turistas pagarem para viver com você.
        </p>
      </div>
      <ul className="flex flex-col gap-3 text-lg">
        {[
          "Leva uns 5 minutos.",
          "A sua história fica na sua voz, com legenda em 3 idiomas.",
          "Nada vai para o ar sem você conferir e autorizar.",
        ].map((x) => (
          <li key={x} className="flex items-start gap-3">
            <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-mata-clara text-mata">
              <Check className="size-4" aria-hidden />
            </span>
            {x}
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={aoComecar}
        className="botao botao-urucum botao-grande sm:w-fit"
      >
        Começar
      </button>
    </div>
  );
}

function Progresso({ indice }: { indice: number }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-base font-bold text-tinta-suave">
        Pergunta {indice + 1} de {PERGUNTAS.length}
      </p>
      <div
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={PERGUNTAS.length}
        aria-valuenow={indice + 1}
        aria-label="Progresso do cadastro"
        className="flex gap-1.5"
      >
        {PERGUNTAS.map((_, k) => (
          <span key={k} className={`h-2 flex-1 rounded-full transition-colors ${k <= indice ? "bg-urucum" : "bg-tinta/15"}`} />
        ))}
      </div>
    </div>
  );
}

function mmss(s: number) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function Pergunta({
  indice,
  resposta,
  atualizar,
  avancar,
  voltar,
}: {
  indice: number;
  resposta: Resposta;
  atualizar: (r: Partial<Resposta>) => void;
  avancar: () => void;
  voltar: () => void;
}) {
  const ehHistoria = indice === I_HISTORIA;

  const transcrever = useCallback(
    async (g: Gravacao) => {
      atualizar({ audio: g, transcrevendo: true, aviso: undefined });
      try {
        const form = new FormData();
        form.append("audio", g.blob, `resposta.${g.ext}`);
        const r = await fetch("/api/transcrever", { method: "POST", body: form });
        const j = await r.json();
        if (!r.ok) throw new Error(j.erro);
        atualizar({ texto: j.texto ?? "", transcrevendo: false });
      } catch {
        atualizar({
          transcrevendo: false,
          escrevendo: true,
          aviso: "Guardamos o seu áudio, mas não conseguimos transformar em texto agora. Escreva um resumo da resposta aqui embaixo.",
        });
      }
    },
    [atualizar],
  );

  const gravador = useGravador(transcrever);
  const gravando = gravador.estado === "gravando";
  const pronta = Boolean(resposta.texto.trim() || resposta.audio) && !resposta.transcrevendo && !gravando;

  return (
    <div className="flex flex-1 flex-col gap-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={voltar}
          aria-label="Voltar"
          className="grid size-11 shrink-0 place-items-center rounded-full bg-tinta/[0.07] text-tinta hover:bg-tinta/[0.12]"
        >
          <ArrowLeft className="size-5" aria-hidden />
        </button>
        <div className="flex-1">
          <Progresso indice={indice} />
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {ehHistoria && (
          <p className="w-fit rounded-full bg-ambar px-3 py-0.5 text-base font-bold text-tinta">
            Esta gravação vai para a sua página
          </p>
        )}
        <h1 className="text-balance text-3xl font-extrabold leading-tight text-tinta sm:text-4xl">
          {PERGUNTAS[indice]}
        </h1>
        <div>
          <BotaoOuvir texto={PERGUNTAS[indice]} locale="pt-BR" rotulo="Ouvir a pergunta" rotuloParar="Parar" />
        </div>
      </div>

      {/* Resposta: gravar ou escrever */}
      <div className="cartao flex flex-col items-center gap-5 p-6">
        {gravando ? (
          <>
            <button
              type="button"
              onClick={gravador.parar}
              className="botao relative size-28 rounded-full bg-tinta p-0 text-creme"
            >
              <span className="absolute inset-0 animate-ping rounded-full bg-ambar/50" aria-hidden />
              <Square className="relative size-9" fill="currentColor" aria-hidden />
              <span className="sr-only">Parar de gravar</span>
            </button>
            <div className="flex items-center gap-3" aria-live="polite">
              <Onda />
              <span className="font-semibold tabular-nums text-tinta">Gravando {mmss(gravador.segundos)}</span>
            </div>
            <p className="text-base text-tinta-suave">Toque no botão quando terminar.</p>
          </>
        ) : resposta.audio ? (
          <div className="flex w-full flex-col gap-4">
            <audio src={resposta.audio.url} controls className="w-full" aria-label="Sua gravação" />
            <button
              type="button"
              onClick={gravador.gravar}
              className="botao botao-claro min-h-11 self-center px-4 text-base"
            >
              <RotateCcw className="size-4" aria-hidden />
              Gravar de novo
            </button>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={gravador.gravar}
              disabled={gravador.estado === "pedindo"}
              className="botao size-28 rounded-full bg-urucum p-0 text-creme hover:bg-urucum-escuro"
            >
              <Mic className="size-11" aria-hidden />
              <span className="sr-only">Gravar resposta</span>
            </button>
            <p className="text-lg font-bold text-tinta">{gravador.estado === "pedindo" ? "Liberando o microfone..." : "Toque para gravar"}</p>
          </>
        )}

        {gravador.erro && (
          <p role="alert" className="w-full rounded-2xl bg-urucum-claro px-4 py-3 text-base font-bold text-urucum">
            {gravador.erro}
          </p>
        )}

        {resposta.transcrevendo && (
          <p className="flex items-center gap-2 text-tinta-suave" aria-live="polite">
            <LoaderCircle className="size-5 animate-spin" aria-hidden />
            Transformando a sua fala em texto...
          </p>
        )}

        {resposta.aviso && (
          <p role="status" className="w-full rounded-2xl bg-ambar-claro px-4 py-3 text-base text-tinta">
            {resposta.aviso}
          </p>
        )}

        {!gravando && !resposta.transcrevendo && (resposta.escrevendo || resposta.texto || resposta.audio) ? (
          <div className="flex w-full flex-col gap-2">
            <label htmlFor={`resp-${indice}`} className="font-bold text-tinta">
              {resposta.audio ? "O que entendemos (você pode corrigir)" : "Sua resposta"}
            </label>
            <textarea
              id={`resp-${indice}`}
              value={resposta.texto}
              onChange={(e) => atualizar({ texto: e.target.value })}
              rows={ehHistoria ? 6 : 3}
              className="campo"
              placeholder="Escreva do seu jeito"
            />
          </div>
        ) : null}

        {!gravando && !resposta.audio && !resposta.escrevendo && !resposta.texto && (
          <button
            type="button"
            onClick={() => atualizar({ escrevendo: true })}
            className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 font-bold text-urucum underline-offset-4 hover:underline"
          >
            <PenLine className="size-5" aria-hidden />
            Prefiro escrever
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={avancar}
        disabled={!pronta}
        className="botao botao-urucum botao-grande mt-auto w-full"
      >
        {indice === PERGUNTAS.length - 1 ? "Terminar" : "Próxima"}
      </button>
    </div>
  );
}

function Onda() {
  return (
    <span className="flex h-6 items-center gap-1" aria-hidden>
      {[0, 0.15, 0.3, 0.45, 0.6].map((d) => (
        <span key={d} className="h-full w-1.5 origin-center animate-onda rounded-full bg-urucum" style={{ animationDelay: `${d}s` }} />
      ))}
    </span>
  );
}

function Autorizacao({
  autorizou,
  setAutorizou,
  continuar,
  voltar,
}: {
  autorizou: boolean;
  setAutorizou: (v: boolean) => void;
  continuar: () => void;
  voltar: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col gap-8">
      <div className="flex flex-col gap-4">
        <span className="grid size-14 place-items-center rounded-full bg-mata-clara text-mata">
          <ShieldCheck className="size-7" aria-hidden />
        </span>
        <h1 className="font-display text-4xl leading-tight text-tinta">Antes da próxima pergunta</h1>
        <p className="text-pretty text-xl text-tinta-suave">
          Na próxima pergunta você conta a história do seu saber. Essa gravação, com a sua voz, vai aparecer na sua
          página para as turistas, com legenda em português, inglês e espanhol.
        </p>
        <p className="text-lg text-tinta-suave">Antes de publicar, você ainda vai ver e poder corrigir tudo.</p>
      </div>
      <label className="cartao flex cursor-pointer items-start gap-4 p-5 has-[:checked]:bg-mata-clara">
        <input
          type="checkbox"
          checked={autorizou}
          onChange={(e) => setAutorizou(e.target.checked)}
          className="mt-1 size-6 shrink-0 accent-mata"
        />
        <span className="text-lg font-bold text-tinta">Autorizo publicar a minha voz e a minha história no Conectaê.</span>
      </label>
      <div className="mt-auto flex flex-col gap-3">
        <button
          type="button"
          onClick={continuar}
          disabled={!autorizou}
          className="botao botao-urucum botao-grande w-full"
        >
          Continuar
        </button>
        <button type="button" onClick={voltar} className="min-h-12 rounded-full font-bold text-urucum hover:underline">
          Voltar
        </button>
      </div>
    </div>
  );
}

function Preparando({ erro, tentar, voltar }: { erro: string | null; tentar: () => void; voltar: () => void }) {
  if (erro) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center" role="alert">
        <h1 className="font-display text-3xl text-tinta">Não conseguimos preparar a sua página agora.</h1>
        <p className="text-lg text-tinta-suave">{erro}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <button type="button" onClick={tentar} className="botao botao-urucum">
            Tentar de novo
          </button>
          <button type="button" onClick={voltar} className="botao botao-claro">
            Voltar às perguntas
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center" role="status" aria-live="polite">
      <span className="flex h-16 items-center gap-1.5" aria-hidden>
        {[0, 0.12, 0.24, 0.36, 0.48, 0.6, 0.72].map((d) => (
          <span key={d} className="h-full w-2 origin-center animate-onda rounded-full bg-urucum" style={{ animationDelay: `${d}s` }} />
        ))}
      </span>
      <h1 className="font-display text-4xl text-tinta">Estamos preparando a sua página...</h1>
      <p className="max-w-md text-lg text-tinta-suave">
        Organizando a sua história e sugerindo uma experiência. Leva só alguns segundos.
      </p>
    </div>
  );
}
