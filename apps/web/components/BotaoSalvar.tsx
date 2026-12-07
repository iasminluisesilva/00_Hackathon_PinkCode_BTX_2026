"use client";

import { Heart } from "lucide-react";
import { alternarSalva, useSalvas } from "@/lib/salvas";
import { usePreferencias } from "./Preferencias";

// ♡ salvar (T1, T3, T4). Fica por cima da ilustração: fundo creme, 44 px, estado em aria-pressed.
export function BotaoSalvar({ codigo, titulo, className = "" }: { codigo: string; titulo: string; className?: string }) {
  const { t } = usePreferencias();
  const salva = useSalvas().includes(codigo);
  return (
    <button
      type="button"
      aria-pressed={salva}
      aria-label={salva ? t.tirarDasSalvas(titulo) : t.salvar(titulo)}
      onClick={(e) => {
        // Dentro do card, o link cobre tudo: o clique no coração não abre a experiência
        e.preventDefault();
        e.stopPropagation();
        alternarSalva(codigo);
      }}
      className={`relative z-10 grid size-11 shrink-0 place-items-center rounded-full bg-creme text-urucum transition-transform active:scale-90 ${className}`}
    >
      <Heart className="size-5" fill={salva ? "currentColor" : "none"} strokeWidth={2.25} aria-hidden />
    </button>
  );
}
