"use client";

import Link from "next/link";
import { Mic } from "lucide-react";
import { Logo } from "./Cabecalho";
import { Faixa, Padrao } from "./Padroes";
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

export function Rodape() {
  const { t } = usePreferencias();
  return (
    <footer className="escuro bg-tinta text-areia">
      <Faixa />
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-4 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <span className="rounded-full bg-creme px-4 py-2">
          <Logo className="!h-7" />
        </span>
        <p className="font-display text-xl text-ambar sm:text-2xl">{t.rodape}</p>
        <nav aria-label="Rodapé" className="flex flex-wrap gap-x-4">
          <Link href="/impacto" className="inline-flex min-h-11 items-center font-bold underline">
            {t.impacto}
          </Link>
          <Link href="/guardia" lang="pt-BR" className="inline-flex min-h-11 items-center font-bold underline">
            {t.souAnfitria}
          </Link>
          {/* Terceiro perfil (RESERVA_E_INTERPRETES.md): a área dela é só em português, como a da guardiã */}
          <Link href="/interprete" lang="pt-BR" className="inline-flex min-h-11 items-center font-bold underline">
            Sou intérprete
          </Link>
        </nav>
      </div>
    </footer>
  );
}
