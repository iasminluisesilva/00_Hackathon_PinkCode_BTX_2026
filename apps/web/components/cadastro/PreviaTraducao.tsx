"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Info, Languages, LoaderCircle, RefreshCw } from "lucide-react";

export type Ficha = {
  resumo: string;
  historia: string;
  titulo: string;
  descricao: string;
};
type Versao = Record<keyof Ficha, string | null>;
export type Traducao = { en: Versao; es: Versao; exemplo: boolean };

const CAMPOS: (keyof Ficha)[] = ["resumo", "historia", "titulo", "descricao"];
const mesmaFicha = (a: Ficha, b: Ficha) => CAMPOS.every((c) => a[c] === b[c]);

async function pedirTraducao(
  fonte: Ficha,
  sinal?: AbortSignal,
): Promise<Traducao> {
  const r = await fetch("/api/traduzir", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(fonte),
    signal: sinal,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.erro ?? "Não deu certo agora.");
  return j as Traducao;
}

// Traduz assim que a E3 abre (mesmo com a prévia fechada, para o Publicar reaproveitar);
// depois, só quando ela pede (cada tradução chama a IA)
export function usePrevia(fonte: Ficha) {
  const [estado, setEstado] = useState<"carregando" | "pronta" | "erro">(
    "carregando",
  );
  const [resultado, setResultado] = useState<{
    fonte: Ficha;
    traducao: Traducao;
  } | null>(null);
  const inicial = useRef(fonte);
  const ultimoPedido = useRef(0);

  useEffect(() => {
    const controle = new AbortController();
    const f = inicial.current;
    pedirTraducao(f, controle.signal)
      .then((traducao) => {
        setResultado({ fonte: f, traducao });
        setEstado("pronta");
      })
      .catch(() => {
        if (!controle.signal.aborted) setEstado("erro");
      });
    return () => controle.abort();
  }, []);

  async function atualizar() {
    const f = fonte;
    const n = ++ultimoPedido.current;
    setEstado("carregando");
    try {
      const traducao = await pedirTraducao(f);
      if (n !== ultimoPedido.current) return;
      setResultado({ fonte: f, traducao });
      setEstado("pronta");
    } catch {
      if (n === ultimoPedido.current) setEstado("erro");
    }
  }

  const desatualizada =
    resultado !== null && !mesmaFicha(resultado.fonte, fonte);
  // O que vai junto no Publicar: só a tradução feita destes textos exatos
  const paraPublicar =
    resultado && !desatualizada
      ? {
          fonte: resultado.fonte,
          en: resultado.traducao.en,
          es: resultado.traducao.es,
        }
      : undefined;

  return { estado, resultado, desatualizada, atualizar, paraPublicar };
}

const IDIOMAS = [
  {
    id: "en",
    nome: "English",
    rotulo: { historia: "Her story", experiencia: "The experience" },
  },
  {
    id: "es",
    nome: "Español",
    rotulo: { historia: "Su historia", experiencia: "La experiencia" },
  },
] as const;

// E3 · "Como as turistas vão ler": a página em inglês e espanhol antes de publicar.
// Fica recolhida: ela abre se quiser conferir.
export function PreviaTraducao({
  previa,
  nome,
}: {
  previa: ReturnType<typeof usePrevia>;
  nome: string;
}) {
  const [lang, setLang] = useState<"en" | "es">("en");
  const [aberta, setAberta] = useState(false);
  const { estado, resultado, desatualizada, atualizar } = previa;
  const idioma = IDIOMAS.find((i) => i.id === lang)!;
  const versao = resultado?.traducao[lang];

  return (
    <section aria-labelledby="t-previa" className="flex flex-col gap-4">
      <div className="flex flex-col items-start gap-3">
        <div>
          <h2 id="t-previa" className="font-display text-3xl text-tinta">
            Como as turistas vão ler
          </h2>
          <p className="text-tinta-suave">
            A sua página sai em português, inglês e espanhol. Se quiser,
            confira antes de publicar.
          </p>
        </div>
        <button
          type="button"
          aria-expanded={aberta}
          aria-controls="previa-conteudo"
          onClick={() => setAberta((a) => !a)}
          className="botao botao-claro"
        >
          <Languages className="size-5" aria-hidden />
          {aberta ? "Esconder a tradução" : "Ver em inglês e espanhol"}
          <ChevronDown
            className={`size-5 transition-transform ${aberta ? "rotate-180" : ""}`}
            aria-hidden
          />
        </button>
      </div>

      <div
        id="previa-conteudo"
        hidden={!aberta}
        className={aberta ? "flex flex-col gap-4" : "hidden"}
      >
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Idioma da prévia"
            className="flex rounded-full bg-tinta/[0.07] p-1"
          >
            {IDIOMAS.map((i) => (
              <button
                key={i.id}
                type="button"
                lang={i.id}
                aria-pressed={lang === i.id}
                onClick={() => setLang(i.id)}
                className={`min-h-11 rounded-full px-5 font-bold transition-colors ${
                  lang === i.id
                    ? "bg-tinta text-areia"
                    : "text-tinta hover:bg-tinta/[0.08]"
                }`}
              >
                {i.nome}
              </button>
            ))}
          </div>
        </div>

        <div aria-live="polite" className="flex flex-col gap-3">
          {desatualizada && estado !== "carregando" && (
            <div className="flex flex-col items-start gap-3 rounded-2xl bg-ambar-claro px-4 py-3 text-tinta sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-start gap-2 text-base font-medium">
                <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
                Você mudou o texto e a prévia ainda é da versão anterior. Se
                publicar assim, a gente traduz a versão nova.
              </p>
              <button
                type="button"
                onClick={atualizar}
                className="botao botao-ambar shrink-0 text-base"
              >
                <RefreshCw className="size-4" aria-hidden />
                Ver a tradução nova
              </button>
            </div>
          )}
          {resultado?.traducao.exemplo && estado === "pronta" && (
            <p className="flex items-start gap-2 rounded-2xl bg-mata-clara px-4 py-3 text-base font-medium text-mata">
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
              Modo demonstração: sem a IA ligada, só os textos de exemplo vêm
              traduzidos. O resto aparece em português.
            </p>
          )}
        </div>

        {estado === "carregando" ? (
          <div role="status" className="cartao flex flex-col gap-4 p-5 sm:p-7">
            <p className="flex items-center gap-2 font-bold text-tinta">
              <LoaderCircle className="size-5 animate-spin" aria-hidden />
              Traduzindo para inglês e espanhol...
            </p>
            <div className="h-6 w-4/5 animate-pulsar rounded bg-areia-escura" />
            <div className="h-4 w-full animate-pulsar rounded bg-areia-escura" />
            <div className="h-4 w-2/3 animate-pulsar rounded bg-areia-escura" />
            <div className="h-28 animate-pulsar rounded-2xl bg-areia-escura" />
          </div>
        ) : estado === "erro" ? (
          <div
            className="cartao flex flex-col items-start gap-3 p-5 sm:p-7"
            role="alert"
          >
            <p className="font-bold text-tinta">
              Não conseguimos traduzir agora.
            </p>
            <p className="text-tinta-suave">
              Você pode publicar assim mesmo: a tradução é feita na hora de
              publicar.
            </p>
            <button
              type="button"
              onClick={atualizar}
              className="botao botao-urucum"
            >
              <RefreshCw className="size-4" aria-hidden />
              Tentar de novo
            </button>
          </div>
        ) : versao ? (
          <article
            lang={lang}
            className="cartao flex flex-col gap-5 p-5 sm:p-7"
            aria-label={`Prévia em ${idioma.nome}`}
          >
            <header className="flex flex-col gap-2">
              <span className="flex items-center gap-1.5 text-base font-extrabold uppercase tracking-[0.08em] text-urucum">
                <Languages className="size-4" aria-hidden />
                {idioma.nome}
              </span>
              <p className="font-display text-3xl leading-none text-tinta">
                {nome}
              </p>
              {versao.resumo && (
                <p className="text-pretty text-lg font-medium text-tinta-suave">
                  {versao.resumo}
                </p>
              )}
            </header>
            {versao.historia && (
              <div className="rounded-2xl bg-mata p-4 text-creme sm:p-5">
                <p className="text-base font-extrabold uppercase tracking-[0.08em] text-ambar-claro">
                  {idioma.rotulo.historia}
                </p>
                <p className="mt-2 whitespace-pre-line text-lg leading-relaxed">
                  {versao.historia}
                </p>
              </div>
            )}
            <div className="flex flex-col gap-1">
              <p className="text-base font-extrabold uppercase tracking-[0.08em] text-urucum">
                {idioma.rotulo.experiencia}
              </p>
              {versao.titulo && (
                <p className="text-xl font-extrabold leading-tight text-tinta">
                  {versao.titulo}
                </p>
              )}
              {versao.descricao && (
                <p className="text-tinta-suave">{versao.descricao}</p>
              )}
            </div>
          </article>
        ) : null}
      </div>
    </section>
  );
}
