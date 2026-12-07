"use client";

import { useMemo, useRef, useState } from "react";
import { Accessibility, List, Map as IconeMapa, Search, SlidersHorizontal, X } from "lucide-react";
import { nomeAcessibilidade } from "@/lib/i18n";
import type { Acessibilidade, ItemVitrine } from "@/lib/tipos";
import { AvisoDemo } from "../AvisoDemo";
import { Rabisco } from "../Padroes";
import { usePreferencias } from "../Preferencias";
import { CardExperiencia, CardExperienciaEsqueleto } from "./CardExperiencia";
import { Chip, ChipsSaber } from "./Chips";
import { FILTROS_VAZIOS, contarFiltros, filtrar, type Filtros } from "./filtros";
import { Mapa } from "./Mapa";
import { PainelFiltros } from "./PainelFiltros";
import { TEXTOS, type TextosExplorar } from "./textos";

type Vista = "lista" | "mapa";

// T1 · Explorar: busca, chips de saber, filtros (T2) e a lista ou o mapa (T3), com um só estado
export function Explorar({ itens, demo }: { itens: ItemVitrine[]; demo: boolean }) {
  const { lang } = usePreferencias();
  const T: TextosExplorar = TEXTOS[lang];
  const [busca, setBusca] = useState("");
  const [filtros, setFiltros] = useState<Filtros>(FILTROS_VAZIOS);
  const [vista, setVista] = useState<Vista>("lista");
  const [painelAberto, setPainelAberto] = useState(false);
  const botaoLista = useRef<HTMLButtonElement>(null);
  const botaoFiltros = useRef<HTMLButtonElement>(null);
  const campoBusca = useRef<HTMLInputElement>(null);

  const visiveis = useMemo(() => filtrar(itens, filtros, busca, lang), [itens, filtros, busca, lang]);
  const ativos = contarFiltros(filtros);
  const semDegraus = filtros.acessibilidade.includes("sem_degraus");

  const mudar = (p: Partial<Filtros>) => setFiltros((f) => ({ ...f, ...p }));
  const alternarAcessibilidade = (a: Acessibilidade) =>
    setFiltros((f) => ({
      ...f,
      acessibilidade: f.acessibilidade.includes(a) ? f.acessibilidade.filter((x) => x !== a) : [...f.acessibilidade, a],
    }));

  // Estado vazio: limpa filtros e busca; o botão some, então o foco vai para "Filtros"
  function limparTudo() {
    setFiltros(FILTROS_VAZIOS);
    setBusca("");
    botaoFiltros.current?.focus();
  }

  // "Ver lista" do aviso do mapa: o aviso some, então o foco vai para o botão Lista
  function verLista() {
    setVista("lista");
    botaoLista.current?.focus();
  }

  return (
    <section aria-labelledby="titulo-explorar" className="flex flex-col gap-6">
      <div className="flex flex-col gap-5">
        {/* Impeccable · polish: um enfeite por título; o sol atrás do texto saiu, fica só o rabisco */}
        <h2 id="titulo-explorar" className="relative w-fit font-display text-4xl leading-tight text-tinta sm:text-5xl">
          {T.titulo}
          <Rabisco className="mt-1 h-3 w-2/3" cor="#a12104" />
        </h2>
        <p className="-mt-2 max-w-2xl text-pretty text-lg text-tinta-suave">{T.sub}</p>

        {/* Busca sem acento e sem maiúscula (filtros.ts) */}
        <form role="search" onSubmit={(e) => e.preventDefault()} className="relative">
          <label htmlFor="busca-explorar" className="sr-only">
            {T.busca}
          </label>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-tinta-suave" aria-hidden />
          <input
            ref={campoBusca}
            id="busca-explorar"
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder={T.busca}
            className="campo rounded-full pl-12 pr-14 [&::-webkit-search-cancel-button]:appearance-none"
          />
          {busca && (
            <button
              type="button"
              onClick={() => {
                setBusca("");
                campoBusca.current?.focus();
              }}
              aria-label={T.limparBusca}
              className="absolute right-1.5 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full text-tinta hover:bg-tinta/[0.07]"
            >
              <X className="size-5" aria-hidden />
            </button>
          )}
        </form>

        <ChipsSaber
          valor={filtros.saber}
          aoMudar={(saber) => mudar({ saber })}
          lang={lang}
          todos={T.todos}
          rotulo={T.filtrarSaber}
          rolagem
        />

        {/* Ações: Filtros e Acessível; a contagem e o alternador Lista/Mapa à direita (no celular, na linha de baixo) */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-3">
          <button
            ref={botaoFiltros}
            type="button"
            aria-haspopup="dialog"
            onClick={() => setPainelAberto(true)}
            className={`botao min-h-11 px-4 text-base ${ativos > 0 ? "bg-tinta text-areia" : "botao-claro"}`}
          >
            <SlidersHorizontal className="size-5" aria-hidden />
            {T.filtros}
            {ativos > 0 && (
              <span className="rounded-full bg-ambar px-2 text-base font-bold leading-6 text-tinta">
                <span aria-hidden>{ativos}</span>
                <span className="sr-only">{T.ativos(ativos)}</span>
              </span>
            )}
          </button>

          {/* Atalho do filtro de acessibilidade mais usado */}
          <Chip ativo={semDegraus} onClick={() => alternarAcessibilidade("sem_degraus")}>
            <Accessibility className="size-5" aria-hidden />
            {T.acessivel}
            <span className="sr-only">: {nomeAcessibilidade("sem_degraus", lang, true)}</span>
          </Chip>

          <div className="flex w-full items-center justify-between gap-3 sm:ml-auto sm:w-auto">
            <p aria-live="polite" className="text-base font-bold text-tinta-suave">
              {T.experiencias(visiveis.length)}
            </p>
            <div role="group" aria-label={T.verComo} className="flex rounded-full bg-tinta/[0.07] p-0.5">
              <BotaoVista ref={botaoLista} ativo={vista === "lista"} onClick={() => setVista("lista")}>
                <List className="size-5" aria-hidden />
                {T.lista}
              </BotaoVista>
              <BotaoVista ativo={vista === "mapa"} onClick={() => setVista("mapa")}>
                <IconeMapa className="size-5" aria-hidden />
                {T.mapa}
              </BotaoVista>
            </div>
          </div>
        </div>
      </div>

      {visiveis.length === 0 ? (
        <div className="cartao flex flex-col items-center gap-4 px-6 py-12 text-center">
          <p className="font-display text-2xl text-tinta">{T.vazio}</p>
          <button type="button" onClick={limparTudo} className="botao botao-urucum">
            {T.limparFiltros}
          </button>
        </div>
      ) : vista === "mapa" ? (
        <Mapa itens={visiveis} aoVerLista={verLista} />
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visiveis.map((item) => (
            <li key={item.experiencia_id}>
              <CardExperiencia item={item} />
            </li>
          ))}
        </ul>
      )}

      {demo && <AvisoDemo texto={T.exemplo} className="mx-auto" />}

      <PainelFiltros
        aberta={painelAberto}
        aoFechar={() => setPainelAberto(false)}
        filtros={filtros}
        mudar={mudar}
        alternarAcessibilidade={alternarAcessibilidade}
        aoLimpar={() => setFiltros(FILTROS_VAZIOS)}
        total={visiveis.length}
        ativos={ativos}
        lang={lang}
        T={T}
      />
    </section>
  );
}

function BotaoVista({
  ativo,
  onClick,
  children,
  ref,
}: {
  ativo: boolean;
  onClick: () => void;
  children: React.ReactNode;
  ref?: React.Ref<HTMLButtonElement>;
}) {
  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={ativo}
      onClick={onClick}
      className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-base font-bold transition-colors ${
        ativo ? "bg-tinta text-areia" : "text-tinta hover:bg-tinta/[0.08]"
      }`}
    >
      {children}
    </button>
  );
}

export function ExplorarEsqueleto() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-label="Carregando">
      <div className="flex flex-col gap-5">
        <div className="h-12 w-72 max-w-full animate-pulsar rounded-lg bg-areia-escura" />
        <div className="h-[3.25rem] w-full animate-pulsar rounded-full bg-areia-escura" />
        <div className="flex gap-2 overflow-hidden">
          {[80, 120, 140, 110, 160, 120, 150].map((w, i) => (
            <div key={i} className="h-11 shrink-0 animate-pulsar rounded-full bg-areia-escura" style={{ width: w }} />
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-3">
          <div className="h-11 w-32 animate-pulsar rounded-full bg-areia-escura" />
          <div className="h-11 w-36 animate-pulsar rounded-full bg-areia-escura" />
          <div className="flex w-full items-center justify-between gap-3 sm:ml-auto sm:w-auto">
            <div className="h-8 w-36 animate-pulsar rounded-full bg-areia-escura" />
            <div className="h-12 w-48 animate-pulsar rounded-full bg-areia-escura" />
          </div>
        </div>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <CardExperienciaEsqueleto />
        <CardExperienciaEsqueleto />
        <CardExperienciaEsqueleto />
      </div>
    </div>
  );
}
