import { Accessibility, AudioLines, EarOff, Leaf, Toilet, type LucideIcon } from "lucide-react";
import { nomeAcessibilidade } from "@/lib/i18n";
import type { Acessibilidade, Idioma } from "@/lib/tipos";

// Ícone de cada item de acessibilidade. Regra: ícone sempre acompanhado de texto.
export const ICONE_ACESSIBILIDADE: Record<Acessibilidade, LucideIcon> = {
  sem_degraus: Accessibility,
  banheiro_adaptado: Toilet,
  surdos: EarOff,
  audiodescricao: AudioLines,
  ambiente_calmo: Leaf,
};

// Selo do card (T1) e do card do mapa (T3): ícone + nome curto, pílula neutra
export function SeloAcessibilidade({ item, lang, className = "" }: { item: Acessibilidade; lang: Idioma; className?: string }) {
  const Icone = ICONE_ACESSIBILIDADE[item];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-tinta/[0.07] px-3 py-0.5 text-base font-bold leading-tight text-tinta ${className}`}
    >
      <Icone className="size-4 shrink-0" aria-hidden />
      {nomeAcessibilidade(item, lang)}
    </span>
  );
}
