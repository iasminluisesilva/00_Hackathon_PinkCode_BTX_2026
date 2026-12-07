"use client";

import { ArrowDown } from "lucide-react";
import { Faixa, Gasto, Padrao, Rabisco, Sol } from "./Padroes";
import { usePreferencias } from "./Preferencias";
import { Retrato } from "./Retrato";

// Abertura da vitrine (T1): urucum desbotado com pintas e textura gasta, título em pincel e uma colagem de retratos
export function Hero() {
  const { t } = usePreferencias();
  return (
    <section className="escuro relative overflow-hidden bg-urucum-gasto text-creme">
      <Padrao variante="pintas" cor="#934330" escala={1.6} />
      <Gasto />
      <div className="relative mx-auto grid max-w-6xl gap-10 px-4 pb-14 pt-10 sm:px-6 sm:pt-14 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:pb-20">
        {/* Impeccable · polish: sem "olho" (pílula acima do título); o título fala sozinho */}
        <div className="flex flex-col gap-6">
          <h1 className="text-balance font-display text-[2.6rem] leading-[1.08] sm:text-6xl lg:text-[4.25rem]">
            {t.tituloAntes}
            <Pincelada>{t.tituloDestaque}</Pincelada>
            {t.tituloDepois}
          </h1>
          {/* O slogan (antes na pílula acima do título) abre o texto de apoio, em negrito */}
          <p className="max-w-xl text-pretty text-lg font-medium text-creme">
            <strong className="font-extrabold">{t.olho}.</strong> {t.subtitulo}
          </p>
          <a href="#vitrine" className="botao botao-ambar botao-grande w-fit">
            {t.ouvirHistoria}
            <ArrowDown className="size-5" aria-hidden />
          </a>
        </div>
        <Colagem />
      </div>
      <Faixa />
    </section>
  );
}

// Destaque pintado a pincel: mesma cor âmbar e mesmo texto tinta (6,7:1), mas com borda
// irregular em vez do retângulo arredondado de CSS. A folga lateral garante que as letras
// fiquem sempre dentro da tinta âmbar, nunca sobre o urucum (onde o contraste cairia).
function Pincelada({ children }: { children: React.ReactNode }) {
  return (
    <span className="relative isolate inline-block px-3 text-tinta">
      <svg
        aria-hidden
        viewBox="0 0 300 100"
        preserveAspectRatio="none"
        className="absolute inset-x-0 -bottom-[0.04em] -top-[0.02em] -z-10 h-[calc(100%+0.06em)] w-full -rotate-1"
      >
        <path
          fill="#de8f05"
          d="M7 14c38-7 92-4 140-8 52-4 98-1 146-4l3 11c-3 9 2 18-1 27 3 13-2 25 1 37l-2 13c-48 5-96-1-146 3-50 3-94-1-142 3l-4-12c3-11-2-22 1-33-3-12 2-23-1-34z"
        />
        <path fill="#de8f05" opacity="0.55" d="M2 20h7v6H2zM292 70l7 2-2 6-6-2zM290 8l8-1 1 5-8 1z" />
      </svg>
      {children}
    </span>
  );
}

function Colagem() {
  return (
    <div aria-hidden className="relative mx-auto h-72 w-full max-w-md sm:h-96 lg:h-[28rem]">
      {/* Impeccable · polish: o sol fica parado (movimento infinito sem função é decoração) */}
      <Sol className="absolute -right-2 -top-4 z-10 size-20 sm:size-24" />
      <div className="absolute left-0 top-10 w-[46%] -rotate-3">
        <div className="cartao aspect-[3/4] overflow-hidden">
          <Retrato nome="Cida" saber="culinaria" alt="" decorativo semIcone />
        </div>
      </div>
      <div className="absolute left-[28%] top-0 z-[1] w-[46%] rotate-2">
        <div className="cartao aspect-[3/4] overflow-hidden">
          <Retrato nome="Dandara" saber="capoeira" alt="" decorativo semIcone />
        </div>
      </div>
      <div className="absolute right-0 top-16 w-[46%] -rotate-1 sm:top-20">
        <div className="cartao aspect-[3/4] overflow-hidden">
          <Retrato nome="Neide" saber="trancas" alt="" decorativo semIcone />
        </div>
      </div>
    </div>
  );
}

// "Como funciona": os 3 momentos da demo.
// Impeccable · polish: sai o molde "ícone num círculo + selo com número + título + texto"
// (o card de recurso que toda página gerada tem). A sequência é real, então o número fica,
// pintado à mão em âmbar como placa de rua, e os passos se ligam por um traço de pincel.
export function ComoFunciona() {
  const { t } = usePreferencias();
  return (
    <section aria-labelledby="como" className="escuro relative overflow-hidden rounded-[1.75rem] bg-mata px-5 py-10 text-creme sm:px-10">
      <Padrao variante="losangos" cor="#0c5a28" />
      <div className="relative flex flex-col gap-8">
        <h2 id="como" className="w-fit font-display text-3xl sm:text-4xl">
          {t.comoTitulo}
          <Rabisco className="mt-1 h-3 w-full" />
        </h2>
        <ol className="grid gap-8 md:grid-cols-3 md:gap-10">
          {t.passos.map(([titulo, texto], i) => (
            <li key={titulo} className="grid grid-cols-[auto_1fr] content-start items-start gap-x-4 md:grid-cols-1">
              <span aria-hidden className="row-span-2 font-display text-6xl leading-[0.85] text-ambar md:row-span-1 md:text-7xl">
                {i + 1}
              </span>
              <h3 className="font-display text-2xl md:mt-3">
                <span className="sr-only">{i + 1}. </span>
                {titulo}
              </h3>
              <p className="col-start-2 max-w-[34ch] text-lg text-areia md:col-start-1 md:mt-1">{texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
