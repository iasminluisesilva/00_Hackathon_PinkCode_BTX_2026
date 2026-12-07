"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { Compass, Heart } from "lucide-react";
import { BotaoSalvar } from "@/components/BotaoSalvar";
import { TEXTOS, idiomaDoCampo } from "@/components/experiencia/textos";
import { Rabisco } from "@/components/Padroes";
import { usePreferencias } from "@/components/Preferencias";
import { Retrato } from "@/components/Retrato";
import { campo, formatarPreco } from "@/lib/i18n";
import { useSalvas } from "@/lib/salvas";
import type { ItemVitrine } from "@/lib/tipos";

// true só no navegador, depois da hidratação (as salvas vivem no localStorage)
const nada = () => () => {};
function useNoNavegador() {
  return useSyncExternalStore(
    nada,
    () => true,
    () => false,
  );
}

// T7 · Salvas: título da página (fora do Suspense, aparece já no primeiro HTML)
export function TopoSalvas() {
  const { lang, t } = usePreferencias();
  return (
    <header className="flex flex-col gap-2">
      <h1 className="font-display text-4xl leading-[1.05] text-tinta sm:text-5xl">
        {t.salvas}
        <Rabisco className="mt-1 h-3 w-32" cor="#a12104" />
      </h1>
      <p className="text-lg text-tinta-suave">{TEXTOS[lang].salvasSub}</p>
    </header>
  );
}

// Lista das experiências marcadas com ♡ (a vitrine vem do servidor; o filtro é feito aqui)
export function ListaSalvas({ itens }: { itens: ItemVitrine[] }) {
  const { lang } = usePreferencias();
  const T = TEXTOS[lang];
  const salvas = useSalvas();
  const noNavegador = useNoNavegador();

  // Quem sai das salvas continua na tela, com o ♡ vazio, até sair da página:
  // dá para desfazer o toque e o foco do teclado não some junto com o card.
  const [mostradas, setMostradas] = useState<string[]>([]);
  const novas = salvas.filter((c) => !mostradas.includes(c));
  if (novas.length > 0) setMostradas([...novas, ...mostradas]);

  if (!noNavegador) return <ListaSalvasEsqueleto />;

  const lista = mostradas
    .map((codigo) => itens.find((i) => i.codigo === codigo))
    .filter((i): i is ItemVitrine => Boolean(i));

  if (lista.length === 0) {
    return (
      <div className="cartao flex flex-col items-center gap-5 px-6 py-12 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-urucum-claro text-urucum">
          <Heart className="size-8" strokeWidth={2.25} aria-hidden />
        </span>
        <p className="max-w-sm text-balance text-xl font-medium text-tinta">{T.salvasVazio}</p>
        <Link href="/" className="botao botao-mata">
          <Compass className="size-5" aria-hidden />
          {T.explorarExperiencias}
        </Link>
      </div>
    );
  }

  // grid-cols-1 (e não a coluna automática): a coluna não pode esticar até o texto mais largo
  // do card, senão o card passa da tela no celular
  return (
    <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {lista.map((item) => (
        <li key={item.codigo}>
          <CardSalva item={item} />
        </li>
      ))}
    </ul>
  );
}

// Card compacto: miniatura, título, nome · bairro, preço e ♡
function CardSalva({ item }: { item: ItemVitrine }) {
  const { lang, t } = usePreferencias();
  const titulo = campo(item, "titulo", lang);
  const preco = formatarPreco(item.preco_pessoa, lang);
  return (
    <article className="cartao relative flex h-full items-center gap-4 p-3 pr-4">
      <div className="relative shrink-0">
        <div className="size-24 overflow-hidden rounded-2xl sm:size-28">
          <Retrato
            nome={item.nome}
            saber={item.saber}
            fotoUrl={item.foto_url}
            alt={campo(item, "foto_desc", lang) || item.nome}
            semIcone
          />
        </div>
        {/* ♡ no canto da miniatura, como no card do Explorar: o texto fica com a largura toda.
            Sai um pouco para fora, para cobrir o fundo da ilustração e não o rosto. */}
        <div className="absolute -right-2 -top-2 z-10">
          <BotaoSalvar codigo={item.codigo} titulo={titulo} />
        </div>
      </div>
      {/* Com o texto aumentado num celular estreito, palavra que não cabe sozinha na linha quebra em vez de ser cortada */}
      <div className="flex min-w-0 flex-1 flex-col gap-1 self-stretch py-1 wrap-break-word">
        <h2 lang={idiomaDoCampo(item, "titulo", lang)} className="line-clamp-2 font-display text-2xl leading-tight text-tinta">
          {/* O link cobre o card inteiro: um alvo grande e um só item no leitor de tela */}
          <Link
            href={`/ela/${item.codigo}`}
            className="after:absolute after:inset-0 after:rounded-card focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-3 focus-visible:after:outline-offset-4 focus-visible:after:outline-tinta"
          >
            {titulo}
          </Link>
        </h2>
        {/* Quebra linha em vez de cortar: no celular o espaço é curto e o bairro sumiria */}
        <p className="font-bold leading-snug text-urucum">
          {item.nome}
          {item.bairro && ` · ${item.bairro}`}
        </p>
        {preco && (
          <p className="mt-auto">
            <span className="text-xl font-extrabold text-tinta">{preco}</span>{" "}
            <span className="text-base text-tinta-suave">{t.porPessoa}</span>
          </p>
        )}
      </div>
    </article>
  );
}

export function ListaSalvasEsqueleto() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3" role="status" aria-label="Carregando">
      {[0, 1, 2].map((i) => (
        <div key={i} className="cartao flex items-center gap-4 p-3">
          <div className="size-24 shrink-0 animate-pulsar rounded-2xl bg-areia-escura sm:size-28" />
          <div className="flex flex-1 flex-col gap-2">
            <div className="h-7 w-3/4 animate-pulsar rounded-lg bg-areia-escura" />
            <div className="h-5 w-1/2 animate-pulsar rounded bg-areia-escura" />
            <div className="h-6 w-1/3 animate-pulsar rounded bg-areia-escura" />
          </div>
        </div>
      ))}
    </div>
  );
}
