"use client";

import { useId } from "react";
import { Home, MapPin, Minus, Plus, type LucideIcon } from "lucide-react";
import { formatarPreco, nomeAcessibilidade, nomeOnde } from "@/lib/i18n";
import { ACESSIBILIDADE, type Acessibilidade, type Idioma, type Onde } from "@/lib/tipos";
import { ICONE_ACESSIBILIDADE } from "../Acessibilidade";
import { Folha } from "../Folha";
import { ChipsSaber } from "./Chips";
import { FAIXAS_DURACAO, FAIXAS_PRECO, PESSOAS_MAX, type Filtros } from "./filtros";
import type { TextosExplorar } from "./textos";

// Opção no estilo dos "radio cards" do cadastro (Revisao.tsx): fundo tonal, âmbar claro quando marcada
const OPCAO =
  "flex min-h-11 cursor-pointer gap-3 rounded-2xl bg-areia/60 px-4 py-3 text-tinta transition-colors hover:bg-areia has-[:checked]:bg-mata-clara";
const MARCADOR = "size-5 shrink-0 accent-urucum";

function Secao({ titulo, dica, children }: { titulo: string; dica?: string; children: React.ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-3 text-lg font-bold text-tinta">
        {titulo}
        {dica && <span className="block text-base font-normal text-tinta-suave">{dica}</span>}
      </legend>
      {children}
    </fieldset>
  );
}

// T2 · Filtros: painel que sobe de baixo. Muda o mesmo estado da lista e do mapa, ao vivo.
export function PainelFiltros({
  aberta,
  aoFechar,
  filtros,
  mudar,
  alternarAcessibilidade,
  aoLimpar,
  total,
  ativos,
  lang,
  T,
}: {
  aberta: boolean;
  aoFechar: () => void;
  filtros: Filtros;
  mudar: (p: Partial<Filtros>) => void;
  alternarAcessibilidade: (a: Acessibilidade) => void;
  aoLimpar: () => void;
  total: number;
  ativos: number;
  lang: Idioma;
  T: TextosExplorar;
}) {
  const id = useId();
  const p = (v: number) => formatarPreco(v, lang);
  const rotuloPreco = {
    ate50: T.precoAte(p(50)),
    "50a100": T.precoEntre(p(50), p(100)),
    mais100: T.precoAcima(p(100)),
  };
  const opcoesOnde: [Onde | null, string, string, LucideIcon | null][] = [
    ["vai_ate_voce", nomeOnde("vai_ate_voce", lang), T.ondeSub.vai_ate_voce, MapPin],
    ["no_espaco_dela", nomeOnde("no_espaco_dela", lang), T.ondeSub.no_espaco_dela, Home],
    [null, T.tantoFaz, T.ondeSub.tanto_faz, null],
  ];
  const { pessoas } = filtros;

  return (
    <Folha
      aberta={aberta}
      aoFechar={aoFechar}
      titulo={T.filtros}
      rotuloFechar={T.fechar}
      rodape={
        <div className="flex gap-3">
          {/* aria-disabled em vez de disabled: depois de limpar, o foco continua no botão */}
          <button
            type="button"
            onClick={() => ativos > 0 && aoLimpar()}
            aria-disabled={ativos === 0}
            className="botao botao-claro aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
          >
            {T.limpar}
          </button>
          <button type="button" onClick={aoFechar} className="botao botao-mata flex-1">
            {T.mostrar(total)}
          </button>
        </div>
      }
    >
      <div className="flex flex-col gap-8">
        {/* O resto da página fica inerte com o painel aberto: a contagem é anunciada daqui */}
        <p className="sr-only" aria-live="polite">
          {T.experiencias(total)}
        </p>

        <Secao titulo={T.onde}>
          <div className="grid gap-3">
            {opcoesOnde.map(([valor, titulo, sub, Icone]) => (
              <label key={valor ?? "tanto_faz"} className={`${OPCAO} items-start`}>
                <input
                  type="radio"
                  name={`${id}-onde`}
                  checked={filtros.onde === valor}
                  onChange={() => mudar({ onde: valor })}
                  className={`${MARCADOR} mt-1`}
                />
                <span>
                  <span className="flex items-center gap-1.5 font-bold">
                    {Icone && <Icone className="size-4 shrink-0" aria-hidden />}
                    {titulo}
                  </span>
                  <span className="block text-base text-tinta-suave">{sub}</span>
                </span>
              </label>
            ))}
          </div>
        </Secao>

        <Secao titulo={T.saber}>
          <ChipsSaber valor={filtros.saber} aoMudar={(saber) => mudar({ saber })} lang={lang} todos={T.todos} />
        </Secao>

        <Secao titulo={T.acessibilidade} dica={T.marqueQuantas}>
          <div className="grid gap-3">
            {ACESSIBILIDADE.map((a) => {
              const Icone = ICONE_ACESSIBILIDADE[a];
              return (
                <label key={a} className={`${OPCAO} items-start`}>
                  <input
                    type="checkbox"
                    checked={filtros.acessibilidade.includes(a)}
                    onChange={() => alternarAcessibilidade(a)}
                    className={`${MARCADOR} mt-1`}
                  />
                  <Icone className="mt-1 size-5 shrink-0" aria-hidden />
                  <span className="font-bold">{nomeAcessibilidade(a, lang, true)}</span>
                </label>
              );
            })}
          </div>
        </Secao>

        <Secao titulo={T.preco}>
          <div className="grid grid-cols-2 gap-3">
            {([null, ...FAIXAS_PRECO] as const).map((faixa) => (
              <label key={faixa ?? "qualquer"} className={`${OPCAO} items-center`}>
                <input
                  type="radio"
                  name={`${id}-preco`}
                  checked={filtros.preco === faixa}
                  onChange={() => mudar({ preco: faixa })}
                  className={MARCADOR}
                />
                <span className="font-bold">{faixa ? rotuloPreco[faixa] : T.qualquer}</span>
              </label>
            ))}
          </div>
        </Secao>

        <Secao titulo={T.duracao}>
          <div className="grid grid-cols-2 gap-3">
            {([null, ...FAIXAS_DURACAO] as const).map((faixa) => (
              <label key={faixa ?? "qualquer"} className={`${OPCAO} items-center`}>
                <input
                  type="radio"
                  name={`${id}-duracao`}
                  checked={filtros.duracao === faixa}
                  onChange={() => mudar({ duracao: faixa })}
                  className={MARCADOR}
                />
                <span className="font-bold">{faixa ? T.duracaoOpcoes[faixa] : T.qualquer}</span>
              </label>
            ))}
          </div>
        </Secao>

        <Secao titulo={T.grupo} dica={T.grupoDica}>
          {/* aria-disabled em vez de disabled: o botão não perde o foco ao chegar no limite */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              aria-label={T.menos}
              aria-disabled={pessoas <= 1}
              onClick={() => pessoas > 1 && mudar({ pessoas: pessoas - 1 })}
              className="grid size-11 shrink-0 place-items-center rounded-full bg-tinta/[0.07] text-tinta transition-colors hover:bg-tinta/[0.12] aria-disabled:cursor-not-allowed aria-disabled:opacity-40"
            >
              <Minus className="size-5" aria-hidden />
            </button>
            <output aria-live="polite" className="min-w-28 text-center text-xl font-extrabold text-tinta">
              {T.pessoas(pessoas)}
            </output>
            <button
              type="button"
              aria-label={T.mais}
              aria-disabled={pessoas >= PESSOAS_MAX}
              onClick={() => pessoas < PESSOAS_MAX && mudar({ pessoas: pessoas + 1 })}
              className="grid size-11 shrink-0 place-items-center rounded-full bg-tinta/[0.07] text-tinta transition-colors hover:bg-tinta/[0.12] aria-disabled:cursor-not-allowed aria-disabled:opacity-40"
            >
              <Plus className="size-5" aria-hidden />
            </button>
          </div>
        </Secao>
      </div>
    </Folha>
  );
}
