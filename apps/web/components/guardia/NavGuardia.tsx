"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { House, Inbox, LayoutList, UserRound, Wallet, type LucideIcon } from "lucide-react";
import { MarcaAba } from "../BarraInferior";
import { Logo } from "../Cabecalho";
import { CHAVE_GUARDIA, CODIGO_VALIDO, rota } from "./util";

// Navegação da guardiã: Início · Pedidos · Experiências · Ganhos · Perfil.
// No celular, barra fixa embaixo (mesmo visual da BarraInferior); no computador, no cabeçalho.
// Os links levam o ?codigo= junto. A BarraInferior compara o pathname com o href inteiro, então
// com "?codigo=" no href ela não marcaria a aba atual: por isso a barra é montada aqui.

const ITENS: { caminho: string; rotulo: string; icone: LucideIcon }[] = [
  { caminho: "/guardia/painel", rotulo: "Início", icone: House },
  { caminho: "/guardia/pedidos", rotulo: "Pedidos", icone: Inbox },
  { caminho: "/guardia/experiencias", rotulo: "Experiências", icone: LayoutList },
  { caminho: "/guardia/ganhos", rotulo: "Ganhos", icone: Wallet },
  { caminho: "/guardia/perfil", rotulo: "Perfil", icone: UserRound },
];

const ROTULO_NAV = "Menu da empreendedora";

function useCodigo(): string | null {
  const c = useSearchParams().get("codigo");
  return c && CODIGO_VALIDO.test(c) ? c : null;
}

function useItens() {
  const atual = usePathname();
  const codigo = useCodigo();
  const dentro = atual !== "/guardia";
  const itens = ITENS.map((i) => ({ ...i, href: rota(i.caminho, codigo), ativo: atual.startsWith(i.caminho) }));
  return { dentro, itens, codigo };
}

// Cabeçalho das telas dela, como o do cadastro: logo + Sair (sem seletor de idioma)
export function CabecalhoGuardia() {
  const { dentro, itens, codigo } = useItens();

  // Quem abriu um link com ?codigo= continua nesse perfil ao voltar sem o código
  useEffect(() => {
    if (codigo) {
      try {
        localStorage.setItem(CHAVE_GUARDIA, codigo);
      } catch {
        // navegador sem armazenamento: segue só com a URL
      }
    }
  }, [codigo]);

  return (
    <Moldura>
      {dentro && (
        <nav aria-label={ROTULO_NAV} className="hidden items-center lg:flex">
          {itens.map(({ href, rotulo, ativo }) => (
            <Link
              key={href}
              href={href}
              aria-current={ativo ? "page" : undefined}
              className={`inline-flex min-h-11 items-center rounded-full px-3 text-base font-bold underline-offset-4 hover:underline ${
                ativo ? "bg-tinta/[0.07] text-tinta" : "text-tinta-suave"
              }`}
            >
              {rotulo}
            </Link>
          ))}
        </nav>
      )}
    </Moldura>
  );
}

// Versão sem links (enquanto a URL não chega, no Suspense)
export function CabecalhoGuardiaBase() {
  return <Moldura />;
}

function Moldura({ children }: { children?: React.ReactNode }) {
  return (
    <header className="border-b border-tinta/10">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-tinta focus:px-3 focus:py-2 focus:text-areia"
      >
        Pular para o conteúdo
      </a>
      <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" aria-label="Conectaê, início" className="shrink-0">
          <Logo />
        </Link>
        <div className="flex items-center gap-1">
          {children}
          <Link
            href="/"
            onClick={() => {
              try {
                localStorage.removeItem(CHAVE_GUARDIA);
              } catch {
                // nada guardado
              }
            }}
            className="inline-flex min-h-11 items-center rounded-full px-3 text-base font-bold text-urucum hover:underline"
          >
            Sair
          </Link>
        </div>
      </div>
    </header>
  );
}

// Barra inferior do celular
export function NavGuardia() {
  const { dentro, itens } = useItens();
  if (!dentro) return null;
  return (
    <nav
      aria-label={ROTULO_NAV}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-tinta/10 bg-creme/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      {/* Cinco abas num celular de 360 px: cada aba parte do tamanho do rótulo e divide a sobra
          ("Experiências" é a palavra mais longa). Abaixo de 380 px o rótulo cai para 15 px para não colar */}
      <ul className="mx-auto flex max-w-xl px-1">
        {itens.map(({ href, rotulo, icone: Icone, ativo }) => (
          <li key={href} className="min-w-0 flex-auto">
            <Link
              href={href}
              aria-current={ativo ? "page" : undefined}
              className={`relative flex min-h-16 flex-col items-center justify-center gap-0.5 px-0.5 text-[15px] leading-tight transition-colors min-[380px]:text-base ${
                ativo ? "font-bold text-urucum" : "font-medium text-tinta-suave hover:text-tinta"
              }`}
            >
              {ativo && <MarcaAba barra="guardia" />}
              <Icone className="size-6" strokeWidth={ativo ? 2.5 : 2} aria-hidden />
              {rotulo}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
