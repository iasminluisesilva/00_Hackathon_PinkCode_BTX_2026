"use client";

import { nomeSaber } from "@/lib/i18n";
import { SABERES, type Idioma, type Saber } from "@/lib/tipos";
import { Rabisco } from "../Padroes";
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
// Com `rolagem` (home): só as palavras numa linha, sem pílula nem ícone; a ativa fica em tinta com o
// rabisco de pincel embaixo (o mesmo dos títulos). No celular, a linha rola de lado.
// Sem `rolagem` (painel de filtros): as pílulas, que quebram linha.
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
  const grupo = rotulo ? { role: "group", "aria-label": rotulo } : {};
  if (rolagem) {
    return (
      <div {...grupo} className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0">
        <div className="flex w-max gap-x-6 sm:w-auto sm:flex-wrap sm:gap-x-7">
          <AbaSaber ativo={valor === null} onClick={() => aoMudar(null)}>
            {todos}
          </AbaSaber>
          {SABERES.map((s) => (
            <AbaSaber key={s} ativo={valor === s} onClick={() => aoMudar(valor === s ? null : s)}>
              {nomeSaber(s, lang)}
            </AbaSaber>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div {...grupo} className="flex flex-wrap gap-2">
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

// Uma palavra da linha de saberes. A cor muda junto com o rabisco: o estado não depende só da cor.
function AbaSaber({ ativo, onClick, children }: { ativo: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={ativo}
      onClick={onClick}
      className={`relative inline-flex min-h-12 shrink-0 items-center whitespace-nowrap text-lg font-bold transition-colors ${
        ativo ? "text-tinta" : "text-tinta-suave hover:text-tinta"
      }`}
    >
      {children}
      {ativo && <Rabisco className="absolute inset-x-0 bottom-0.5 h-2.5 w-full" cor="#a12104" />}
    </button>
  );
}
