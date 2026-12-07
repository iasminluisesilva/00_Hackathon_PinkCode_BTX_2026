"use client";

import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

// Painel que sobe de baixo no celular e abre no centro no computador (T2 Filtros, T5 Pedido).
// Usa <dialog> nativo: prende o foco, fecha no Esc e devolve o foco ao botão que abriu.
export function Folha({
  aberta,
  aoFechar,
  titulo,
  rotuloFechar,
  rodape,
  children,
  lang,
}: {
  aberta: boolean;
  aoFechar: () => void;
  titulo: string;
  rotuloFechar: string;
  rodape?: React.ReactNode;
  children: React.ReactNode;
  lang?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const idTitulo = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (aberta && !d.open) d.showModal();
    if (!aberta && d.open) d.close();
  }, [aberta]);

  // Com cacheComponents, o Next guarda a página anterior escondida em vez de desmontar. Um <dialog>
  // aberto com showModal() continuaria por cima de tudo e travaria os cliques na página nova.
  useEffect(() => {
    const d = ref.current;
    return () => {
      if (d?.open) d.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      lang={lang}
      aria-labelledby={idTitulo}
      onClose={aoFechar}
      // Toque no fundo escuro fecha
      onClick={(e) => {
        if (e.target === ref.current) aoFechar();
      }}
      className="folha"
    >
      <div className="flex max-h-[inherit] flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-tinta/10 px-5 py-3 sm:px-6">
          <h2 id={idTitulo} className="font-display text-2xl leading-tight text-tinta">
            {titulo}
          </h2>
          <button
            type="button"
            onClick={aoFechar}
            aria-label={rotuloFechar}
            className="grid size-11 shrink-0 place-items-center rounded-full bg-tinta/[0.07] text-tinta hover:bg-tinta/[0.12]"
          >
            <X className="size-5" aria-hidden />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
        {rodape && (
          <footer className="border-t border-tinta/10 bg-creme px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 sm:px-6">
            {rodape}
          </footer>
        )}
      </div>
    </dialog>
  );
}
