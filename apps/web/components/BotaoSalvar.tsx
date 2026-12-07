"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { motion } from "motion/react";
import { alternarSalva, useSalvas } from "@/lib/salvas";
import { usePreferencias } from "./Preferencias";

// ♡ salvar (T1, T3, T4). Fica por cima da ilustração: fundo creme, 44 px, estado em aria-pressed.
export function BotaoSalvar({ codigo, titulo, className = "" }: { codigo: string; titulo: string; className?: string }) {
  const { t } = usePreferencias();
  const salva = useSalvas().includes(codigo);
  // Conta os toques. Só anima depois de um toque: a lista salva chega depois da hidratação,
  // e o coração não pode pular sozinho quando a página abre.
  const [toques, setToques] = useState(0);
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
        setToques((n) => n + 1);
      }}
      className={`relative z-10 grid size-11 shrink-0 place-items-center rounded-full bg-creme text-urucum transition-transform active:scale-90 ${className}`}
    >
      {/* Salvou: o coração enche e dá um pulinho de mola. Tirou: só encolhe um pouco e volta. */}
      <motion.span
        key={toques}
        className="grid place-items-center"
        initial={toques === 0 ? false : { scale: salva ? 0.55 : 0.8 }}
        animate={{ scale: 1 }}
        transition={salva ? { type: "spring", bounce: 0.55, duration: 0.45 } : { duration: 0.18, ease: "easeOut" }}
      >
        <Heart className="size-5" fill={salva ? "currentColor" : "none"} strokeWidth={2.25} aria-hidden />
      </motion.span>
    </button>
  );
}
