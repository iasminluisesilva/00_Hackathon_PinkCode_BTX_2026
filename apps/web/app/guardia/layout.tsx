import type { Metadata } from "next";
import { Suspense } from "react";
import { CabecalhoGuardia, CabecalhoGuardiaBase, NavGuardia } from "@/components/guardia/NavGuardia";

export const metadata: Metadata = {
  title: { default: "Área da empreendedora", template: "%s · Conectaê" },
  robots: { index: false, follow: false },
};

// E0, E5 a E8 · lado da guardiã do saber: só em português, letra grande, uma ação por tela
export default function Layout({ children }: LayoutProps<"/guardia">) {
  return (
    <div lang="pt-BR" className="flex min-h-dvh flex-col text-lg">
      {/* O cabeçalho e a barra leem o ?codigo= da URL */}
      <Suspense fallback={<CabecalhoGuardiaBase />}>
        <CabecalhoGuardia />
      </Suspense>
      {children}
      <Suspense fallback={null}>
        <NavGuardia />
      </Suspense>
    </div>
  );
}
