"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { CalendarDays, Megaphone, Wallet, type LucideIcon } from "lucide-react";
import { MarcaAba } from "../BarraInferior";
import { Logo } from "../Cabecalho";
import { CHAVE_INTERPRETE, ID_VALIDO, rota } from "./util";

// Navegação da intérprete: Vagas · Agenda · Ganhos. Mesmo desenho da navegação da guardiã:
// no celular, barra fixa embaixo; no computador, no cabeçalho. Os links levam o ?interprete= junto.

const ITENS: { caminho: string; rotulo: string; icone: LucideIcon }[] = [
  { caminho: "/interprete/vagas", rotulo: "Vagas", icone: Megaphone },
  { caminho: "/interprete/agenda", rotulo: "Minha agenda", icone: CalendarDays },
  { caminho: "/interprete/ganhos", rotulo: "Ganhos", icone: Wallet },
];

const ROTULO_NAV = "Menu da intérprete";

function useItens() {
  const atual = usePathname();
  const v = useSearchParams().get("interprete");
  const id = v && ID_VALIDO.test(v) ? v : null;
  const dentro = atual !== "/interprete" && atual !== "/interprete/cadastro";
  const itens = ITENS.map((i) => ({ ...i, href: rota(i.caminho, id), ativo: atual.startsWith(i.caminho) }));
  return { dentro, itens, id };
}

export function CabecalhoInterprete() {
  const { dentro, itens, id } = useItens();

  // Quem abriu um link com ?interprete= continua nesse perfil ao voltar sem o id
  useEffect(() => {
    if (!id) return;
    try {
      localStorage.setItem(CHAVE_INTERPRETE, id);
    } catch {
      // navegador sem armazenamento: segue só com a URL
    }
  }, [id]);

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

export function CabecalhoInterpreteBase() {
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
                localStorage.removeItem(CHAVE_INTERPRETE);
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
export function NavInterprete() {
  const { dentro, itens } = useItens();
  if (!dentro) return null;
  return (
    <nav
      aria-label={ROTULO_NAV}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-tinta/10 bg-creme/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-3">
        {itens.map(({ href, rotulo, icone: Icone, ativo }) => (
          <li key={href} className="min-w-0">
            <Link
              href={href}
              aria-current={ativo ? "page" : undefined}
              className={`relative flex min-h-16 flex-col items-center justify-center gap-0.5 text-base leading-tight transition-colors ${
                ativo ? "font-bold text-urucum" : "font-medium text-tinta-suave hover:text-tinta"
              }`}
            >
              {ativo && <MarcaAba barra="interprete" />}
              <Icone className="size-6" strokeWidth={ativo ? 2.5 : 2} aria-hidden />
              {rotulo}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
