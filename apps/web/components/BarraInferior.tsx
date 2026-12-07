"use client";

import { useLayoutEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import { animate, useReducedMotionConfig } from "motion/react";

export type ItemBarra = { href: string; rotulo: string; icone: LucideIcon; lang?: string };

// Barra inferior do celular (turista: Explorar · Salvas · Conversas; guardiã: Início · Pedidos ·
// Experiências · Perfil). No computador some: os mesmos links ficam no cabeçalho.
// Quem usa precisa de espaço embaixo (pb-24 lg:pb-0) para o conteúdo não ficar atrás dela.
export function BarraInferior({ itens, rotulo }: { itens: ItemBarra[]; rotulo: string }) {
  const atual = usePathname();
  return (
    <nav
      aria-label={rotulo}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-tinta/10 bg-creme/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      <ul className="mx-auto flex max-w-xl">
        {itens.map(({ href, rotulo, icone: Icone, lang }) => {
          const ativo = href === "/" ? atual === "/" : atual.startsWith(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                lang={lang}
                aria-current={ativo ? "page" : undefined}
                className={`relative flex min-h-16 flex-col items-center justify-center gap-0.5 text-base leading-tight transition-colors ${
                  ativo ? "font-bold text-urucum" : "font-medium text-tinta-suave hover:text-tinta"
                }`}
              >
                {ativo && <MarcaAba barra="turista" />}
                <Icone className="size-6" strokeWidth={ativo ? 2.5 : 2} aria-hidden />
                {rotulo}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

// Onde estava o centro da aba atual de cada barra, na tela (px). Fica fora do React porque a barra
// da turista é montada de novo a cada página: assim a marca nova sabe de onde vir.
const ultimaPosicao = new Map<string, number>();

// Tracinho urucum no topo da aba atual. Ao trocar de aba, desliza da aba anterior até a nova.
// Enfeite: quem lê a tela já sabe a aba atual pelo aria-current.
export function MarcaAba({ barra }: { barra: string }) {
  const marca = useRef<HTMLSpanElement>(null);
  const semMovimento = useReducedMotionConfig();

  // Antes da pintura, para a marca não aparecer um quadro na posição final antes de deslizar
  useLayoutEffect(() => {
    const el = marca.current;
    const aba = el?.parentElement;
    if (!el || !aba) return;
    // Mede a aba, não a marca: a marca pode estar no meio do deslize e mentir a posição
    const caixa = aba.getBoundingClientRect();
    if (caixa.width === 0) return; // barra escondida (computador)
    const centro = caixa.left + caixa.width / 2;
    const antes = ultimaPosicao.get(barra);
    ultimaPosicao.set(barra, centro);
    if (semMovimento || antes === undefined || Math.abs(antes - centro) < 1) return;
    // "transform" inteiro (e não x) para o Motion entregar ao navegador: roda fora da thread do JS
    animate(
      el,
      { transform: [`translateX(${antes - centro}px)`, "translateX(0px)"] },
      { type: "spring", bounce: 0.15, duration: 0.45 },
    );
  }, [barra, semMovimento]);

  return (
    <span
      ref={marca}
      aria-hidden
      className="absolute inset-x-0 top-0 mx-auto h-1 w-10 rounded-b-full bg-urucum"
    />
  );
}
