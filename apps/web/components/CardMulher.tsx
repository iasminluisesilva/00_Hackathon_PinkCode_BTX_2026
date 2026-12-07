"use client";

import Link from "next/link";
import { AudioLines, Clock } from "lucide-react";
import { campo, formatarDuracao, formatarPreco, nomeOnde, nomeSaber } from "@/lib/i18n";
import type { ItemVitrine } from "@/lib/tipos";
import { Etiqueta, EtiquetaOnde } from "./Etiqueta";
import { usePreferencias } from "./Preferencias";
import { Retrato } from "./Retrato";

export function CardMulher({ item }: { item: ItemVitrine }) {
  const { lang, t } = usePreferencias();
  const resumo = campo(item, "resumo", lang);
  const titulo = campo(item, "titulo", lang);

  return (
    <article className="cartao group relative flex h-full flex-col overflow-hidden transition-transform duration-200 hover:-translate-y-1">
      <div className="relative aspect-[4/3]">
        <Retrato nome={item.nome} saber={item.saber} fotoUrl={item.foto_url} alt={campo(item, "foto_desc", lang) || item.nome} />
        {item.historia_audio_url && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-ambar px-3 py-0.5 text-base font-bold text-tinta">
            <AudioLines className="size-4" aria-hidden />
            {t.temVoz}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap gap-2">
          <Etiqueta tipo="saber">{nomeSaber(item.saber, lang)}</Etiqueta>
          <EtiquetaOnde onde={item.onde} texto={nomeOnde(item.onde, lang)} />
        </div>

        <div>
          <h3 className="font-display text-[1.75rem] leading-tight text-tinta">
            {/* O link cobre o card inteiro: um alvo de toque grande e um só item no leitor de tela */}
            <Link
              href={`/ela/${item.codigo}`}
              className="after:absolute after:inset-0 after:rounded-card focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-3 focus-visible:after:outline-offset-4 focus-visible:after:outline-tinta"
            >
              {item.nome}
            </Link>
          </h3>
          {item.bairro && <p className="font-bold text-urucum">{item.bairro}</p>}
        </div>

        {resumo && <p className="text-tinta-suave">&ldquo;{resumo}&rdquo;</p>}

        {/* Rodapé: a experiência em cima; embaixo, duração à esquerda e preço em texto à direita */}
        <div className="mt-auto flex flex-col gap-2 border-t border-tinta/10 pt-4">
          <p className="line-clamp-2 font-bold leading-snug text-tinta">{titulo}</p>
          <div className="flex items-end justify-between gap-3">
            {item.duracao_min ? (
              <p className="flex items-center gap-1 text-base text-tinta-suave">
                <Clock className="size-4" aria-hidden />
                {formatarDuracao(item.duracao_min)}
              </p>
            ) : (
              <span />
            )}
            {/* "por pessoa" fica embaixo, no tamanho mínimo do projeto (16 px), para o valor mandar */}
            {item.preco_pessoa != null && (
              <p className="shrink-0 text-right">
                <span className="block text-[1.75rem] font-extrabold leading-none text-tinta">
                  {formatarPreco(item.preco_pessoa, lang)}
                </span>{" "}
                <span className="mt-1 block text-base leading-tight text-tinta-suave">{t.porPessoa}</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export function CardMulherEsqueleto() {
  return (
    <div className="cartao overflow-hidden" aria-hidden>
      <div className="aspect-[4/3] animate-pulsar bg-areia-escura" />
      <div className="flex flex-col gap-3 p-5">
        <div className="flex gap-2">
          <div className="h-7 w-24 animate-pulsar rounded-full bg-areia-escura" />
          <div className="h-7 w-28 animate-pulsar rounded-full bg-areia-escura" />
        </div>
        <div className="h-8 w-2/3 animate-pulsar rounded-lg bg-areia-escura" />
        <div className="h-4 w-full animate-pulsar rounded bg-areia-escura" />
        <div className="h-4 w-4/5 animate-pulsar rounded bg-areia-escura" />
        <div className="mt-2 h-12 w-full animate-pulsar rounded-lg bg-areia-escura" />
      </div>
    </div>
  );
}
