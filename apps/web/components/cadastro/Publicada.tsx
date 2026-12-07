"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Check, Eye, LayoutDashboard, MessageCircle } from "lucide-react";
import { BotaoOuvir } from "../BotaoOuvir";
import { Padrao, Rabisco } from "../Padroes";

// E4 · Publicada! Página no ar: ver, compartilhar no WhatsApp ou ir para o painel (E5)
export function Publicada({ codigo, nome, aviso }: { codigo: string; nome: string; aviso?: string }) {
  const titulo = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    titulo.current?.focus({ preventScroll: true });
  }, []);

  const quem = nome.trim() || "empreendedora";
  const pagina = `/ela/${encodeURIComponent(codigo)}`;
  const painel = `/guardia/painel?codigo=${encodeURIComponent(codigo)}`;
  // Esta tela só aparece depois de publicar, no navegador: dá para ler o endereço do site
  const link = `${typeof window === "undefined" ? "" : window.location.origin}${pagina}`;
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(
    `A minha história está no ar no Conectaê! Conheça e venha viver a minha experiência: ${link}`,
  )}`;
  const frase = `Sua história está no ar, ${quem}!`;
  const sub = "Em português, inglês e espanhol, com a sua voz. Turistas do mundo todo já podem te encontrar.";

  return (
    <div className="flex flex-1 flex-col gap-6">
      <section className="escuro relative overflow-hidden rounded-[1.75rem] bg-mata px-5 py-10 text-center text-creme sm:px-10">
        <Padrao variante="losangos" cor="#0c5a28" />
        <div className="relative flex flex-col items-center gap-5">
          <span className="grid size-20 place-items-center rounded-full bg-ambar text-tinta">
            <Check className="size-10" strokeWidth={2.5} aria-hidden />
          </span>
          <h1 ref={titulo} tabIndex={-1} className="text-balance font-display text-4xl leading-tight focus:outline-none sm:text-5xl">
            {frase}
            <Rabisco className="mx-auto mt-2 h-3 w-40" />
          </h1>
          <p className="max-w-md text-pretty text-lg text-areia">{sub}</p>
        </div>
      </section>

      {aviso && <p className="rounded-2xl bg-ambar-claro px-4 py-3 text-base text-tinta">{aviso}</p>}

      <div className="flex flex-col gap-3">
        <Link href={pagina} className="botao botao-mata botao-grande w-full">
          <Eye className="size-5" aria-hidden />
          Ver minha página
        </Link>
        <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="botao botao-claro botao-grande w-full">
          <MessageCircle className="size-5" aria-hidden />
          Compartilhar no WhatsApp
          <span className="sr-only"> (abre o WhatsApp)</span>
        </a>
        <Link href={painel} className="botao botao-claro botao-grande w-full">
          <LayoutDashboard className="size-5" aria-hidden />
          Ir para o meu painel
        </Link>
      </div>

      <div className="flex justify-center">
        <BotaoOuvir texto={`${frase} ${sub}`} locale="pt-BR" rotulo="Ouvir esta tela" rotuloParar="Parar" />
      </div>
    </div>
  );
}
