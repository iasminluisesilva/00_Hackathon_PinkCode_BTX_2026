"use client";

import Link from "next/link";
import { ArrowLeft, Clock, MapPin, MessageCircle, Users, Wallet } from "lucide-react";
import { LOCALE, campo, formatarDuracao, formatarPreco, nomeOnde, nomeSaber, type Textos } from "@/lib/i18n";
import type { Idioma, ItemVitrine } from "@/lib/tipos";
import { BotaoOuvir } from "./BotaoOuvir";
import { Etiqueta, EtiquetaOnde } from "./Etiqueta";
import { Padrao, Rabisco } from "./Padroes";
import { PlayerHistoria } from "./PlayerHistoria";
import { usePreferencias } from "./Preferencias";
import { Retrato } from "./Retrato";

// Idioma em que o texto realmente está (se faltar a tradução, cai no português)
function idiomaDoTexto(item: ItemVitrine, nome: "historia" | "descricao", lang: Idioma): string {
  return item[`${nome}_${lang}` as keyof ItemVitrine] ? LOCALE[lang] : "pt-BR";
}

export function linkWhatsapp(numero: string, mensagem: string) {
  return `https://wa.me/${numero.replace(/\D/g, "")}?text=${encodeURIComponent(mensagem)}`;
}

// T2 · Página dela
export function PaginaDela({ item, numero }: { item: ItemVitrine; numero: string }) {
  const { lang, t } = usePreferencias();
  const titulo = campo(item, "titulo", lang);
  const historia = campo(item, "historia", lang);
  const descricao = campo(item, "descricao", lang);
  const resumo = campo(item, "resumo", lang);
  const preco = formatarPreco(item.preco_pessoa, lang);
  const duracao = formatarDuracao(item.duracao_min);
  const onde = nomeOnde(item.onde, lang);

  const leitura = [
    `${item.nome}${item.bairro ? `, ${item.bairro}` : ""}. ${nomeSaber(item.saber, lang)}.`,
    resumo,
    `${t.historiaDela}: ${historia}`,
    `${t.aExperiencia}: ${titulo}. ${descricao}`,
    duracao && `${t.duracao}: ${duracao}.`,
    item.max_pessoas && `${t.pessoas}: ${t.ate(item.max_pessoas)}.`,
    preco && `${t.preco}: ${preco} ${t.porPessoa}.`,
    `${t.onde}: ${onde}${item.local_desc ? `, ${item.local_desc}` : ""}.`,
  ]
    .filter(Boolean)
    .join(" ");

  const cta = { href: numero ? linkWhatsapp(numero, t.mensagemWhats(titulo, item.codigo)) : null };

  return (
    <>
      <div className="mx-auto w-full max-w-6xl px-4 pb-44 pt-4 sm:px-6 lg:pb-20">
        <Link
          href="/"
          className="-ml-2 inline-flex min-h-11 items-center gap-2 rounded-full px-2 font-bold text-urucum hover:underline"
        >
          <ArrowLeft className="size-5" aria-hidden />
          {t.voltar}
        </Link>

        <div className="mt-3 grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
          {/* Retrato */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="relative">
              <div className="cartao aspect-[4/3] overflow-hidden sm:aspect-[16/10] lg:aspect-[4/5]">
                <Retrato
                  nome={item.nome}
                  saber={item.saber}
                  fotoUrl={item.foto_url}
                  alt={campo(item, "foto_desc", lang) || item.nome}
                  tamanho="grande"
                />
              </div>
              <Etiqueta tipo="saber" className="absolute bottom-4 left-4 px-4 py-1 text-base">
                {nomeSaber(item.saber, lang)}
              </Etiqueta>
            </div>
          </div>

          <div className="flex flex-col gap-10">
            <header className="flex flex-col gap-4">
              <div>
                <h1 className="font-display text-5xl leading-none text-tinta sm:text-6xl">{item.nome}</h1>
                <Rabisco className="mt-2 h-3 w-40" cor="#a12104" />
                {item.bairro && (
                  <p className="mt-2 flex items-center gap-1.5 text-lg font-bold text-urucum">
                    <MapPin className="size-5" aria-hidden />
                    {item.bairro}, Salvador
                  </p>
                )}
              </div>
              {resumo && <p className="text-pretty text-xl font-medium text-tinta-suave">{resumo}</p>}
              <div className="flex flex-wrap items-center gap-3">
                <EtiquetaOnde onde={item.onde} texto={onde} />
                <BotaoOuvir texto={leitura} locale={LOCALE[lang]} rotulo={t.ouvirPagina} rotuloParar={t.pararLeitura} />
              </div>
            </header>

            <section
              aria-labelledby="historia"
              className="escuro relative overflow-hidden rounded-[1.75rem] bg-mata p-5 text-creme sm:p-8"
            >
              <Padrao variante="losangos" cor="#0c5a28" />
              <div className="relative flex flex-col gap-6">
                <div>
                  <h2 id="historia" className="font-display text-4xl">
                    {t.historiaDela}
                  </h2>
                  <p className="text-areia">{t.historiaDelaSub}</p>
                </div>
                <PlayerHistoria
                  audioUrl={item.historia_audio_url}
                  texto={historia}
                  t={t}
                  langTexto={idiomaDoTexto(item, "historia", lang)}
                />
              </div>
            </section>

            <section aria-labelledby="experiencia" className="flex flex-col gap-5">
              <h2 id="experiencia" className="font-display text-4xl text-tinta">
                {t.aExperiencia}
              </h2>
              <div className="cartao flex flex-col gap-6 p-5 sm:p-8">
                <div className="flex flex-col gap-2">
                  <h3 className="text-2xl font-extrabold leading-tight text-tinta">{titulo}</h3>
                  {descricao && (
                    <p lang={idiomaDoTexto(item, "descricao", lang)} className="text-lg text-tinta-suave">
                      {descricao}
                    </p>
                  )}
                </div>
                <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {duracao && <Dado icone={Clock} rotulo={t.duracao} valor={duracao} />}
                  {item.max_pessoas ? <Dado icone={Users} rotulo={t.pessoas} valor={t.ate(item.max_pessoas)} /> : null}
                  {preco && <Dado icone={Wallet} rotulo={t.preco} valor={preco} detalhe={t.porPessoa} destaque />}
                  <Dado icone={MapPin} rotulo={t.onde} valor={onde} detalhe={item.local_desc ?? undefined} />
                </dl>
                <div className="hidden lg:block">
                  <BotaoQuero href={cta.href} codigo={item.codigo} t={t} />
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Botão fixo embaixo (celular e tablet) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-tinta/10 bg-creme/95 px-4 backdrop-blur pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 lg:hidden">
        <div className="mx-auto max-w-xl">
          <BotaoQuero href={cta.href} codigo={item.codigo} t={t} />
        </div>
      </div>
    </>
  );
}

function Dado({
  icone: Icone,
  rotulo,
  valor,
  detalhe,
  destaque,
}: {
  icone: typeof Clock;
  rotulo: string;
  valor: string;
  detalhe?: string;
  destaque?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl bg-areia px-4 py-3">
      <dt className="flex items-center gap-1.5 text-base font-medium text-tinta">
        <Icone className="size-4" aria-hidden />
        {rotulo}
      </dt>
      <dd className={`font-extrabold text-tinta ${destaque ? "text-2xl leading-tight" : "leading-snug"}`}>
        {valor}
        {detalhe && <span className="block text-base font-medium text-tinta-suave">{detalhe}</span>}
      </dd>
    </div>
  );
}

// Com o número da plataforma: abre o WhatsApp. Sem ele (ou se o WhatsApp falhar): o chat simulado (T3).
function BotaoQuero({ href, codigo, t }: { href: string | null; codigo: string; t: Textos }) {
  const classe = "botao botao-mata botao-grande w-full";
  const chat = `/conversa?codigo=${encodeURIComponent(codigo)}`;
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      {href ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className={classe}>
          <MessageCircle className="size-6" aria-hidden />
          {t.quero}
        </a>
      ) : (
        <Link href={chat} className={classe}>
          <MessageCircle className="size-6" aria-hidden />
          {t.quero}
        </Link>
      )}
      <p className="text-base text-tinta-suave">{href ? t.queroSub : t.queroSubSite}</p>
      {href && (
        <Link href={chat} className="inline-flex min-h-11 items-center px-2 text-base font-bold text-urucum underline">
          {t.conversarAqui}
        </Link>
      )}
    </div>
  );
}

export function PaginaDelaEsqueleto() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-6 sm:px-6" role="status" aria-label="Carregando">
      <div className="h-6 w-40 animate-pulsar rounded bg-areia-escura" />
      <div className="mt-4 grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-14">
        <div className="aspect-[4/3] animate-pulsar rounded-card bg-areia-escura lg:aspect-[4/5]" />
        <div className="flex flex-col gap-4">
          <div className="h-14 w-3/4 animate-pulsar rounded-lg bg-areia-escura" />
          <div className="h-5 w-full animate-pulsar rounded bg-areia-escura" />
          <div className="h-11 w-48 animate-pulsar rounded-full bg-areia-escura" />
          <div className="mt-4 h-72 animate-pulsar rounded-[1.75rem] bg-areia-escura" />
        </div>
      </div>
    </div>
  );
}
