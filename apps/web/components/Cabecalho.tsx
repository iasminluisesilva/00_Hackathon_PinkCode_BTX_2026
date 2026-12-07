"use client";

import Image from "next/image";
import Link from "next/link";
import { NOME_IDIOMA } from "@/lib/i18n";
import { IDIOMAS } from "@/lib/tipos";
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

export function SeletorIdioma() {
  const { lang, setLang, t } = usePreferencias();
  return (
    <div role="group" aria-label={t.idioma} className="flex rounded-full bg-tinta/[0.07] p-0.5">
      {IDIOMAS.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={lang === l}
          aria-label={NOME_IDIOMA[l]}
          onClick={() => setLang(l)}
          className={`min-h-11 min-w-11 rounded-full px-2 text-base font-bold uppercase transition-colors ${
            lang === l ? "bg-tinta text-areia" : "text-tinta hover:bg-tinta/[0.08]"
          }`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

export function BotaoFonte() {
  const { fonteGrande, alternarFonte, t } = usePreferencias();
  return (
    <button
      type="button"
      onClick={alternarFonte}
      aria-pressed={fonteGrande}
      aria-label={fonteGrande ? t.fonteNormal : t.fonteMaior}
      title={fonteGrande ? t.fonteNormal : t.fonteMaior}
      className={`grid size-11 shrink-0 place-items-center rounded-full text-base font-extrabold transition-colors ${
        fonteGrande ? "bg-tinta text-areia" : "bg-tinta/[0.07] text-tinta hover:bg-tinta/[0.12]"
      }`}
    >
      Aa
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
