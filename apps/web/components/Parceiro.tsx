"use client";

import { useEffect } from "react";
import { BedDouble } from "lucide-react";
import { registrarParceiro, useParceiro } from "@/lib/parceiro-local";
import type { Idioma } from "@/lib/tipos";
import { usePreferencias } from "./Preferencias";

// Link do QR do parceiro (/?p=hostel-ladeira, docs/PARCEIROS.md): ao abrir o site por ele, guarda o
// parceiro neste aparelho por 30 dias. Fica no layout, então vale para qualquer página de entrada.
export function CapturaParceiro() {
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("p");
    if (slug) registrarParceiro(slug);
  }, []);
  return null;
}

const TEXTOS: Record<Idioma, { indicou: string; exemplo: string }> = {
  pt: {
    indicou: "indicou o Conectaê para você. Escolha uma experiência e converse com ela aqui, no seu idioma.",
    exemplo: "Parceiro de exemplo",
  },
  en: {
    indicou: "recommended Conectaê to you. Pick an experience and talk to her right here, in your language.",
    exemplo: "Example partner",
  },
  es: {
    indicou: "te recomendó Conectaê. Elige una experiencia y conversa con ella aquí, en tu idioma.",
    exemplo: "Socio de ejemplo",
  },
};

// Faixa de boas-vindas na vitrine para quem chegou pelo QR de um hotel, hostel ou Airbnb parceiro
export function FaixaParceiro() {
  const parceiro = useParceiro();
  const { lang } = usePreferencias();
  if (!parceiro) return null;
  const t = TEXTOS[lang];
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6">
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl bg-mata-clara px-5 py-4 text-lg text-tinta">
        <BedDouble className="size-6 shrink-0 text-mata" aria-hidden />
        <span className="min-w-0 flex-1">
          <strong>{parceiro.nome}</strong> {t.indicou}
        </span>
        {parceiro.exemplo && <span className="text-base font-bold text-tinta-suave">{t.exemplo}</span>}
      </p>
    </div>
  );
}
