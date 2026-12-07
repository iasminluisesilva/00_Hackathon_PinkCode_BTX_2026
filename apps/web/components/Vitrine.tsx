"use client";

import { useMemo, useState } from "react";
import { nomeSaber } from "@/lib/i18n";
import { SABERES, type ItemVitrine, type Saber } from "@/lib/tipos";
import { CardMulher, CardMulherEsqueleto } from "./CardMulher";
import { Rabisco, Sol } from "./Padroes";
import { usePreferencias } from "./Preferencias";
import { ICONE_SABER } from "./Retrato";

export function Vitrine({ itens, demo }: { itens: ItemVitrine[]; demo: boolean }) {
  const { lang, t } = usePreferencias();
  const [filtro, setFiltro] = useState<Saber | null>(null);

  // Só mostra no filtro os saberes que têm alguém publicado
  const saberes = useMemo(() => SABERES.filter((s) => itens.some((i) => i.saber === s)), [itens]);
  const visiveis = filtro ? itens.filter((i) => i.saber === filtro) : itens;

  return (
    <section aria-labelledby="titulo-vitrine" className="flex flex-col gap-7">
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="titulo-vitrine" className="relative font-display text-4xl leading-tight text-tinta sm:text-5xl">
            <Sol className="absolute -left-3 -top-6 -z-10 size-14 opacity-80" />
            {t.vitrineTitulo}
            <Rabisco className="mt-1 h-3 w-2/3" cor="#a12104" />
          </h2>
          <p className="rounded-full bg-tinta/[0.07] px-3 py-0.5 text-base font-bold" aria-live="polite">
            {t.mulheres(visiveis.length)}
          </p>
        </div>

        {saberes.length > 1 && (
          <div role="group" aria-label={t.filtro} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 pt-1 sm:mx-0 sm:flex-wrap sm:px-0">
            <Chip ativo={filtro === null} onClick={() => setFiltro(null)}>
              {t.todos}
            </Chip>
            {saberes.map((s) => {
              const Icone = ICONE_SABER[s];
              return (
                <Chip key={s} ativo={filtro === s} onClick={() => setFiltro(filtro === s ? null : s)}>
                  <Icone className="size-4" aria-hidden />
                  {nomeSaber(s, lang)}
                </Chip>
              );
            })}
          </div>
        )}
      </div>

      {visiveis.length === 0 ? (
        <div className="cartao flex flex-col items-center gap-4 px-6 py-12 text-center">
          <p className="font-display text-2xl text-tinta">{t.vazio}</p>
          {filtro && (
            <button type="button" onClick={() => setFiltro(null)} className="botao botao-urucum">
              {t.verTodos}
            </button>
          )}
        </div>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visiveis.map((item) => (
            <li key={item.experiencia_id}>
              <CardMulher item={item} />
            </li>
          ))}
        </ul>
      )}

      {demo && <p className="text-center text-base text-tinta-suave">{t.exemplo}</p>}
    </section>
  );
}

function Chip({ ativo, onClick, children }: { ativo: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={ativo}
      onClick={onClick}
      className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-base font-bold transition-colors ${
        ativo ? "bg-tinta text-areia" : "bg-tinta/[0.07] text-tinta hover:bg-tinta/[0.12]"
      }`}
    >
      {children}
    </button>
  );
}

export function VitrineEsqueleto() {
  return (
    <div className="flex flex-col gap-7" role="status" aria-label="Carregando">
      <div className="h-12 w-64 animate-pulsar rounded-lg bg-areia-escura" />
      <div className="flex gap-2">
        {[80, 110, 96, 120].map((w) => (
          <div key={w} className="h-11 animate-pulsar rounded-full bg-areia-escura" style={{ width: w }} />
        ))}
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <CardMulherEsqueleto />
        <CardMulherEsqueleto />
        <CardMulherEsqueleto />
      </div>
    </div>
  );
}
