"use client";

import { createElement, useEffect, useState } from "react";
import autoAnimate from "@formkit/auto-animate";

type Props = {
  /** Tag do contêiner: os filhos diretos dele é que animam. */
  como?: "ul" | "section" | "div";
  className?: string;
  "aria-label"?: string;
  children: React.ReactNode;
};

// Contêiner cujos filhos entram com um fade curto, um depois do outro (troca de aba, item novo).
// Os que saem somem na hora: com a aba trocando, o conteúdo velho e o novo não se sobrepõem.
// O que já está lá quando a página abre não anima.
// Quem pede menos movimento no sistema não vê animação (o AutoAnimate respeita sozinho).
export function ListaAnimada({ como = "ul", children, ...resto }: Props) {
  const [pai, setPai] = useState<HTMLElement | null>(null);

  // Chamado direto, e não pelo useAutoAnimate: o hook pronto se desliga quando o React
  // desmonta e remonta o componente (Strict Mode, telas guardadas em segundo plano).
  useEffect(() => {
    if (!pai) return;
    const controle = autoAnimate(pai, {
      duration: 220,
      easing: "ease-out",
      stagger: 40,
      animations: { remove: false },
    });
    return () => controle.destroy?.();
  }, [pai]);

  return createElement(como, { ref: setPai, ...resto }, children);
}
