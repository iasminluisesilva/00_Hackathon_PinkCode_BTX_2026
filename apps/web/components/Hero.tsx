"use client";

import { ArrowDown, Headphones, MessageCircle, Mic } from "lucide-react";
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
        <div className="flex flex-col gap-6">
          <p className="w-fit rounded-full bg-ambar px-4 py-1.5 text-base font-extrabold text-tinta">
            {t.olho}
          </p>
          <h1 className="text-balance font-display text-[2.6rem] leading-[1.08] sm:text-6xl lg:text-[4.25rem]">
            {t.tituloAntes}
            <span className="relative inline-block rounded-lg bg-ambar px-2 text-tinta">
              {t.tituloDestaque}
            </span>
            {t.tituloDepois}
          </h1>
          <p className="max-w-xl text-pretty text-lg font-medium text-creme">{t.subtitulo}</p>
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

function Colagem() {
  return (
    <div aria-hidden className="relative mx-auto h-72 w-full max-w-md sm:h-96 lg:h-[28rem]">
      <Sol className="absolute -right-2 -top-4 z-10 size-20 animate-girar sm:size-24" />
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

// "Como funciona": os 3 momentos da demo
export function ComoFunciona() {
  const { t } = usePreferencias();
  const icones = [Mic, Headphones, MessageCircle];
  return (
    <section aria-labelledby="como" className="escuro relative overflow-hidden rounded-[1.75rem] bg-mata px-5 py-10 text-creme sm:px-10">
      <Padrao variante="losangos" cor="#0c5a28" />
      <div className="relative flex flex-col gap-8">
        <h2 id="como" className="w-fit font-display text-3xl sm:text-4xl">
          {t.comoTitulo}
          <Rabisco className="mt-1 h-3 w-full" />
        </h2>
        <ol className="grid gap-5 md:grid-cols-3">
          {t.passos.map(([titulo, texto], i) => {
            const Icone = icones[i];
            return (
              <li key={titulo} className="flex gap-4 md:flex-col">
                <span className="relative grid size-14 shrink-0 place-items-center rounded-full bg-ambar text-tinta">
                  <Icone className="size-6" aria-hidden />
                  <span className="absolute -right-2 -top-2 grid size-7 place-items-center rounded-full bg-creme text-base font-extrabold">
                    {i + 1}
                  </span>
                </span>
                <div>
                  <h3 className="font-display text-2xl">{titulo}</h3>
                  <p className="text-lg text-areia">{texto}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
