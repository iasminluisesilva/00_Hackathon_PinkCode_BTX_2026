"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";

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
                className={`flex min-h-16 flex-col items-center justify-center gap-0.5 text-base leading-tight transition-colors ${
                  ativo ? "font-bold text-urucum" : "font-medium text-tinta-suave hover:text-tinta"
                }`}
              >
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
