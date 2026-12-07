"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import { UI, type Textos } from "@/lib/i18n";
import { IDIOMAS, type Idioma } from "@/lib/tipos";

// Idioma (PT/EN/ES) e tamanho do texto da turista, salvos no aparelho.
// Fica num store fora do React com useSyncExternalStore: na hidratação todo componente
// usa a versão do servidor (português) e só depois troca. Assim partes que chegam por
// streaming (vitrine, página dela) não dão erro de hidratação para quem salvou EN ou ES.
type Estado = { lang: Idioma; fonteGrande: boolean };

const SERVIDOR: Estado = { lang: "pt", fonteGrande: false };
const ouvintes = new Set<() => void>();
let estado: Estado | null = null;

function idiomaSalvo(): Idioma {
  const salvo = localStorage.getItem("idioma");
  if (salvo && (IDIOMAS as string[]).includes(salvo)) return salvo as Idioma;
  const nav = navigator.language.slice(0, 2);
  return (IDIOMAS as string[]).includes(nav) ? (nav as Idioma) : "pt";
}

function ler(): Estado {
  estado ??= { lang: idiomaSalvo(), fonteGrande: localStorage.getItem("fonte") === "grande" };
  return estado;
}

function aplicarNoDocumento(e: Estado) {
  document.documentElement.lang = e.lang === "pt" ? "pt-BR" : e.lang;
  if (e.fonteGrande) document.documentElement.dataset.fonte = "grande";
  else delete document.documentElement.dataset.fonte;
}

function mudar(p: Partial<Estado>) {
  estado = { ...ler(), ...p };
  localStorage.setItem("idioma", estado.lang);
  localStorage.setItem("fonte", estado.fonteGrande ? "grande" : "normal");
  aplicarNoDocumento(estado);
  ouvintes.forEach((f) => f());
}

function assinar(f: () => void) {
  ouvintes.add(f);
  return () => {
    ouvintes.delete(f);
  };
}

const setLang = (lang: Idioma) => mudar({ lang });
const alternarFonte = () => mudar({ fonteGrande: !ler().fonteGrande });

// Só aplica o idioma e o tamanho salvos no <html> depois de carregar
export function PreferenciasProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => aplicarNoDocumento(ler()), []);
  return children;
}

export function usePreferencias(): {
  lang: Idioma;
  t: Textos;
  setLang: (l: Idioma) => void;
  fonteGrande: boolean;
  alternarFonte: () => void;
} {
  const e = useSyncExternalStore(assinar, ler, () => SERVIDOR);
  return useMemo(
    () => ({ lang: e.lang, t: UI[e.lang] as Textos, setLang, fonteGrande: e.fonteGrande, alternarFonte }),
    [e],
  );
}
