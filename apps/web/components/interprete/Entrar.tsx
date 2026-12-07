"use client";

import Link from "next/link";
import { ArrowRight, BadgeCheck } from "lucide-react";
import type { Interprete } from "@/lib/interpretes";
import { Padrao } from "../Padroes";
import { Retrato } from "../Retrato";
import { CHAVE_INTERPRETE, idiomasTexto, rota } from "./util";

// I0 · Entrar (na demo: escolher o perfil). Mesmo desenho da entrada da guardiã.
export function Entrar({ interpretes }: { interpretes: Interprete[] }) {
  return (
    <div className="flex flex-1 flex-col gap-8">
      <div className="flex flex-col gap-4">
        <h1 className="text-balance font-display text-5xl leading-[1.05] text-tinta sm:text-6xl">Sou intérprete</h1>
        <p className="max-w-2xl text-pretty text-xl text-tinta-suave">
          Vá junto com uma empreendedora e faça a ponte com a turista em inglês, espanhol ou Libras. Você recebe 100% da sua
          taxa. Escolha um perfil para entrar.
        </p>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2">
        {interpretes.map((i) => (
          <li key={i.id}>
            <Link
              href={rota("/interprete/vagas", i.id)}
              onClick={() => {
                try {
                  localStorage.setItem(CHAVE_INTERPRETE, i.id);
                } catch {
                  // sem armazenamento: o id segue na URL
                }
              }}
              className="cartao group flex h-full flex-col gap-5 p-5"
            >
              <span className="flex items-center gap-4">
                <span className="size-20 shrink-0 overflow-hidden rounded-full">
                  <Retrato nome={i.nome} saber="historias" fotoUrl={i.foto_url} alt="" decorativo semIcone />
                </span>
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="font-display text-3xl leading-tight text-tinta">{i.nome}</span>
                  <span className="font-bold text-urucum">{idiomasTexto(i.idiomas)}</span>
                </span>
              </span>
              {i.sobre && <span className="text-tinta">{i.sobre}</span>}
              <span className="flex flex-wrap gap-2">
                {i.verificada && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-mata-clara px-3 py-0.5 text-base font-bold text-mata">
                    <BadgeCheck className="size-4" aria-hidden />
                    Verificada
                  </span>
                )}
                {i.exemplo && (
                  <span className="w-fit rounded-full bg-tinta/[0.07] px-3 py-0.5 text-base font-bold text-tinta">
                    Perfil de demonstração
                  </span>
                )}
              </span>
              <span className="mt-auto inline-flex items-center gap-2 font-bold text-tinta decoration-urucum decoration-[3px] underline-offset-[0.18em] group-hover:underline">
                Entrar como {i.nome}
                <ArrowRight className="size-5" aria-hidden />
              </span>
            </Link>
          </li>
        ))}
        <li>
          <Link
            href="/interprete/cadastro"
            className="escuro group relative flex h-full flex-col gap-5 overflow-hidden rounded-card bg-mata p-5 text-creme"
          >
            <Padrao variante="losangos" cor="#0c5a28" />
            <span className="relative flex flex-col gap-1">
              <span className="font-display text-3xl leading-tight">Quero ser intérprete</span>
              <span className="text-creme">
                Estudante de Letras, professora, mulher bilíngue da comunidade ou intérprete de Libras: veja como entrar.
              </span>
            </span>
            <span className="relative mt-auto inline-flex items-center gap-2 font-bold decoration-ambar decoration-[3px] underline-offset-[0.18em] group-hover:underline">
              Como funciona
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
