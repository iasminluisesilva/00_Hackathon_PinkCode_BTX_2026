"use client";

import Link from "next/link";
import { BedDouble, ChevronRight, HeartHandshake, Languages, Mic, type LucideIcon } from "lucide-react";
import { Logo } from "./Cabecalho";
import { Padrao } from "./Padroes";
import { usePreferencias } from "./Preferencias";
import { Retrato } from "./Retrato";

// Chamada para as anfitriãs: sempre em português, que é a língua delas
export function ChamadaAnfitria() {
  const { t } = usePreferencias();
  return (
    <section
      lang="pt-BR"
      aria-labelledby="chamada-anfitria"
      className="relative grid overflow-hidden rounded-[1.75rem] bg-ambar text-tinta md:grid-cols-[1fr_auto]"
    >
      <Padrao variante="pintas" cor="#ca8204" />
      <div className="relative flex flex-col gap-4 px-6 py-10 sm:px-10">
        <h2 id="chamada-anfitria" className="max-w-2xl font-display text-3xl leading-tight sm:text-4xl">
          {t.chamadaAnfitria}
        </h2>
        <p className="max-w-xl text-lg font-medium">{t.chamadaAnfitriaTexto}</p>
        <Link href="/conte" className="botao botao-urucum botao-grande mt-2 w-fit">
          <Mic className="size-5" aria-hidden />
          {t.chamadaAnfitriaBotao}
        </Link>
      </div>
      <div aria-hidden className="relative hidden w-72 self-end md:block">
        <div className="relative -mb-1 ml-auto aspect-square w-64 overflow-hidden rounded-t-full">
          <Retrato nome="Ana" saber="samba" alt="" decorativo semIcone />
        </div>
      </div>
    </section>
  );
}

// Fim da página com cara de app, e não rodapé de site: em vez da faixa escura com links sublinhados,
// uma lista agrupada (como a de ajustes de um app) com ícone, nome, uma linha de explicação e a seta.
// Embaixo, só a assinatura pequena. No computador, a lista vira duas colunas.
export function Rodape() {
  const { t } = usePreferencias();
  const itens: { href: string; rotulo: string; texto: string; icone: LucideIcon }[] = [
    { href: "/impacto", rotulo: t.impacto, texto: t.impactoAtalho, icone: HeartHandshake },
    // As áreas da guardiã, da intérprete e dos parceiros são só em português (a linha de explicação avisa)
    { href: "/guardia", rotulo: t.souAnfitria, texto: t.guardiaAtalho, icone: Mic },
    { href: "/interprete", rotulo: t.souInterprete, texto: t.interpreteAtalho, icone: Languages },
    { href: "/parceiros", rotulo: t.souParceiro, texto: t.parceiroAtalho, icone: BedDouble },
  ];
  return (
    <footer className="mx-auto w-full max-w-6xl px-4 pb-10 sm:px-6">
      <nav aria-label={t.mais}>
        <ul className="cartao grid overflow-hidden lg:grid-cols-2">
          {itens.map(({ href, rotulo, texto, icone: Icone }) => (
            // Linha entre os itens: no celular, em cima de cada um menos o 1º; no computador (2 × 2), em cima
            // da 2ª fileira e à esquerda da 2ª coluna
            <li
              key={href}
              className="border-tinta/10 [&:not(:first-child)]:border-t lg:[&:nth-child(2)]:border-t-0 lg:[&:nth-child(even)]:border-l"
            >
              <Link
                href={href}
                className="group flex min-h-16 items-center gap-4 px-5 py-4 transition-colors hover:bg-tinta/[0.04]"
              >
                <Icone className="size-6 shrink-0 text-urucum" aria-hidden />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="font-bold text-tinta decoration-urucum decoration-2 underline-offset-4 group-hover:underline">
                    {rotulo}
                  </span>
                  <span className="text-base text-tinta-suave">{texto}</span>
                </span>
                <ChevronRight className="size-5 shrink-0 text-tinta-suave" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-8 flex flex-col items-center gap-1.5 text-center">
        <Logo className="!h-6" />
        <p className="text-base text-tinta-suave">{t.rodape}</p>
      </div>
    </footer>
  );
}
