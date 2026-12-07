"use client";

import Link from "next/link";
import { LOCALE, formatarPreco, nomeSaber } from "@/lib/i18n";
import type { Idioma, ItemVitrine } from "@/lib/tipos";
import type { Impacto } from "@/lib/impacto";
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

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-14 px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
      <header className="flex max-w-3xl flex-col gap-4">
        <p className="w-fit rounded-full bg-ambar px-4 py-1.5 text-base font-extrabold text-tinta">
          {t.impacto}
        </p>
        <h1 className="text-balance font-display text-4xl leading-[1.05] text-tinta sm:text-6xl">{t.impactoTitulo}</h1>
        <Rabisco className="h-3 w-48" cor="#a12104" />
        <p className="text-pretty text-lg text-tinta-suave sm:text-xl">{t.impactoSub}</p>
      </header>

      {numeros ? (
        <ul className={`grid gap-6 ${pct === null ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
          <BlocoNumero
            valor={n(numeros.historias_registradas)}
            rotulo={t.historiasRegistradas}
            classe="escuro bg-urucum text-creme"
            padrao={<Padrao variante="pintas" cor="#b5300d" />}
          />
          <BlocoNumero
            valor={n(numeros.mulheres_ativas)}
            rotulo={t.mulheresAtivas}
            classe="escuro bg-mata text-creme"
            padrao={<Padrao variante="losangos" cor="#0c5a28" />}
          />
          <BlocoNumero
            valor={formatarPreco(numeros.renda_gerada, lang)}
            rotulo={t.rendaGerada}
            nota={t.rendaNota}
            classe="bg-ambar text-tinta"
            padrao={<Padrao variante="pontos" cor="#e9a02a" />}
          />
          {pct !== null && (
            <BlocoNumero
              valor={new Intl.NumberFormat(LOCALE[lang], { style: "percent" }).format(pct / 100)}
              rotulo={EMPREENDEDORAS[lang].rotulo}
              nota={EMPREENDEDORAS[lang].nota}
              classe="escuro bg-tinta text-areia"
              padrao={<Padrao variante="triangulos" cor="#1f3038" />}
            />
          )}
        </ul>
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
                <Link
                  href={`/ela/${m.codigo}`}
                  className="cartao flex items-center gap-4 p-3 pr-5 transition-transform hover:-translate-y-0.5"
                >
                  <span className="size-20 shrink-0 overflow-hidden rounded-full">
                    <Retrato nome={m.nome} saber={m.saber} fotoUrl={m.foto_url} alt="" decorativo semIcone />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display text-2xl leading-tight text-tinta">{m.nome}</span>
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

// Bloco de número grande com textura (impacto e painel da guardiã). Vai dentro de um <ul>.
export function BlocoNumero({
  valor,
  rotulo,
  nota,
  classe,
  padrao,
  classeValor = "text-6xl sm:text-5xl lg:text-6xl",
}: {
  valor: string;
  rotulo: string;
  nota?: string;
  classe: string;
  padrao: React.ReactNode;
  classeValor?: string;
}) {
  return (
    <li className={`relative overflow-hidden rounded-card p-6 ${classe}`}>
      {padrao}
      <div className="relative flex flex-col gap-2">
        <p className={`font-display leading-none tabular-nums ${classeValor}`}>{valor}</p>
        <p className="text-lg font-bold leading-snug">{rotulo}</p>
        {nota && <p className="text-base font-medium">{nota}</p>}
      </div>
    </li>
  );
}

export function PainelImpactoEsqueleto() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-12 sm:px-6" role="status" aria-label="Carregando">
      <div className="h-14 w-2/3 animate-pulsar rounded-lg bg-areia-escura" />
      <div className="mt-4 h-5 w-1/2 animate-pulsar rounded bg-areia-escura" />
      <div className="mt-14 grid gap-6 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-44 animate-pulsar rounded-card bg-areia-escura" />
        ))}
      </div>
    </div>
  );
}
