"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { ChevronRight } from "lucide-react";
import { TEXTOS, idiomaDoCampo, quando } from "@/components/experiencia/textos";
import { Etiqueta } from "@/components/Etiqueta";
import { Rabisco } from "@/components/Padroes";
import { usePreferencias } from "@/components/Preferencias";
import { Retrato } from "@/components/Retrato";
import { useConversasLocais } from "@/lib/conversas-locais";
import { VITRINE_DEMO } from "@/lib/demo";
import { LOCALE, campo } from "@/lib/i18n";
import type { ItemVitrine, Saber } from "@/lib/tipos";

// A conversa de exemplo (seed): Sofía conversa com a Dona Cida
const CODIGO_EXEMPLO = "012";

const nada = () => () => {};
function useNoNavegador() {
  return useSyncExternalStore(
    nada,
    () => true,
    () => false,
  );
}

// T6 · Conversas: título da página (fora do Suspense)
export function TopoConversas() {
  const { lang, t } = usePreferencias();
  return (
    <header className="flex flex-col gap-2">
      <h1 className="font-display text-4xl leading-[1.05] text-tinta sm:text-5xl">
        {t.conversas}
        <Rabisco className="mt-1 h-3 w-32" cor="#a12104" />
      </h1>
      <p className="text-lg text-tinta-suave">{TEXTOS[lang].conversasSub}</p>
    </header>
  );
}

// Lista das conversas guardadas neste aparelho (lib/conversas-locais.ts) e, sempre no fim,
// a de exemplo. A vitrine (do servidor) completa ilustração e título no idioma da turista.
export function ListaConversas({ itens }: { itens: ItemVitrine[] }) {
  const { lang } = usePreferencias();
  const T = TEXTOS[lang];
  const conversas = useConversasLocais();
  const noNavegador = useNoNavegador();
  const porCodigo = (codigo: string) => itens.find((i) => i.codigo === codigo);
  const exemplo = porCodigo(CODIGO_EXEMPLO) ?? VITRINE_DEMO.find((i) => i.codigo === CODIGO_EXEMPLO)!;

  return (
    <div className="flex flex-col gap-4">
      {noNavegador && conversas.length === 0 && <p className="text-lg text-tinta">{T.conversasVazio}</p>}
      <ul role="list" className="cartao flex flex-col overflow-hidden">
        {conversas.map((c) => {
          const item = porCodigo(c.codigo);
          return (
            <Linha
              key={c.pedidoId}
              href={`/conversa?pedido=${encodeURIComponent(c.pedidoId)}`}
              nome={c.nomeDela}
              saber={item?.saber ?? c.saber ?? "historias"}
              fotoUrl={item?.foto_url ?? null}
              titulo={item ? campo(item, "titulo", lang) : (c.titulos?.[lang] ?? c.titulo)}
              langTitulo={item ? idiomaDoCampo(item, "titulo", lang) : c.titulos?.[lang] ? LOCALE[lang] : "pt-BR"}
              fim={
                <time dateTime={c.atualizadoEm} className="shrink-0 text-base text-tinta-suave">
                  {quando(c.atualizadoEm, lang)}
                </time>
              }
            />
          );
        })}
        <Linha
          href="/conversa"
          nome={exemplo.nome}
          saber={exemplo.saber}
          fotoUrl={exemplo.foto_url}
          titulo={campo(exemplo, "titulo", lang)}
          langTitulo={idiomaDoCampo(exemplo, "titulo", lang)}
          fim={<Etiqueta className="shrink-0">{T.exemplo}</Etiqueta>}
        />
      </ul>
    </div>
  );
}

function Linha({
  href,
  nome,
  saber,
  fotoUrl,
  titulo,
  langTitulo,
  fim,
}: {
  href: string;
  nome: string;
  saber: Saber;
  fotoUrl: string | null;
  titulo: string;
  langTitulo: string;
  fim: React.ReactNode;
}) {
  return (
    <li className="border-b border-tinta/10 last:border-b-0">
      <Link
        href={href}
        className="flex min-h-20 items-center gap-4 px-4 py-3 transition-colors hover:bg-tinta/[0.04] focus-visible:outline-offset-[-3px] sm:px-5"
      >
        <span className="size-14 shrink-0 overflow-hidden rounded-full">
          <Retrato nome={nome} saber={saber} fotoUrl={fotoUrl} alt="" decorativo semIcone />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-lg font-extrabold leading-snug text-tinta">{nome}</span>
          <span lang={langTitulo} className="truncate text-tinta-suave">
            {titulo}
          </span>
        </span>
        {fim}
        <ChevronRight className="size-5 shrink-0 text-tinta-suave" aria-hidden />
      </Link>
    </li>
  );
}

export function ListaConversasEsqueleto() {
  return (
    <div className="cartao flex flex-col overflow-hidden" role="status" aria-label="Carregando">
      {[0, 1].map((i) => (
        <div key={i} className="flex min-h-20 items-center gap-4 border-b border-tinta/10 px-4 py-3 last:border-b-0 sm:px-5">
          <div className="size-14 shrink-0 animate-pulsar rounded-full bg-areia-escura" />
          <div className="flex flex-1 flex-col gap-2">
            <div className="h-5 w-1/3 animate-pulsar rounded bg-areia-escura" />
            <div className="h-4 w-2/3 animate-pulsar rounded bg-areia-escura" />
          </div>
        </div>
      ))}
    </div>
  );
}
