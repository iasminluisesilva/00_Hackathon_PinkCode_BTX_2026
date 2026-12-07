"use client";

import { useEffect, useRef, useState } from "react";
import { Check, House, LoaderCircle, MapPin, Pencil, Wallet } from "lucide-react";
import { horasCurtas, partesDoPreco, sugestaoPara, type Resposta } from "@/lib/cadastro";
import { formatarPreco, nomeAcessibilidade, UI, type Textos } from "@/lib/i18n";
import { TAXA_SERVICO } from "@/lib/precos";
import {
  ACESSIBILIDADE,
  type Acessibilidade,
  type Empreendedora,
  type Onde,
  type ResultadoCadastro,
  type Saber,
} from "@/lib/tipos";
import { ICONE_ACESSIBILIDADE } from "../Acessibilidade";
import { AvisoDemo } from "../AvisoDemo";
import { BotaoOuvir } from "../BotaoOuvir";
import { Padrao } from "../Padroes";
import { PlayerHistoria } from "../PlayerHistoria";
import { CampoFoto, type Foto } from "./CampoFoto";
import { Passos } from "./Passos";
import { PreviaCard } from "./PreviaCard";
import { PreviaTraducao, usePrevia } from "./PreviaTraducao";
import { Publicada } from "./Publicada";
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

// "Sugestão: R$ 120. Ingredientes (R$ 30) + seu tempo de 3h (R$ 75) + reserva (R$ 15)."
function linhaSugestao(sugerido: number, duracaoMin: number, saber: Saber) {
  const { tempo, reserva, materiais } = partesDoPreco(sugerido, duracaoMin);
  const conta = [
    materiais > 0 ? `${saber === "culinaria" ? "Ingredientes" : "Materiais"} (${reais(materiais)})` : "",
    `seu tempo de ${horasCurtas(duracaoMin)} (${reais(tempo)})`,
    reserva > 0 ? `reserva (${reais(reserva)})` : "",
  ]
    .filter(Boolean)
    .join(" + ");
  return `Sugestão: ${reais(sugerido)}. ${conta.charAt(0).toUpperCase()}${conta.slice(1)}.`;
}

// Quanto um encontro cheio pode render com o preço que ela escolheu
function linhaRende(preco: number, pessoas: number | null, sugerido: number) {
  if (!pessoas || !(preco > 0)) return "";
  const gente = `${pessoas} ${pessoas === 1 ? "pessoa" : "pessoas"}`;
  const total = reais(preco * pessoas);
  return preco === sugerido
    ? `Com até ${gente}, cada encontro pode render ${total}.`
    : `Com ${reais(preco)} por pessoa e até ${gente}, cada encontro pode render ${total}.`;
}

// O player da página dela (T4), com os textos virados para ela
const TEXTOS_PLAYER: Textos = {
  ...UI.pt,
  semAudio: "Você não gravou a história. Ela vai aparecer só em texto, como abaixo.",
  tocar: "Ouvir a sua história",
  pausar: "Pausar",
  legenda: "Legenda",
};

const extensao = (tipo: string) => (tipo === "image/png" ? "png" : tipo === "image/webp" ? "webp" : "jpg");

// E3 · Sua experiência: ela confere o que a IA organizou, ajusta e publica. Depois, E4.
export function Revisao({
  sugestao,
  setSugestao,
  audioHistoria,
  respostas,
  empreendedora,
  voltar,
}: {
  sugestao: ResultadoCadastro;
  setSugestao: (s: ResultadoCadastro) => void;
  audioHistoria: Gravacao | null;
  respostas: Resposta[];
  empreendedora: Empreendedora | null;
  voltar: () => void;
}) {
  const [telefone, setTelefone] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [publicado, setPublicado] = useState<Publicado | null>(null);
  const [editandoResumo, setEditandoResumo] = useState(false);
  const [acessibilidade, setAcessibilidade] = useState<Acessibilidade[]>([]);
  // null = ainda não mexeu: acompanha o bairro
  const [localDesc, setLocalDesc] = useState<string | null>(null);
  const [foto, setFotoAtual] = useState<Foto | null>(null);
  const campoResumo = useRef<HTMLTextAreaElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const exp = sugestao.experiencia;
  // O preço e a duração que a IA sugeriu, guardados antes de ela mexer: base da sugestão de preço
  const [base] = useState(() => ({ preco: exp.preco_sugerido_pessoa, duracao: exp.duracao_min }));
  const sugerido = sugestaoPara(base.preco, base.duracao, exp.duracao_min);
  const noEspaco = exp.onde === "no_espaco_dela";
  const local = localDesc ?? sugestao.bairro;
  const previa = usePrevia({
    resumo: sugestao.resumo,
    historia: sugestao.historia,
    titulo: exp.titulo,
    descricao: exp.descricao,
  });

  useEffect(() => {
    titulo.current?.focus({ preventScroll: true });
  }, []);

  const mudar = (p: Partial<ResultadoCadastro>) => setSugestao({ ...sugestao, ...p });
  const mudarExp = (p: Partial<ResultadoCadastro["experiencia"]>) =>
    setSugestao({ ...sugestao, experiencia: { ...exp, ...p } });

  // Mudou a duração: se o preço ainda era a sugestão, acompanha a sugestão nova
  function mudarDuracao(min: number) {
    const seguir = exp.preco_sugerido_pessoa === sugerido;
    mudarExp({
      duracao_min: min,
      ...(seguir ? { preco_sugerido_pessoa: sugestaoPara(base.preco, base.duracao, min) } : {}),
    });
  }

  function marcar(item: Acessibilidade, marcado: boolean) {
    setAcessibilidade((atual) => ACESSIBILIDADE.filter((a) => (a === item ? marcado : atual.includes(a))));
  }

  function setFoto(nova: Foto | null) {
    if (foto && foto.url !== nova?.url) URL.revokeObjectURL(foto.url);
    setFotoAtual(nova);
  }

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
          experiencia: { ...exp, passos: (exp.passos ?? []).map((p) => p.trim()).filter(Boolean) },
          autorizou: true, // marcado na E1, sem ele não dá para começar
          telefone: telefone || undefined,
          respostas,
          traducoes: previa.paraPublicar,
          acessibilidade,
          local_desc: noEspaco ? local.trim() || undefined : undefined,
          se_ve_empreendedora: empreendedora ?? undefined,
        }),
      );
      if (audioHistoria) form.append("audio", audioHistoria.blob, `historia.${audioHistoria.ext}`);
      if (foto) form.append("foto", foto.blob, `foto.${extensao(foto.blob.type)}`);
      const r = await fetch("/api/publicar", { method: "POST", body: form });
      const j = await r.json();
      if (!r.ok) throw new Error(j.erro ?? "Não deu certo agora.");
      const p = j as Publicado;
      try {
        localStorage.setItem("guardia", p.anfitria.codigo); // o painel (E5) lembra dela
      } catch {
        // navegador sem armazenamento: o link do painel leva o código
      }
      setPublicado(p);
      window.scrollTo({ top: 0 });
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não deu certo agora.");
    } finally {
      setEnviando(false);
    }
  }

  if (publicado) {
    return (
      <Publicada
        codigo={publicado.anfitria.codigo}
        nome={publicado.anfitria.nome || sugestao.nome}
        aviso={publicado.aviso}
      />
    );
  }

  const rende = linhaRende(exp.preco_sugerido_pessoa, exp.max_pessoas, sugerido);
  const leitura = [
    "Isso que você sabe fazer é um negócio.",
    `A sua experiência: ${exp.titulo}.`,
    exp.descricao,
    `Quanto tempo: ${rotuloDuracao(exp.duracao_min)}.`,
    exp.max_pessoas ? `Até ${exp.max_pessoas} pessoas.` : "",
    exp.preco_sugerido_pessoa ? `Preço: ${reais(exp.preco_sugerido_pessoa)} por pessoa.` : "",
    linhaSugestao(sugerido, exp.duracao_min, sugestao.saber),
    "Você recebe 100% desse preço. A taxa do Conectaê é paga por quem reserva.",
    "Confira, mude o que quiser e, no fim da página, toque em Publicar.",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <form
      onSubmit={publicar}
      // Enter num campo de uma linha não publica sem querer
      onKeyDown={(e) => {
        if (e.key === "Enter" && e.target instanceof HTMLInputElement) e.preventDefault();
      }}
      className="flex flex-col gap-10"
    >
      {/* Abertura: o saber dela é um negócio */}
      <section aria-labelledby="t-negocio" className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <h1
            ref={titulo}
            tabIndex={-1}
            id="t-negocio"
            className="text-balance font-display text-4xl leading-[1.05] text-tinta focus:outline-none sm:text-5xl"
          >
            Isso que você sabe fazer é um negócio.
          </h1>
          <p className="text-pretty text-lg text-tinta-suave">
            Organizamos o que você contou numa página para turistas. Confira, mude o que quiser e publique.
          </p>
          <div>
            <BotaoOuvir texto={leitura} locale="pt-BR" rotulo="Ouvir o resumo" rotuloParar="Parar" />
          </div>
        </div>

        {sugestao.exemplo && (
          <AvisoDemo />
        )}
      </section>

      {/* Prévia do card: muda junto com o que ela edita */}
      <section aria-labelledby="t-card" className="flex flex-col gap-4">
        <div>
          <h2 id="t-card" className="font-display text-3xl text-tinta">
            Assim a turista vai ver
          </h2>
          <p className="text-tinta-suave">O seu card na lista de experiências. Ele muda junto com o que você mudar aqui embaixo.</p>
        </div>
        <div className="w-full max-w-sm">
          <PreviaCard sugestao={sugestao} acessibilidade={acessibilidade} fotoUrl={foto?.url ?? null} temVoz={Boolean(audioHistoria)} />
        </div>
      </section>

      <section aria-labelledby="t-voce" className="flex flex-col gap-6">
        <h2 id="t-voce" className="sr-only">
          Sobre você
        </h2>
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
              <button type="button" onClick={() => setEditandoResumo(false)} className="botao botao-claro w-fit">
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

        <div className="grid gap-4 sm:grid-cols-2">
          <Campo id="nome" rotulo="Seu nome">
            <input id="nome" className={campoClasse} value={sugestao.nome} onChange={(e) => mudar({ nome: e.target.value })} required />
          </Campo>
          <Campo id="bairro" rotulo="Seu bairro">
            <input id="bairro" className={campoClasse} value={sugestao.bairro} onChange={(e) => mudar({ bairro: e.target.value })} />
          </Campo>
        </div>
      </section>

      {/* Experiência sugerida */}
      <section aria-labelledby="t-exp" className="cartao flex flex-col gap-5 p-5 sm:p-7">
        <div>
          <h2 id="t-exp" className="font-display text-3xl text-tinta">
            A experiência que sugerimos
          </h2>
          <p className="text-tinta-suave">Mude o que quiser. Ninguém conhece o seu saber melhor que você.</p>
        </div>

        <Campo id="titulo" rotulo="Nome da experiência">
          <input id="titulo" className={campoClasse} value={exp.titulo} onChange={(e) => mudarExp({ titulo: e.target.value })} required />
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
                ["vai_ate_voce", "Eu vou até a turista", "No hotel, hostel ou Airbnb dela", MapPin],
                ["no_espaco_dela", "No meu espaço", "A turista vem até você", House],
              ] as [Onde, string, string, typeof House][]
            ).map(([valor, rotulo, sub, Icone]) => (
              <label
                key={valor}
                className="flex cursor-pointer items-start gap-3 rounded-2xl bg-areia/60 p-4 transition-colors hover:bg-areia has-[:checked]:bg-mata-clara"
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
                    {rotulo}
                  </span>
                  <span className="text-base text-tinta-suave">{sub}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {noEspaco && (
          <Campo
            id="local"
            rotulo="Bairro ou ponto de encontro"
            dica="Vira o ponto no mapa da sua página. O endereço certinho você combina com a turista na conversa."
          >
            <input
              id="local"
              className={campoClasse}
              value={local}
              maxLength={160}
              aria-describedby="local-dica"
              placeholder="Ex.: Curuzu, em frente à praça"
              onChange={(e) => setLocalDesc(e.target.value)}
            />
          </Campo>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Campo id="duracao" rotulo="Quanto tempo">
            <select
              id="duracao"
              className={campoClasse}
              value={exp.duracao_min}
              onChange={(e) => mudarDuracao(Number(e.target.value))}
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
              onChange={(e) => mudarExp({ max_pessoas: e.target.value ? Number(e.target.value) : null })}
            />
          </Campo>
        </div>

        {/* Preço: valor em texto e a conta de onde ele vem, em uma linha */}
        <div className="flex flex-col gap-3 border-t border-tinta/10 pt-5">
          <Campo id="preco" rotulo="Preço por pessoa">
            <div className="relative max-w-xs">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg text-tinta-suave">R$</span>
              <input
                id="preco"
                type="number"
                inputMode="decimal"
                min={0}
                step={5}
                className={`${campoClasse} pl-12 text-xl font-extrabold`}
                aria-describedby="preco-explicado"
                value={exp.preco_sugerido_pessoa || ""}
                onChange={(e) => mudarExp({ preco_sugerido_pessoa: Number(e.target.value) })}
                required
              />
            </div>
          </Campo>
          <div id="preco-explicado" className="flex flex-col gap-1">
            <p className="flex items-start gap-2 font-medium text-tinta">
              <Wallet className="mt-1 size-5 shrink-0" aria-hidden />
              {linhaSugestao(sugerido, exp.duracao_min, sugestao.saber)}
            </p>
            {rende && <p className="pl-7 text-tinta-suave">{rende}</p>}
            {/* Regra do dinheiro (docs/PARCEIROS.md): ela recebe tudo; a taxa é de quem compra */}
            <p className="pl-7 text-tinta-suave">
              Você recebe 100% desse preço. A taxa do Conectaê ({Math.round(TAXA_SERVICO * 100)}%) é paga por quem
              reserva, nunca por você.
            </p>
          </div>
          {exp.preco_sugerido_pessoa !== sugerido && (
            <button
              type="button"
              onClick={() => mudarExp({ preco_sugerido_pessoa: sugerido })}
              className="inline-flex min-h-11 w-fit items-center rounded-full px-3 font-bold text-urucum hover:underline sm:ml-4"
            >
              Usar a sugestão de {reais(sugerido)}
            </button>
          )}
        </div>
      </section>

      <Passos passos={exp.passos} mudar={(passos) => mudarExp({ passos })} />

      {/* Acessibilidade: os mesmos 5 itens do filtro da turista (T2) */}
      <section className="cartao p-5 sm:p-7">
        <fieldset aria-describedby="acess-dica">
          <legend className="mb-1 font-display text-3xl text-tinta">
            {noEspaco ? "Acessibilidade do seu espaço" : "O que você oferece"}
          </legend>
          <p id="acess-dica" className="mb-5 text-tinta-suave">
            {noEspaco
              ? "Marque o que o seu espaço já tem. A turista pode procurar por isso."
              : "Você vai até a turista. Marque o que você consegue oferecer para quem precisa."}
          </p>
          <div className="grid gap-3">
            {ACESSIBILIDADE.map((a) => {
              const Icone = ICONE_ACESSIBILIDADE[a];
              return (
                <label
                  key={a}
                  className="flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl bg-areia/60 px-4 py-3 transition-colors hover:bg-areia has-[:checked]:bg-mata-clara"
                >
                  <input
                    type="checkbox"
                    checked={acessibilidade.includes(a)}
                    onChange={(e) => marcar(a, e.target.checked)}
                    className="size-6 shrink-0 accent-mata"
                  />
                  <Icone className="size-6 shrink-0 text-tinta" aria-hidden />
                  <span className="font-bold text-tinta">{nomeAcessibilidade(a, "pt", true)}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      </section>

      <CampoFoto foto={foto} setFoto={setFoto} nome={sugestao.nome.trim() || "Seu nome"} saber={sugestao.saber} />

      {/* A história como vai ficar: a voz dela com a legenda, no bloco verde da página (T4) */}
      <section aria-labelledby="t-hist" className="flex flex-col gap-4">
        <div className="escuro relative overflow-hidden rounded-[1.75rem] bg-mata p-5 text-creme sm:p-8">
          <Padrao variante="losangos" cor="#0c5a28" />
          <div className="relative flex flex-col gap-6">
            <div>
              <h2 id="t-hist" className="font-display text-4xl">
                A sua história, na sua voz
              </h2>
              <p className="text-areia">Ouça como vai ficar: é isso que a turista vai ouvir e ler, com legenda.</p>
            </div>
            <PlayerHistoria
              audioUrl={audioHistoria?.url ?? null}
              texto={sugestao.historia}
              t={TEXTOS_PLAYER}
              langTexto="pt-BR"
            />
          </div>
        </div>
        <Campo id="historia" rotulo="Legenda (confira se está do jeito que você contou)">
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
          aria-describedby="telefone-dica"
          className={campoClasse}
          value={telefone}
          onChange={(e) => setTelefone(e.target.value)}
        />
      </Campo>

      {erro && (
        <p role="alert" className="rounded-2xl bg-urucum-claro px-4 py-3 font-bold text-urucum">
          Não conseguimos publicar: {erro}
        </p>
      )}

      <div className="flex flex-col gap-3">
        <button type="submit" disabled={enviando} className="botao botao-mata botao-grande w-full">
          {enviando ? (
            <>
              <LoaderCircle className="size-5 animate-spin" aria-hidden />
              Publicando e traduzindo...
            </>
          ) : (
            "Publicar"
          )}
        </button>
        <button type="button" onClick={voltar} className="min-h-12 rounded-full font-bold text-urucum hover:underline">
          Voltar às perguntas
        </button>
      </div>
    </form>
  );
}

function Campo({ id, rotulo, dica, children }: { id: string; rotulo: string; dica?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-bold text-tinta">
        {rotulo}
      </label>
      {children}
      {dica && (
        <p id={`${id}-dica`} className="text-base text-tinta-suave">
          {dica}
        </p>
      )}
    </div>
  );
}
