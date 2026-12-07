"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Earth,
  Keyboard,
  LoaderCircle,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Square,
  Store,
} from "lucide-react";
import {
  OPCOES_EMPREENDEDORA,
  PERGUNTAS,
  PERGUNTA_EMPREENDEDORA,
  PERGUNTA_HISTORIA,
  TOTAL_PERGUNTAS,
} from "@/lib/cadastro";
import { EMPREENDEDORA, type Empreendedora, type ResultadoCadastro } from "@/lib/tipos";
import { BotaoOuvir } from "../BotaoOuvir";
import { Logo } from "../Cabecalho";
import { Padrao, Rabisco } from "../Padroes";
import { Revisao } from "./Revisao";
import { useGravador, type Gravacao } from "./useGravador";

type Resposta = { texto: string; audio?: Gravacao; transcrevendo?: boolean; aviso?: string; escrevendo?: boolean };
type Etapa = "inicio" | "pergunta" | "preparando" | "revisao";

const I_HISTORIA = PERGUNTA_HISTORIA - 1;
// As perguntas 1 a 5 (índices 0 a 4) vão para a IA; a 6ª (índice 5) é a de empreendedora
const I_EMPREENDEDORA = PERGUNTAS.length;

// E1 Boas-vindas → E2 Conte sua história → E3 Sua experiência → E4 Publicada!
// Tudo numa tela só para o áudio da história ficar na memória até ela publicar.
export function Cadastro() {
  const [etapa, setEtapa] = useState<Etapa>("inicio");
  const [i, setI] = useState(0);
  const [respostas, setRespostas] = useState<Resposta[]>(() => PERGUNTAS.map(() => ({ texto: "" })));
  const [autorizou, setAutorizou] = useState(false);
  const [empreendedora, setEmpreendedora] = useState<Empreendedora | null>(null);
  const [sugestao, setSugestao] = useState<ResultadoCadastro | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const atualizar = useCallback((k: number, r: Partial<Resposta>) => {
    setRespostas((rs) => rs.map((x, j) => (j === k ? { ...x, ...r } : x)));
  }, []);

  // Cada troca de tela começa do topo
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [etapa, i]);

  function avancar() {
    if (i < TOTAL_PERGUNTAS - 1) return setI(i + 1);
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
        {etapa === "inicio" && (
          <BoasVindas autorizou={autorizou} setAutorizou={setAutorizou} aoComecar={() => setEtapa("pergunta")} />
        )}

        {etapa === "pergunta" && i < I_EMPREENDEDORA && (
          <Pergunta
            key={i}
            indice={i}
            resposta={respostas[i]}
            atualizar={(r) => atualizar(i, r)}
            avancar={avancar}
            voltar={voltar}
          />
        )}

        {etapa === "pergunta" && i === I_EMPREENDEDORA && (
          <PerguntaEmpreendedora valor={empreendedora} escolher={setEmpreendedora} avancar={avancar} voltar={voltar} />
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
            empreendedora={empreendedora}
            voltar={() => {
              setI(I_EMPREENDEDORA);
              setEtapa("pergunta");
            }}
          />
        )}
      </main>
    </div>
  );
}

// Título da tela que acabou de abrir recebe o foco: o leitor de tela anuncia a pergunta nova
function useFocoNoTitulo<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  return ref;
}

const TEXTO_AUTORIZACAO = "Autorizo publicar a minha voz e a minha história na minha página. Posso apagar quando quiser.";

const PASSOS_COMO = [
  { icone: Mic, titulo: "Você conta sua história", texto: "Responde 6 perguntas falando ou escrevendo, do seu jeito." },
  { icone: Store, titulo: "A gente monta sua experiência", texto: "Organizamos tudo numa página com preço. Você confere e muda o que quiser." },
  { icone: Earth, titulo: "Turistas do mundo todo te encontram", texto: "Sua página sai em português, inglês e espanhol, com a sua voz." },
];

// E1 · Boas-vindas + autorização
function BoasVindas({
  autorizou,
  setAutorizou,
  aoComecar,
}: {
  autorizou: boolean;
  setAutorizou: (v: boolean) => void;
  aoComecar: () => void;
}) {
  const leitura = [
    "O que você sabe fazer tem valor. É um negócio.",
    "Como funciona.",
    ...PASSOS_COMO.map((p, k) => `${k + 1}. ${p.titulo}. ${p.texto}`),
    `Para começar, marque: ${TEXTO_AUTORIZACAO}`,
  ].join(" ");

  return (
    <div className="flex flex-1 flex-col gap-8">
      <div className="flex flex-col gap-4">
        <p className="w-fit rounded-full bg-ambar px-4 py-1.5 text-base font-extrabold text-tinta">Para as empreendedoras</p>
        <h1 className="text-balance font-display text-5xl leading-[1.05] text-tinta sm:text-6xl">
          O que você sabe fazer tem valor. É um negócio.
        </h1>
        <div>
          <BotaoOuvir texto={leitura} locale="pt-BR" rotulo="Ouvir esta tela" rotuloParar="Parar" />
        </div>
      </div>

      <section aria-labelledby="como" className="escuro relative overflow-hidden rounded-[1.75rem] bg-mata px-5 py-8 text-creme sm:px-8">
        <Padrao variante="losangos" cor="#0c5a28" />
        <div className="relative flex flex-col gap-6">
          <h2 id="como" className="w-fit font-display text-3xl">
            Como funciona
            <Rabisco className="mt-1 h-3 w-full" />
          </h2>
          <ol className="flex flex-col gap-5">
            {PASSOS_COMO.map(({ icone: Icone, titulo, texto }, k) => (
              <li key={titulo} className="flex gap-4">
                <span className="relative grid size-14 shrink-0 place-items-center rounded-full bg-ambar text-tinta">
                  <Icone className="size-6" aria-hidden />
                  <span className="absolute -right-2 -top-2 grid size-7 place-items-center rounded-full bg-creme text-base font-extrabold">
                    {k + 1}
                  </span>
                </span>
                <div>
                  <h3 className="font-display text-2xl leading-tight">{titulo}</h3>
                  <p className="text-lg text-areia">{texto}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <label className="cartao flex cursor-pointer items-start gap-4 p-5 has-[:checked]:bg-mata-clara">
        <input
          type="checkbox"
          checked={autorizou}
          onChange={(e) => setAutorizou(e.target.checked)}
          aria-describedby="autorizacao-dica"
          className="mt-0.5 size-7 shrink-0 accent-mata"
        />
        <span className="flex flex-col gap-1">
          <span className="text-xl font-bold text-tinta">{TEXTO_AUTORIZACAO}</span>
          <span id="autorizacao-dica" className="text-base text-tinta-suave">
            Antes de publicar, você ainda vai ver e poder corrigir tudo.
          </span>
        </span>
      </label>

      <div className="mt-auto flex flex-col gap-2">
        <button
          type="button"
          onClick={aoComecar}
          disabled={!autorizou}
          aria-describedby={autorizou ? undefined : "comecar-dica"}
          className="botao botao-mata botao-grande w-full"
        >
          Começar
          <ArrowRight className="size-5" aria-hidden />
        </button>
        {!autorizou && (
          <p id="comecar-dica" className="text-center text-base text-tinta-suave">
            Marque a autorização acima para começar.
          </p>
        )}
      </div>
    </div>
  );
}

function Progresso({ indice }: { indice: number }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-base font-bold text-tinta-suave">
        Pergunta {indice + 1} de {TOTAL_PERGUNTAS}
      </p>
      <div
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={TOTAL_PERGUNTAS}
        aria-valuenow={indice + 1}
        aria-valuetext={`Pergunta ${indice + 1} de ${TOTAL_PERGUNTAS}`}
        aria-label="Progresso do cadastro"
        className="flex gap-1.5"
      >
        {Array.from({ length: TOTAL_PERGUNTAS }, (_, k) => (
          <span key={k} className={`h-2 flex-1 rounded-full transition-colors ${k <= indice ? "bg-urucum" : "bg-tinta/15"}`} />
        ))}
      </div>
    </div>
  );
}

function mmss(s: number) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

// Voltar e Próxima, embaixo de cada pergunta
function Navegacao({
  voltar,
  avancar,
  podeAvancar,
  bloqueado,
  ultima,
}: {
  voltar: () => void;
  avancar: () => void;
  podeAvancar: boolean;
  bloqueado?: boolean;
  ultima?: boolean;
}) {
  return (
    <div className="mt-auto flex gap-3">
      <button type="button" onClick={voltar} disabled={bloqueado} className="botao botao-claro botao-grande px-5">
        <ArrowLeft className="size-5" aria-hidden />
        Voltar
      </button>
      <button type="button" onClick={avancar} disabled={!podeAvancar || bloqueado} className="botao botao-mata botao-grande flex-1">
        {ultima ? "Terminar" : "Próxima"}
        <ArrowRight className="size-5" aria-hidden />
      </button>
    </div>
  );
}

// E2 · perguntas 1 a 5: gravar, ouvir de novo, regravar ou digitar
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
  const titulo = useFocoNoTitulo<HTMLHeadingElement>();
  const campoTexto = useRef<HTMLTextAreaElement>(null);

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
  const pedindo = gravador.estado === "pedindo";
  const pronta = Boolean(resposta.texto.trim() || resposta.audio) && !resposta.transcrevendo && !gravando;
  const mostrarTexto = !gravando && !resposta.transcrevendo && Boolean(resposta.escrevendo || resposta.texto || resposta.audio);

  function digitar() {
    atualizar({ escrevendo: true });
    setTimeout(() => campoTexto.current?.focus());
  }

  return (
    <div className="flex flex-1 flex-col gap-8">
      <Progresso indice={indice} />

      <div className="flex flex-col gap-4">
        {ehHistoria && (
          <p className="w-fit rounded-full bg-ambar px-3 py-0.5 text-base font-bold text-tinta">
            Esta gravação vai para a sua página
          </p>
        )}
        <h1
          ref={titulo}
          tabIndex={-1}
          className="text-balance text-3xl font-extrabold leading-tight text-tinta focus:outline-none sm:text-4xl"
        >
          {PERGUNTAS[indice]}
        </h1>
        <div>
          <BotaoOuvir texto={PERGUNTAS[indice]} locale="pt-BR" rotulo="Ouvir a pergunta" rotuloParar="Parar" />
        </div>
      </div>

      {/* Resposta: gravar ou digitar */}
      <div className="cartao flex flex-col items-center gap-5 p-6">
        {gravando ? (
          <>
            <button
              type="button"
              onClick={gravador.parar}
              className="group flex flex-col items-center gap-3 rounded-3xl p-2"
            >
              <span className="relative grid size-28 place-items-center rounded-full bg-tinta text-creme">
                <span className="absolute inset-0 animate-ping rounded-full bg-ambar/50" aria-hidden />
                <Square className="relative size-9" fill="currentColor" aria-hidden />
              </span>
              <span className="text-xl font-extrabold text-tinta">Parar</span>
            </button>
            <p className="flex items-center gap-3">
              <Onda />
              <span role="status" className="font-semibold text-tinta">
                Gravando
              </span>
              <span className="font-semibold tabular-nums text-tinta" aria-hidden>
                {mmss(gravador.segundos)}
              </span>
            </p>
            <p className="text-base text-tinta-suave">Toque em Parar quando terminar.</p>
          </>
        ) : resposta.audio ? (
          <div className="flex w-full flex-wrap justify-center gap-3">
            <OuvirDeNovo url={resposta.audio.url} />
            <button type="button" onClick={gravador.gravar} disabled={pedindo} className="botao botao-claro min-h-12 px-5 text-lg">
              <RotateCcw className="size-5" aria-hidden />
              {pedindo ? "Liberando o microfone..." : "Gravar de novo"}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={gravador.gravar}
            disabled={pedindo}
            className="group flex flex-col items-center gap-3 rounded-3xl p-2 disabled:cursor-wait disabled:opacity-60"
          >
            <span className="grid size-28 place-items-center rounded-full bg-urucum text-creme transition-colors group-hover:bg-urucum-escuro">
              <Mic className="size-11" aria-hidden />
            </span>
            <span className="text-xl font-extrabold text-tinta">{pedindo ? "Liberando o microfone..." : "Gravar"}</span>
          </button>
        )}

        {gravador.erro && (
          <p role="alert" className="w-full rounded-2xl bg-urucum-claro px-4 py-3 text-base font-bold text-urucum">
            {gravador.erro}
          </p>
        )}

        {resposta.transcrevendo && (
          <p className="flex items-center gap-2 text-tinta-suave" role="status">
            <LoaderCircle className="size-5 animate-spin" aria-hidden />
            Transformando a sua fala em texto...
          </p>
        )}

        {resposta.aviso && (
          <p role="status" className="w-full rounded-2xl bg-ambar-claro px-4 py-3 text-base text-tinta">
            {resposta.aviso}
          </p>
        )}

        {mostrarTexto ? (
          <div className="flex w-full flex-col gap-2">
            <label htmlFor={`resp-${indice}`} className="font-bold text-tinta">
              {resposta.audio ? "O que entendemos (você pode corrigir)" : "Sua resposta"}
            </label>
            <textarea
              ref={campoTexto}
              id={`resp-${indice}`}
              value={resposta.texto}
              onChange={(e) => atualizar({ texto: e.target.value })}
              rows={ehHistoria ? 6 : 3}
              className="campo"
              placeholder="Escreva do seu jeito"
            />
          </div>
        ) : null}

        {!gravando && !resposta.transcrevendo && !mostrarTexto && (
          <button type="button" onClick={digitar} className="botao botao-claro min-h-12 px-5 text-lg">
            <Keyboard className="size-5" aria-hidden />
            Digitar
          </button>
        )}
      </div>

      <Navegacao voltar={voltar} avancar={avancar} podeAvancar={pronta} bloqueado={gravando} />
    </div>
  );
}

// ▶ Ouvir de novo: a gravação dela, com um botão grande em vez do player pequeno do navegador.
// A legenda é o texto logo abaixo ("O que entendemos").
function OuvirDeNovo({ url }: { url: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [tocando, setTocando] = useState(false);

  function alternar() {
    const a = audio.current;
    if (!a) return;
    if (a.paused) void a.play();
    else a.pause();
  }

  return (
    <>
      <audio
        ref={audio}
        src={url}
        preload="metadata"
        onPlay={() => setTocando(true)}
        onPause={() => setTocando(false)}
        onEnded={() => setTocando(false)}
      />
      <button type="button" onClick={alternar} className="botao botao-ambar min-h-12 px-5 text-lg">
        {tocando ? <Pause className="size-5" fill="currentColor" aria-hidden /> : <Play className="size-5" fill="currentColor" aria-hidden />}
        {tocando ? "Pausar" : "Ouvir de novo"}
      </button>
    </>
  );
}

// E2 · pergunta 6: só mede o impacto, não vai para a IA nem para a página
function PerguntaEmpreendedora({
  valor,
  escolher,
  avancar,
  voltar,
}: {
  valor: Empreendedora | null;
  escolher: (v: Empreendedora) => void;
  avancar: () => void;
  voltar: () => void;
}) {
  const titulo = useFocoNoTitulo<HTMLHeadingElement>();
  const explicacao =
    "Não existe resposta certa. Serve só para a gente medir o impacto do Conectaê na vida das empreendedoras. Não aparece na sua página.";
  const leitura = `${PERGUNTA_EMPREENDEDORA} ${EMPREENDEDORA.map((v) => OPCOES_EMPREENDEDORA[v]).join(", ")}. ${explicacao}`;

  return (
    <div className="flex flex-1 flex-col gap-8">
      <Progresso indice={I_EMPREENDEDORA} />

      <fieldset aria-describedby="empreendedora-dica">
        <legend className="mb-4 w-full">
          <h1
            ref={titulo}
            tabIndex={-1}
            className="text-balance text-3xl font-extrabold leading-tight text-tinta focus:outline-none sm:text-4xl"
          >
            {PERGUNTA_EMPREENDEDORA}
          </h1>
        </legend>
        <div className="flex flex-col gap-6">
          <p id="empreendedora-dica" className="text-pretty text-lg text-tinta-suave">
            {explicacao}
          </p>
          <div>
            <BotaoOuvir texto={leitura} locale="pt-BR" rotulo="Ouvir a pergunta" rotuloParar="Parar" />
          </div>

          <div className="cartao flex flex-col gap-3 p-4 sm:p-6">
            {EMPREENDEDORA.map((v) => (
              <label
                key={v}
                className="flex min-h-16 cursor-pointer items-center gap-4 rounded-2xl bg-areia/60 px-5 py-4 transition-colors hover:bg-areia has-[:checked]:bg-mata-clara"
              >
                <input
                  type="radio"
                  name="empreendedora"
                  value={v}
                  checked={valor === v}
                  onChange={() => escolher(v)}
                  className="size-6 shrink-0 accent-urucum"
                />
                <span className="text-2xl font-extrabold text-tinta">{OPCOES_EMPREENDEDORA[v]}</span>
              </label>
            ))}
          </div>
        </div>
      </fieldset>

      <Navegacao voltar={voltar} avancar={avancar} podeAvancar={valor !== null} ultima />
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

function Preparando({ erro, tentar, voltar }: { erro: string | null; tentar: () => void; voltar: () => void }) {
  if (erro) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center" role="alert">
        <h1 className="font-display text-3xl text-tinta">Não conseguimos montar a sua experiência agora.</h1>
        <p className="text-lg text-tinta-suave">{erro}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <button type="button" onClick={tentar} className="botao botao-mata">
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
    <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center" role="status">
      <span className="flex h-16 items-center gap-1.5" aria-hidden>
        {[0, 0.12, 0.24, 0.36, 0.48, 0.6, 0.72].map((d) => (
          <span key={d} className="h-full w-2 origin-center animate-onda rounded-full bg-urucum" style={{ animationDelay: `${d}s` }} />
        ))}
      </span>
      <h1 className="font-display text-4xl text-tinta">Estamos montando a sua experiência...</h1>
      <p className="max-w-md text-lg text-tinta-suave">
        Organizando a sua história, o preço e o passo a passo. Leva só alguns segundos.
      </p>
    </div>
  );
}
