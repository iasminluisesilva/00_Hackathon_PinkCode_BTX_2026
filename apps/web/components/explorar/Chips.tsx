"use client";

import { nomeSaber } from "@/lib/i18n";
import { SABERES, type Idioma, type Saber } from "@/lib/tipos";
import { ICONE_SABER } from "../Retrato";

// Chip alternável (saber, "Acessível"): ativo em tinta, inativo no véu de tinta. Estado em aria-pressed.
export function Chip({
  ativo,
  onClick,
  children,
}: {
  ativo: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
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

// Todos + os 6 saberes, seleção única (T1, T2, T3). Tocar no saber já escolhido volta para "Todos".
// Com `rolagem`, vira uma faixa com rolagem lateral no celular; sem, quebra linha (painel de filtros).
export function ChipsSaber({
  valor,
  aoMudar,
  lang,
  todos,
  rotulo,
  rolagem = false,
}: {
  valor: Saber | null;
  aoMudar: (s: Saber | null) => void;
  lang: Idioma;
  todos: string;
  rotulo?: string; // sem rótulo quando já está dentro de um fieldset com legend
  rolagem?: boolean;
}) {
  return (
    <div
      {...(rotulo ? { role: "group", "aria-label": rotulo } : {})}
      className={
        rolagem
          ? "-mx-4 flex gap-2 overflow-x-auto px-4 py-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:py-0"
          : "flex flex-wrap gap-2"
      }
    >
      <Chip ativo={valor === null} onClick={() => aoMudar(null)}>
        {todos}
      </Chip>
      {SABERES.map((s) => {
        const Icone = ICONE_SABER[s];
        return (
          <Chip key={s} ativo={valor === s} onClick={() => aoMudar(valor === s ? null : s)}>
            <Icone className="size-4" aria-hidden />
            {nomeSaber(s, lang)}
          </Chip>
        );
      })}
    </div>
  );
}
