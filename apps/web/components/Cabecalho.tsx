"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronDown, Globe } from "lucide-react";
import { NOME_IDIOMA } from "@/lib/i18n";
import { IDIOMAS, type Idioma } from "@/lib/tipos";
import { usePreferencias } from "./Preferencias";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Image
      src="/conectae.png"
      alt="Conectaê"
      width={640}
      height={214}
      priority
      className={`h-8 w-auto sm:h-9 ${className}`}
    />
  );
}

// Idioma num dropdown: a pílula mostra só a sigla (🌐 PT ▾) e, por cima dela, fica um <select>
// nativo invisível. Assim o celular abre a lista do próprio sistema, e teclado e leitor de tela
// funcionam sem código extra. Na lista aparecem os nomes completos, cada um no seu idioma.
export function SeletorIdioma() {
  const { lang, setLang, t } = usePreferencias();
  return (
    <div className="relative inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-tinta/[0.07] pl-3 pr-2.5 text-base font-bold text-tinta transition-colors hover:bg-tinta/[0.12] has-[select:focus-visible]:outline has-[select:focus-visible]:outline-3 has-[select:focus-visible]:outline-offset-3 has-[select:focus-visible]:outline-tinta">
      <Globe className="size-5 shrink-0" aria-hidden />
      <span aria-hidden className="uppercase">
        {lang}
      </span>
      <ChevronDown className="size-4 shrink-0" aria-hidden />
      <select
        value={lang}
        onChange={(e) => setLang(e.target.value as Idioma)}
        aria-label={t.idioma}
        className="absolute inset-0 h-full w-full cursor-pointer appearance-none rounded-full opacity-0"
      >
        {IDIOMAS.map((l) => (
          <option key={l} value={l} lang={l}>
            {NOME_IDIOMA[l]}
          </option>
        ))}
      </select>
    </div>
  );
}

// Símbolo de acessibilidade da ONU (pessoa de braços abertos dentro de um círculo), no traço
// dos ícones Lucide do resto do site. Não é a cadeira de rodas: essa já marca "sem degraus".
function SimboloAcessibilidade({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="6.75" r="1.25" fill="currentColor" stroke="none" />
      <path d="M7 9.5c3.3.9 6.7.9 10 0" />
      <path d="M12 10.4v3.6" />
      <path d="m9.5 18.25 2.5-4.25 2.5 4.25" />
    </svg>
  );
}

// Aumenta todo o texto do site (html[data-fonte="grande"]); o nome do botão diz o que ele faz
export function BotaoFonte() {
  const { fonteGrande, alternarFonte, t } = usePreferencias();
  return (
    <button
      type="button"
      onClick={alternarFonte}
      aria-pressed={fonteGrande}
      aria-label={fonteGrande ? t.fonteNormal : t.fonteMaior}
      title={fonteGrande ? t.fonteNormal : t.fonteMaior}
      className={`grid size-11 shrink-0 place-items-center rounded-full transition-colors ${
        fonteGrande ? "bg-tinta text-areia" : "bg-tinta/[0.07] text-tinta hover:bg-tinta/[0.12]"
      }`}
    >
      <SimboloAcessibilidade className="size-6" />
    </button>
  );
}

export function Cabecalho() {
  const { t } = usePreferencias();
  return (
    <header className="sticky top-0 z-30 border-b border-tinta/10 bg-areia/95 backdrop-blur supports-[backdrop-filter]:bg-areia/85">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-tinta focus:px-3 focus:py-2 focus:text-areia"
      >
        {t.pularConteudo}
      </a>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" aria-label="Conectaê, início" className="shrink-0">
          <Logo />
        </Link>
        <div className="flex items-center gap-2">
          {/* No computador, os mesmos destinos da barra inferior do celular */}
          <nav aria-label={t.navegacao} className="hidden items-center lg:flex">
            {[
              ["/", t.explorar],
              ["/salvas", t.salvas],
              ["/conversas", t.conversas],
            ].map(([href, rotulo]) => (
              <Link
                key={href}
                href={href}
                className="inline-flex min-h-11 items-center rounded-full px-3 text-base font-bold text-tinta underline-offset-4 hover:underline"
              >
                {rotulo}
              </Link>
            ))}
          </nav>
          <Link
            href="/guardia"
            className="hidden min-h-11 items-center rounded-full px-3 text-base font-bold text-urucum underline-offset-4 hover:underline md:inline-flex"
          >
            {t.souAnfitria}
          </Link>
          <SeletorIdioma />
          <BotaoFonte />
        </div>
      </div>
    </header>
  );
}
