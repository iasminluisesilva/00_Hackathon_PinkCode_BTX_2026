"use client";

import Link from "next/link";
import { ArrowRight, Mic } from "lucide-react";
import { VITRINE_DEMO } from "@/lib/demo";
import { nomeSaber } from "@/lib/i18n";
import { BotaoOuvir } from "../BotaoOuvir";
import { Padrao } from "../Padroes";
import { Retrato } from "../Retrato";
import { CHAVE_GUARDIA, rota } from "./util";

// Perfil de demonstração (fictício, do seed): Dona Cida
const DEMO = VITRINE_DEMO.find((i) => i.codigo === "012")!;

const LEITURA =
  "Área da guardiã. Entre no seu painel. Para ver como funciona, escolha a Dona Cida, que é um perfil de demonstração. " +
  "Se você ainda não contou a sua história, escolha Nova guardiã. " +
  "Na versão final, você entra com o número do WhatsApp e um código.";

// E0 · Entrar (na demo: escolher o perfil)
export function Entrar() {
  return (
    <div className="flex flex-1 flex-col gap-8">
      <div className="flex flex-col gap-4">
        <p className="w-fit rounded-full bg-ambar px-4 py-1.5 text-base font-extrabold text-tinta">Área da guardiã</p>
        <h1 className="text-balance font-display text-5xl leading-[1.05] text-tinta sm:text-6xl">Entre no seu painel</h1>
        <p className="text-pretty text-xl text-tinta-suave">Escolha um perfil para entrar.</p>
        <div>
          <BotaoOuvir texto={LEITURA} locale="pt-BR" rotulo="Ouvir" rotuloParar="Parar" />
        </div>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2">
        <li>
          <Link
            href={rota("/guardia/painel", DEMO.codigo)}
            onClick={() => {
              try {
                localStorage.setItem(CHAVE_GUARDIA, DEMO.codigo);
              } catch {
                // sem armazenamento: o código segue na URL
              }
            }}
            className="cartao flex h-full flex-col gap-5 p-5 transition-transform hover:-translate-y-0.5"
          >
            <span className="flex items-center gap-4">
              <span className="size-24 shrink-0 overflow-hidden rounded-full">
                <Retrato nome={DEMO.nome} saber={DEMO.saber} fotoUrl={DEMO.foto_url} alt="" decorativo semIcone />
              </span>
              <span className="flex min-w-0 flex-col gap-1">
                <span className="font-display text-3xl leading-tight text-tinta">{DEMO.nome}</span>
                <span className="font-bold text-urucum">
                  {[nomeSaber(DEMO.saber, "pt"), DEMO.bairro].filter(Boolean).join(" · ")}
                </span>
              </span>
            </span>
            <span className="w-fit rounded-full bg-tinta/[0.07] px-3 py-0.5 text-base font-bold text-tinta">
              Perfil de demonstração
            </span>
            <span className="mt-auto inline-flex items-center gap-2 font-bold text-tinta">
              Entrar como {DEMO.nome}
              <ArrowRight className="size-5" aria-hidden />
            </span>
          </Link>
        </li>
        <li>
          <Link
            href="/conte"
            className="escuro relative flex h-full flex-col gap-5 overflow-hidden rounded-card bg-mata p-5 text-creme transition-transform hover:-translate-y-0.5"
          >
            <Padrao variante="losangos" cor="#0c5a28" />
            <span className="relative grid size-24 place-items-center rounded-full bg-creme text-mata">
              <Mic className="size-10" aria-hidden />
            </span>
            <span className="relative flex flex-col gap-1">
              <span className="font-display text-3xl leading-tight">Nova guardiã</span>
              <span className="text-creme">Conte a sua história com a sua voz. A gente monta a sua experiência.</span>
            </span>
            <span className="relative mt-auto inline-flex items-center gap-2 font-bold">
              Contar minha história
              <ArrowRight className="size-5" aria-hidden />
            </span>
          </Link>
        </li>
      </ul>

      <p className="rounded-2xl bg-tinta/[0.07] px-4 py-3 text-tinta">
        Na versão final, você entra com o número do WhatsApp e um código.
      </p>
    </div>
  );
}
