"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Info, X } from "lucide-react";
import { campo, formatarPreco, nomeSaber } from "@/lib/i18n";
import { coordenadas } from "@/lib/lugares";
import type { ItemVitrine } from "@/lib/tipos";
import { usePreferencias } from "../Preferencias";
import { ICONE_SABER, Retrato } from "../Retrato";
import { Selos, langDoTitulo } from "./CardExperiencia";
import type { Pin } from "./MapaLeaflet";
import { TEXTOS, type TextosExplorar } from "./textos";

function CarregandoMapa() {
  const { lang } = usePreferencias();
  return (
    <div role="status" aria-label={TEXTOS[lang].carregandoMapa} className="absolute inset-0 animate-pulsar bg-areia-escura" />
  );
}

// O Leaflet mexe em window ao ser importado: só no navegador
const MapaLeaflet = dynamic(() => import("./MapaLeaflet"), { ssr: false, loading: () => <CarregandoMapa /> });

// T3 · Mapa: só as experiências "no espaço dela" que têm lugar. Tocar no pin abre um card resumido.
export function Mapa({ itens, aoVerLista }: { itens: ItemVitrine[]; aoVerLista: () => void }) {
  const { lang } = usePreferencias();
  const T: TextosExplorar = TEXTOS[lang];

  const noMapa = useMemo(
    () =>
      itens.flatMap((item) => {
        const pos = coordenadas(item);
        return pos ? [{ item, pos }] : [];
      }),
    [itens],
  );
  const pontos = useMemo(() => noMapa.map((n) => n.pos), [noMapa]);
  const pins = useMemo<Pin[]>(
    () =>
      noMapa.map(({ item, pos }) => ({
        id: item.experiencia_id,
        pos,
        saber: item.saber,
        rotulo: `${campo(item, "titulo", lang)} · ${nomeSaber(item.saber, lang)}`,
      })),
    [noMapa, lang],
  );
  const fora = itens.filter((i) => !noMapa.some((n) => n.item === i));
  const foraVaoAteVoce = fora.every((i) => i.onde === "vai_ate_voce");

  const [selecionado, setSelecionado] = useState<string | null>(null);
  const atual = noMapa.find((n) => n.item.experiencia_id === selecionado)?.item ?? null;
  const pinEscolhido = useRef<HTMLElement | null>(null);
  const card = useRef<HTMLDivElement>(null);

  // Abriu o card: o foco vai para ele (quem usa teclado ou leitor de tela chega direto no resumo)
  useEffect(() => {
    if (selecionado) card.current?.focus();
  }, [selecionado]);

  function escolher(id: string, el: HTMLElement | null) {
    pinEscolhido.current = el;
    setSelecionado(id);
  }

  // Fechou pelo botão ou pelo Esc: o foco volta para o pin
  function fechar(devolverFoco: boolean) {
    setSelecionado(null);
    if (devolverFoco) pinEscolhido.current?.focus();
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="sr-only">{T.alternativaMapa}</p>

      {/* Aviso fixo: o que vai até a turista não tem pin */}
      {fora.length > 0 && (
        <p className="flex flex-wrap items-center gap-x-2 rounded-2xl bg-ambar-claro px-4 py-1 text-base font-medium text-tinta">
          <Info className="size-5 shrink-0" aria-hidden />
          <span className="py-2">{T.foraDoMapa(fora.length, foraVaoAteVoce)}</span>
          <span aria-hidden>·</span>
          <button
            type="button"
            onClick={aoVerLista}
            className="min-h-11 font-bold text-urucum underline underline-offset-4 hover:text-urucum-escuro"
          >
            {T.verLista}
          </button>
        </p>
      )}

      {/* isolate: os z-index do Leaflet não passam por cima do cabeçalho nem da barra inferior */}
      <div className="relative isolate h-[70dvh] max-h-[44rem] min-h-[22rem] overflow-hidden rounded-card bg-areia-escura">
        <MapaLeaflet
          pins={pins}
          pontos={pontos}
          selecionado={atual ? selecionado : null}
          aoEscolher={escolher}
          aoClicarNoMapa={() => fechar(false)}
          rotulo={T.rotuloMapa}
          aproximar={T.aproximar}
          afastar={T.afastar}
        />

        {atual && (
          <div
            ref={card}
            tabIndex={-1}
            role="group"
            aria-label={campo(atual, "titulo", lang)}
            onKeyDown={(e) => {
              if (e.key === "Escape") fechar(true);
            }}
            className="absolute inset-x-3 bottom-3 z-[1000] rounded-card sm:left-auto sm:w-[26rem]"
          >
            <CardResumo item={atual} T={T} aoFechar={() => fechar(true)} />
          </div>
        )}
      </div>
    </div>
  );
}

// Card resumido do pin: ilustração pequena, título, saber escrito, preço e selos. Tocar abre a T4.
function CardResumo({ item, T, aoFechar }: { item: ItemVitrine; T: TextosExplorar; aoFechar: () => void }) {
  const { lang } = usePreferencias();
  const Icone = ICONE_SABER[item.saber];
  return (
    <article className="cartao relative flex flex-col gap-3 p-3">
      <div className="flex gap-3">
        <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl">
          <Retrato
            nome={item.nome}
            saber={item.saber}
            fotoUrl={item.foto_url}
            alt={campo(item, "foto_desc", lang) || item.nome}
            semIcone
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1 pr-11">
          <h3 lang={langDoTitulo(item, lang)} className="font-display text-xl leading-tight text-tinta">
            <Link
              href={`/ela/${item.codigo}`}
              className="after:absolute after:inset-0 after:rounded-card focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-3 focus-visible:after:-outline-offset-4 focus-visible:after:outline-tinta"
            >
              {campo(item, "titulo", lang)}
            </Link>
          </h3>
          <p className="flex items-center gap-1.5 font-bold text-urucum">
            <Icone className="size-4 shrink-0" aria-hidden />
            {nomeSaber(item.saber, lang)}
          </p>
          {item.preco_pessoa != null && (
            <p className="text-base text-tinta-suave">
              <span className="text-xl font-extrabold text-tinta">{formatarPreco(item.preco_pessoa, lang)}</span>{" "}
              {T.porPessoa}
            </p>
          )}
        </div>
      </div>
      <Selos item={item} lang={lang} T={T} comOnde={false} />
      <button
        type="button"
        onClick={aoFechar}
        aria-label={T.fecharResumo}
        className="absolute right-2 top-2 z-10 grid size-11 place-items-center rounded-full bg-tinta/[0.07] text-tinta hover:bg-tinta/[0.12]"
      >
        <X className="size-5" aria-hidden />
      </button>
    </article>
  );
}
