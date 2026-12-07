"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LOCALE, formatarPreco, nomeSaber } from "@/lib/i18n";
import type { Idioma, ItemVitrine } from "@/lib/tipos";
import type { Impacto } from "@/lib/impacto";
import { AvisoDemo } from "./AvisoDemo";
import { Padrao, Rabisco } from "./Padroes";
import { usePreferencias } from "./Preferencias";
import { Retrato } from "./Retrato";

// 4º número (% que passaram a se ver como empreendedoras). Fica aqui até entrar em lib/i18n.ts.
const EMPREENDEDORAS: Record<Idioma, { rotulo: string; nota: string }> = {
  pt: {
    rotulo: "das guardiãs passaram a se ver como empreendedoras",
    nota: "Entre as que responderam no app à pergunta “Você se considera empreendedora?”.",
  },
  en: {
    rotulo: "of the women now see themselves as entrepreneurs",
    nota: "Among those who answered “Do you see yourself as an entrepreneur?” in the app.",
  },
  es: {
    rotulo: "de las mujeres ahora se ven como emprendedoras",
    nota: "Entre las que respondieron en la app a “¿Te consideras emprendedora?”.",
  },
};

// P1 · Impacto
export function PainelImpacto({ numeros, mulheres }: { numeros: Impacto | null; mulheres: ItemVitrine[] }) {
  const { lang, t } = usePreferencias();
  const n = (v: number) => new Intl.NumberFormat(LOCALE[lang]).format(v);
  const pct = numeros?.empreendedoras_pct ?? null; // null: a view ainda não tem o número (não inventa)
  // Renda só aparece quando já existe: "R$ 0 de renda" falava contra o projeto na fase de demo
  const temRenda = (numeros?.renda_gerada ?? 0) > 0;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-14 px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
      {/* Sem a pílula "Nosso impacto" acima do título: o título fala sozinho */}
      <header className="flex max-w-3xl flex-col gap-4">
        <h1 className="text-balance font-display text-4xl leading-[1.05] text-tinta sm:text-6xl">{t.impactoTitulo}</h1>
        <Rabisco className="h-3 w-48" cor="#a12104" />
        <p className="text-pretty text-lg text-tinta-suave sm:text-xl">{t.impactoSub}</p>
        {numeros && <AvisoDemo texto={t.exemplo} />}
      </header>

      {/* Os números viram frases num só bloco verde, como o "Como funciona" da home: número pintado em
          âmbar e o rótulo no mesmo peso, uma frase por linha. Sai a grade de 3 cartões coloridos de
          "número grande + legenda pequena", o molde mais típico de painel gerado. */}
      {numeros ? (
        <section
          aria-label={t.impacto}
          className="escuro relative overflow-hidden rounded-[1.75rem] bg-mata px-5 py-8 text-creme sm:px-10 sm:py-10"
        >
          <Padrao variante="losangos" cor="#0c5a28" />
          <ul className="relative flex flex-col">
            <Frase valor={n(numeros.historias_registradas)} rotulo={t.historiasRegistradas} />
            <Frase valor={n(numeros.mulheres_ativas)} rotulo={t.mulheresAtivas} />
            {temRenda && (
              <Frase valor={formatarPreco(numeros.renda_gerada, lang)} rotulo={t.rendaGerada} nota={t.rendaNota} />
            )}
            {pct !== null && (
              <Frase
                valor={new Intl.NumberFormat(LOCALE[lang], { style: "percent" }).format(pct / 100)}
                rotulo={EMPREENDEDORAS[lang].rotulo}
                nota={EMPREENDEDORAS[lang].nota}
              />
            )}
          </ul>
        </section>
      ) : (
        <p role="alert" className="cartao px-5 py-4 font-bold text-tinta">
          {t.erroTitulo} {t.erroTexto}
        </p>
      )}

      {mulheres.length > 0 && (
        <section aria-labelledby="t-quem" className="flex flex-col gap-6">
          <h2 id="t-quem" className="font-display text-3xl text-tinta sm:text-4xl">
            {t.quemEsta}
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {mulheres.map((m) => (
              <li key={m.codigo}>
                {/* Como nos cards da home: o cartão não sobe no hover, o nome ganha sublinhado */}
                <Link href={`/ela/${m.codigo}`} className="cartao group flex items-center gap-4 p-3 pr-5">
                  <span className="size-20 shrink-0 overflow-hidden rounded-full">
                    <Retrato nome={m.nome} saber={m.saber} fotoUrl={m.foto_url} alt="" decorativo semIcone />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display text-2xl leading-tight text-tinta decoration-urucum decoration-[3px] underline-offset-[0.18em] group-hover:underline">
                      {m.nome}
                    </span>
                    <span className="block text-base font-bold text-urucum">
                      {[nomeSaber(m.saber, lang), m.bairro].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

// Uma linha dos blocos verdes de números (Impacto e painel da guardiã): número pintado em âmbar +
// frase no mesmo peso. Com href, a linha inteira vira link e a frase ganha sublinhado no hover.
// Vai dentro de um <ul>.
export function Frase({ valor, rotulo, nota, href }: { valor: string; rotulo: string; nota?: string; href?: string }) {
  const linha = (
    <>
      <span className="font-display text-5xl leading-none tabular-nums text-ambar sm:text-6xl">{valor}</span>
      {/* Espaço para o leitor de tela dizer "2 pedidos novos", e não "2pedidos" (no flex, ele não aparece) */}{" "}
      <span className="text-xl font-bold leading-snug decoration-ambar decoration-[3px] underline-offset-[0.18em] group-hover:underline sm:text-2xl">
        {rotulo}
        {/* Seta junto da última palavra, na mesma linha de base do texto */}
        {href && <ArrowRight className="ml-2 inline size-6 align-[-0.2em]" aria-hidden />}
      </span>
    </>
  );
  return (
    <li className="flex flex-col gap-1 border-t border-creme/15 py-5 first:border-t-0 first:pt-0 last:pb-0">
      {href ? (
        <Link href={href} className="group flex flex-wrap items-baseline gap-x-4 gap-y-1 rounded-lg">
          {linha}
        </Link>
      ) : (
        <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1">{linha}</p>
      )}
      {nota && <p className="text-base text-areia">{nota}</p>}
    </li>
  );
}

export function PainelImpactoEsqueleto() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-12 sm:px-6" role="status" aria-label="Carregando">
      <div className="h-14 w-2/3 animate-pulsar rounded-lg bg-areia-escura" />
      <div className="mt-4 h-5 w-1/2 animate-pulsar rounded bg-areia-escura" />
      <div className="mt-14 h-56 animate-pulsar rounded-[1.75rem] bg-areia-escura" />
    </div>
  );
}
