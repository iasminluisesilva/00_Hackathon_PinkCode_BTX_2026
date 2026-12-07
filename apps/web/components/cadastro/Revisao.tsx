"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import {
  Check,
  Home,
  Info,
  LoaderCircle,
  MapPin,
  Pencil,
  Wallet,
} from "lucide-react";
import type { Resposta } from "@/lib/cadastro";
import { formatarPreco } from "@/lib/i18n";
import type { Onde, ResultadoCadastro } from "@/lib/tipos";
import { PreviaTraducao, usePrevia } from "./PreviaTraducao";
import type { Gravacao } from "./useGravador";

type Publicado = {
  anfitria: { codigo: string; nome: string };
  mensagem: string;
  aviso?: string;
};

const DURACOES = [60, 90, 120, 150, 180, 240];

function rotuloDuracao(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (!h) return `${m} minutos`;
  return m ? `${h}h${m}` : h === 1 ? "1 hora" : `${h} horas`;
}

const campoClasse = "campo";

const reais = (v: number) => formatarPreco(v, "pt");

// Uma linha que explica o preço: o que sugerimos e quanto um encontro pode render
function linhaPreco(
  sugerido: number,
  preco: number,
  pessoas: number | null,
  duracaoMin: number,
) {
  const duracao = rotuloDuracao(duracaoMin);
  const gente = pessoas
    ? `${pessoas} ${pessoas === 1 ? "pessoa" : "pessoas"}`
    : "";
  const rende =
    pessoas && preco > 0
      ? `cada encontro pode render ${reais(preco * pessoas)}`
      : "";
  if (!sugerido || preco === sugerido) {
    const base = `Sugerimos ${reais(sugerido || preco)} por pessoa, um valor realista para uma experiência de ${duracao} em Salvador`;
    return rende ? `${base}: com até ${gente}, ${rende}.` : `${base}.`;
  }
  const escolha = rende
    ? `Com ${reais(preco)} por pessoa e até ${gente}, ${rende}`
    : `Você escolheu ${reais(preco)} por pessoa`;
  return `${escolha} (a nossa sugestão era ${reais(sugerido)}, um valor realista para ${duracao} em Salvador).`;
}

// A2 · Sugestão e publicação: ela confere o que a IA organizou, ajusta e publica
export function Revisao({
  sugestao,
  setSugestao,
  audioHistoria,
  respostas,
  voltar,
}: {
  sugestao: ResultadoCadastro;
  setSugestao: (s: ResultadoCadastro) => void;
  audioHistoria: Gravacao | null;
  respostas: Resposta[];
  voltar: () => void;
}) {
  const [telefone, setTelefone] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [publicado, setPublicado] = useState<Publicado | null>(null);
  const [editandoResumo, setEditandoResumo] = useState(false);
  const campoResumo = useRef<HTMLTextAreaElement>(null);
  const exp = sugestao.experiencia;
  // O preço que a IA sugeriu, guardado antes de ela mexer, para a linha que explica o valor
  const [precoSugerido] = useState(sugestao.experiencia.preco_sugerido_pessoa);
  const previa = usePrevia({
    resumo: sugestao.resumo,
    historia: sugestao.historia,
    titulo: exp.titulo,
    descricao: exp.descricao,
  });

  const mudar = (p: Partial<ResultadoCadastro>) =>
    setSugestao({ ...sugestao, ...p });
  const mudarExp = (p: Partial<ResultadoCadastro["experiencia"]>) =>
    setSugestao({ ...sugestao, experiencia: { ...exp, ...p } });

  async function publicar(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setErro(null);
    try {
      const form = new FormData();
      form.append(
        "dados",
        JSON.stringify({
          ...sugestao,
          autorizou: true,
          telefone: telefone || undefined,
          respostas,
          traducoes: previa.paraPublicar,
        }),
      );
      if (audioHistoria)
        form.append(
          "audio",
          audioHistoria.blob,
          `historia.${audioHistoria.ext}`,
        );
      const r = await fetch("/api/publicar", { method: "POST", body: form });
      const j = await r.json();
      if (!r.ok) throw new Error(j.erro ?? "Não deu certo agora.");
      setPublicado(j as Publicado);
      window.scrollTo({ top: 0 });
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não deu certo agora.");
    } finally {
      setEnviando(false);
    }
  }

  if (publicado) return <NoAr publicado={publicado} />;

  return (
    <form onSubmit={publicar} className="flex flex-col gap-10">
      {/* Abertura: o saber dela é um negócio */}
      <section aria-labelledby="t-negocio" className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <h1
            id="t-negocio"
            className="text-balance font-display text-4xl leading-[1.05] text-tinta sm:text-5xl"
          >
            Isso que você sabe fazer é um negócio.
          </h1>
          <p className="text-pretty text-lg text-tinta-suave">
            Organizamos o que você contou numa página para turistas. Confira,
            mude o que quiser e publique.
          </p>
        </div>

        <figure className="cartao flex flex-col gap-3 bg-ambar-claro p-5 sm:p-6">
          <figcaption className="text-base font-extrabold uppercase tracking-[0.08em] text-urucum">
            O que a sua história conta
          </figcaption>
          {editandoResumo ? (
            <div className="flex flex-col gap-3">
              <label htmlFor="resumo" className="sr-only">
                Frase de apresentação
              </label>
              <textarea
                ref={campoResumo}
                id="resumo"
                rows={3}
                className={campoClasse}
                value={sugestao.resumo}
                onChange={(e) => mudar({ resumo: e.target.value })}
              />
              <button
                type="button"
                onClick={() => setEditandoResumo(false)}
                className="botao botao-claro w-fit"
              >
                <Check className="size-4" aria-hidden />
                Pronto
              </button>
            </div>
          ) : (
            <>
              <blockquote className="text-balance text-2xl font-extrabold leading-snug text-tinta sm:text-3xl">
                “{sugestao.resumo}”
              </blockquote>
              <button
                type="button"
                onClick={() => {
                  setEditandoResumo(true);
                  setTimeout(() => campoResumo.current?.focus());
                }}
                className="-ml-1 inline-flex min-h-11 w-fit items-center gap-1.5 rounded-full px-1 font-bold text-urucum hover:underline"
              >
                <Pencil className="size-4" aria-hidden />
                Mudar esta frase
              </button>
            </>
          )}
        </figure>

        {sugestao.exemplo && (
          <p className="flex items-start gap-2 rounded-2xl bg-mata-clara px-4 py-3 text-base font-medium text-mata">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
            Modo demonstração: a IA ainda não está ligada, então esta é uma
            sugestão de exemplo.
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Campo id="nome" rotulo="Seu nome">
            <input
              id="nome"
              className={campoClasse}
              value={sugestao.nome}
              onChange={(e) => mudar({ nome: e.target.value })}
              required
            />
          </Campo>
          <Campo id="bairro" rotulo="Seu bairro">
            <input
              id="bairro"
              className={campoClasse}
              value={sugestao.bairro}
              onChange={(e) => mudar({ bairro: e.target.value })}
            />
          </Campo>
        </div>
      </section>

      {/* Experiência sugerida */}
      <section
        aria-labelledby="t-exp"
        className="cartao flex flex-col gap-5 p-5 sm:p-7"
      >
        <div>
          <h2 id="t-exp" className="font-display text-3xl text-tinta">
            A experiência que sugerimos
          </h2>
          <p className="text-tinta-suave">
            Mude o que quiser. Ninguém conhece o seu saber melhor que você.
          </p>
        </div>

        <Campo id="titulo" rotulo="Nome da experiência">
          <input
            id="titulo"
            className={campoClasse}
            value={exp.titulo}
            onChange={(e) => mudarExp({ titulo: e.target.value })}
            required
          />
        </Campo>
        <Campo id="descricao" rotulo="O que acontece">
          <textarea
            id="descricao"
            rows={3}
            className={campoClasse}
            value={exp.descricao}
            onChange={(e) => mudarExp({ descricao: e.target.value })}
          />
        </Campo>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 font-bold text-tinta">Onde</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {(
              [
                [
                  "vai_ate_voce",
                  "Eu vou até a turista",
                  "No hotel ou Airbnb dela",
                  MapPin,
                ],
                [
                  "no_espaco_dela",
                  "No meu espaço",
                  "A turista vem até você",
                  Home,
                ],
              ] as [Onde, string, string, typeof Home][]
            ).map(([valor, titulo, sub, Icone]) => (
              <label
                key={valor}
                className="flex cursor-pointer items-start gap-3 rounded-2xl bg-areia/60 p-4 transition-colors hover:bg-areia has-[:checked]:bg-ambar-claro has-[:checked]:ring-2 has-[:checked]:ring-urucum"
              >
                <input
                  type="radio"
                  name="onde"
                  value={valor}
                  checked={exp.onde === valor}
                  onChange={() => mudarExp({ onde: valor })}
                  className="mt-1 size-5 shrink-0 accent-urucum"
                />
                <span>
                  <span className="flex items-center gap-1.5 font-bold text-tinta">
                    <Icone className="size-4" aria-hidden />
                    {titulo}
                  </span>
                  <span className="text-base text-tinta-suave">{sub}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-3">
          <Campo id="duracao" rotulo="Quanto tempo">
            <select
              id="duracao"
              className={campoClasse}
              value={exp.duracao_min}
              onChange={(e) =>
                mudarExp({ duracao_min: Number(e.target.value) })
              }
            >
              {[...new Set([...DURACOES, exp.duracao_min])]
                .sort((a, b) => a - b)
                .map((d) => (
                  <option key={d} value={d}>
                    {rotuloDuracao(d)}
                  </option>
                ))}
            </select>
          </Campo>
          <Campo id="pessoas" rotulo="Até quantas pessoas">
            <input
              id="pessoas"
              type="number"
              inputMode="numeric"
              min={1}
              max={50}
              className={campoClasse}
              value={exp.max_pessoas ?? ""}
              onChange={(e) =>
                mudarExp({
                  max_pessoas: e.target.value ? Number(e.target.value) : null,
                })
              }
            />
          </Campo>
          <Campo id="preco" rotulo="Preço por pessoa">
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg text-tinta-suave">
                R$
              </span>
              <input
                id="preco"
                type="number"
                inputMode="decimal"
                min={0}
                step={5}
                className={`${campoClasse} pl-12`}
                aria-describedby="preco-explicado"
                value={exp.preco_sugerido_pessoa}
                onChange={(e) =>
                  mudarExp({ preco_sugerido_pessoa: Number(e.target.value) })
                }
                required
              />
            </div>
          </Campo>
        </div>
        <p
          id="preco-explicado"
          className="flex items-start gap-2 rounded-2xl bg-ambar-claro px-4 py-3 font-medium text-tinta"
        >
          <Wallet className="mt-0.5 size-5 shrink-0" aria-hidden />
          {linhaPreco(
            precoSugerido,
            exp.preco_sugerido_pessoa,
            exp.max_pessoas,
            exp.duracao_min,
          )}
        </p>
      </section>

      {/* Prévia da história */}
      <section aria-labelledby="t-hist" className="flex flex-col gap-4">
        <div>
          <h2 id="t-hist" className="font-display text-3xl text-tinta">
            A sua história, na sua voz
          </h2>
          <p className="text-tinta-suave">
            É isso que a turista vai ouvir e ler, com legenda.
          </p>
        </div>
        {audioHistoria ? (
          <audio
            src={audioHistoria.url}
            controls
            className="w-full"
            aria-label="Sua gravação da história"
          />
        ) : (
          <p className="rounded-2xl bg-ambar-claro px-4 py-3 text-base text-tinta">
            Você não gravou a história. Ela vai aparecer só em texto.
          </p>
        )}
        <Campo
          id="historia"
          rotulo="Legenda (confira se está do jeito que você contou)"
        >
          <textarea
            id="historia"
            rows={6}
            className={campoClasse}
            value={sugestao.historia}
            onChange={(e) => mudar({ historia: e.target.value })}
            required
          />
        </Campo>
      </section>

      <PreviaTraducao previa={previa} nome={sugestao.nome} />

      <Campo
        id="telefone"
        rotulo="Seu WhatsApp (opcional)"
        dica="Os pedidos das turistas chegam aqui, já traduzidos. O seu número não aparece no site."
      >
        <input
          id="telefone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="(71) 99999-0000"
          className={campoClasse}
          value={telefone}
          onChange={(e) => setTelefone(e.target.value)}
        />
      </Campo>

      {erro && (
        <p
          role="alert"
          className="rounded-2xl bg-urucum-claro px-4 py-3 font-bold text-urucum"
        >
          Não conseguimos publicar: {erro}
        </p>
      )}

      <div className="flex flex-col gap-3">
        <button
          type="submit"
          disabled={enviando}
          className="botao botao-mata botao-grande w-full"
        >
          {enviando ? (
            <>
              <LoaderCircle className="size-5 animate-spin" aria-hidden />
              Publicando e traduzindo...
            </>
          ) : (
            "Publicar"
          )}
        </button>
        <button
          type="button"
          onClick={voltar}
          className="min-h-12 rounded-full font-bold text-urucum hover:underline"
        >
          Voltar às perguntas
        </button>
      </div>
    </form>
  );
}

function Campo({
  id,
  rotulo,
  dica,
  children,
}: {
  id: string;
  rotulo: string;
  dica?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-bold text-tinta">
        {rotulo}
      </label>
      {children}
      {dica && <p className="text-base text-tinta-suave">{dica}</p>}
    </div>
  );
}

function NoAr({ publicado }: { publicado: Publicado }) {
  return (
    <div
      className="flex flex-1 flex-col items-center justify-center gap-6 py-10 text-center"
      role="status"
    >
      <span className="grid size-20 place-items-center rounded-full bg-mata text-creme">
        <Check className="size-10" strokeWidth={2.5} aria-hidden />
      </span>
      <h1 className="text-balance font-display text-4xl leading-tight text-tinta">
        {publicado.mensagem}
      </h1>
      {publicado.aviso && (
        <p className="rounded-2xl bg-ambar-claro px-4 py-3 text-base text-tinta">
          {publicado.aviso}
        </p>
      )}
      <Link
        href={`/ela/${publicado.anfitria.codigo}`}
        className="botao botao-urucum botao-grande"
      >
        Ver a minha página
      </Link>
      <Link href="/" className="font-bold text-urucum hover:underline">
        Ir para a vitrine
      </Link>
    </div>
  );
}
