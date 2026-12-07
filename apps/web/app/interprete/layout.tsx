import type { Metadata } from "next";
import { Suspense } from "react";
import { CabecalhoInterprete, CabecalhoInterpreteBase, NavInterprete } from "@/components/interprete/NavInterprete";

export const metadata: Metadata = {
  title: { default: "Área da intérprete", template: "%s · Conectaê" },
  robots: { index: false, follow: false },
};

// I0 a I4 · lado da intérprete da comunidade (RESERVA_E_INTERPRETES.md): em português, letra grande
export default function Layout({ children }: LayoutProps<"/interprete">) {
  return (
    <div lang="pt-BR" className="flex min-h-dvh flex-col text-lg">
      {/* O cabeçalho e a barra leem o ?interprete= da URL */}
      <Suspense fallback={<CabecalhoInterpreteBase />}>
        <CabecalhoInterprete />
      </Suspense>
      {children}
      <Suspense fallback={null}>
        <NavInterprete />
      </Suspense>
    </div>
  );
}
