"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Backpack,
  CalendarClock,
  Check,
  Clock,
  Home,
  Languages,
  MapPin,
  MessageCircle,
  Share2,
  Users,
} from "lucide-react";
import { LOCALE, campo, formatarDuracao, formatarPreco, nomeAcessibilidade, nomeOnde, nomeSaber } from "@/lib/i18n";
import { coordenadas } from "@/lib/lugares";
import type { ItemVitrine } from "@/lib/tipos";
import { BotaoOuvir } from "./BotaoOuvir";
import { BotaoSalvar } from "./BotaoSalvar";
import { PedidoRapido } from "./experiencia/PedidoRapido";
import { TEXTOS, idiomaDoCampo, passosDe } from "./experiencia/textos";
import { Padrao } from "./Padroes";
import { PlayerHistoria } from "./PlayerHistoria";
import { usePreferencias } from "./Preferencias";
import { Retrato } from "./Retrato";

// Continua exportado daqui: outras telas montam o link do WhatsApp com ele
export { linkWhatsapp } from "./experiencia/mensagem";

// Leaflet lê window ao carregar: o mapa só existe no navegador
const MapaPequeno = dynamic(() => import("./experiencia/MapaPequeno"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulsar bg-areia-escura" />,
});

// T4 · Experiência (a tela mais importante). De cima para baixo, como no TELAS.md:
// ilustração com voltar/compartilhar/salvar · título · resumo · Conheça [nome] (história na voz dela) ·
// O que você vai viver · Onde · Acessibilidade · Idiomas · Bom saber · barra de reserva (abre a T5).
// Celular: barra de reserva fixa embaixo. Computador: ilustração larga e duas colunas, com o
// cartão de reserva fixo (sticky) à direita.
export function PaginaDela({ item, numero }: { item: ItemVitrine; numero: string }) {
  const { lang, t } = usePreferencias();
  const T = TEXTOS[lang];
  const [pedidoAberto, setPedidoAberto] = useState(false);

  const titulo = campo(item, "titulo", lang);
  const historia = campo(item, "historia", lang);
  const descricao = campo(item, "descricao", lang);
  const resumo = campo(item, "resumo", lang);
  const saber = nomeSaber(item.saber, lang);
  const preco = formatarPreco(item.preco_pessoa, lang);
  const duracao = formatarDuracao(item.duracao_min);
  const onde = nomeOnde(item.onde, lang);
  const lugar = item.bairro || item.local_desc || "";
  const centro = coordenadas(item);
  const { passos, lang: langPassos } = passosDe(item, lang);
  const acessibilidade = item.acessibilidade ?? [];
  const IconeOnde = item.onde === "vai_ate_voce" ? MapPin : Home;
  const textoOnde =
    item.onde === "vai_ate_voce"
      ? `${T.vaiAteVoce}: ${T.vaiAteVoceTexto}`
      : `${lugar ? `${lugar}, ` : ""}Salvador · ${T.combina}`;

  // 🔊 Ouvir: a página inteira, na ordem em que aparece
  const leitura = [
    `${titulo}. ${saber}${item.bairro ? `, ${item.bairro}` : ""}.`,
    [duracao, item.max_pessoas && T.atePessoas(item.max_pessoas), onde].filter(Boolean).join(", ") + ".",
    `${T.conheca(item.nome)}. ${T.guardia}: ${resumo}`,
    historia && `${t.historiaDela}: ${historia}`,
    descricao,
    passos.length > 0 && `${T.vaiViver}: ${passos.join(". ")}.`,
    `${T.onde}: ${textoOnde}.`,
    `${T.acessibilidade}: ${
      acessibilidade.length ? acessibilidade.map((a) => nomeAcessibilidade(a, lang, true)).join(", ") + "." : T.semAcessibilidade
    } ${T.outraAdaptacao}`,
    `${T.idiomas}: ${T.idiomasTexto}`,
    `${T.bomSaber}: ${T.oQueLevar}: ${T.levar[item.saber]} ${T.remarcarTexto}`,
    preco ? `${t.preco}: ${preco} ${t.porPessoa}.` : T.precoCombinar,
  ]
    .filter(Boolean)
    .join(" ");

  const abrirPedido = () => setPedidoAberto(true);

  return (
    <>
      <div className="mx-auto w-full max-w-6xl px-4 pb-40 pt-4 sm:px-6 lg:pb-20">
        {/* 1. Ilustração grande, com voltar, compartilhar e salvar por cima */}
        <div className="relative aspect-[4/3] overflow-hidden rounded-card sm:aspect-[16/9] lg:aspect-[3/1]">
          <Retrato
            nome={item.nome}
            saber={item.saber}
            fotoUrl={item.foto_url}
            alt={campo(item, "foto_desc", lang) || item.nome}
            tamanho="grande"
            semIcone
          />
          <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3 sm:p-4">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-creme px-4 font-bold text-tinta transition-colors hover:bg-areia"
            >
              <ArrowLeft className="size-5" aria-hidden />
              {T.voltar}
            </Link>
            <div className="flex items-start gap-2">
              <BotaoCompartilhar titulo={titulo} nome={item.nome} />
              <BotaoSalvar codigo={item.codigo} titulo={titulo} />
            </div>
          </div>
        </div>

        <div className="mt-6 lg:mt-10 lg:grid lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-14">
          <div className="flex min-w-0 flex-col gap-10">
            {/* 2 e 3. Título · saber · bairro, linha de resumo e 🔊 Ouvir */}
            <header className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <h1
                  lang={idiomaDoCampo(item, "titulo", lang)}
                  className="text-balance font-display text-4xl leading-[1.05] text-tinta sm:text-5xl"
                >
                  {titulo}
                </h1>
                <p className="text-lg font-bold text-urucum">
                  {saber}
                  {item.bairro && ` · ${item.bairro}, Salvador`}
                </p>
              </div>
              <ul className="flex flex-wrap gap-x-5 gap-y-2 text-lg font-medium text-tinta">
                {duracao && (
                  <li className="flex items-center gap-2">
                    <Clock className="size-5 shrink-0" aria-hidden />
                    {duracao}
                  </li>
                )}
                {item.max_pessoas ? (
                  <li className="flex items-center gap-2">
                    <Users className="size-5 shrink-0" aria-hidden />
                    {T.atePessoas(item.max_pessoas)}
                  </li>
                ) : null}
                <li className="flex items-center gap-2">
                  <IconeOnde className="size-5 shrink-0" aria-hidden />
                  {onde}
                </li>
              </ul>
              <div>
                <BotaoOuvir texto={leitura} locale={LOCALE[lang]} rotulo={t.ouvirPagina} rotuloParar={t.pararLeitura} />
              </div>
            </header>

            {/* 4. Conheça [nome]: avatar, resumo e a história na voz dela */}
            <Secao id="conheca" titulo={T.conheca(item.nome)}>
              <div className="flex items-center gap-4">
                <div className="size-20 shrink-0 overflow-hidden rounded-full sm:size-24">
                  <Retrato nome={item.nome} saber={item.saber} fotoUrl={item.foto_url} alt="" decorativo semIcone />
                </div>
                <p className="text-lg text-tinta">
                  <span className="block text-xl font-extrabold">{item.nome}</span>
                  <span className="font-bold">{T.guardia}:</span>{" "}
                  <span lang={idiomaDoCampo(item, "resumo", lang)} className="text-tinta-suave">
                    {resumo}
                  </span>
                </p>
              </div>
              {(historia || item.historia_audio_url) && (
                <div className="escuro relative mt-2 overflow-hidden rounded-[1.75rem] bg-mata p-5 text-creme sm:p-8">
                  <Padrao variante="losangos" cor="#0c5a28" />
                  <div className="relative flex flex-col gap-6">
                    {/* Só o título: a frase "Contada por ela, com legenda." repetia o que o bloco já mostra */}
                    <h3 className="font-display text-3xl sm:text-4xl">{t.historiaDela}</h3>
                    <PlayerHistoria
                      audioUrl={item.historia_audio_url}
                      texto={historia}
                      t={t}
                      langTexto={idiomaDoCampo(item, "historia", lang)}
                      transcricao={{ ver: T.verTranscricao, esconder: T.esconderTranscricao }}
                    />
                  </div>
                </div>
              )}
            </Secao>

            {/* 5. O que você vai viver (some se não houver passos) */}
            {(passos.length > 0 || descricao) && (
              <Secao id="viver" titulo={T.vaiViver}>
                {descricao && (
                  <p lang={idiomaDoCampo(item, "descricao", lang)} className="text-lg text-tinta-suave">
                    {descricao}
                  </p>
                )}
                {passos.length > 0 && (
                  // Número pintado em urucum, sem bolinha atrás (o mesmo tratamento do "Como funciona" da home)
                  <ol role="list" lang={langPassos} className="flex flex-col gap-5">
                    {passos.map((passo, i) => (
                      <li key={i} className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-baseline gap-3">
                        <span aria-hidden className="text-center font-display text-4xl leading-none text-urucum">
                          {i + 1}
                        </span>
                        <span className="text-lg font-medium leading-snug text-tinta">{passo}</span>
                      </li>
                    ))}
                  </ol>
                )}
              </Secao>
            )}

            {/* 6. Onde */}
            <Secao id="onde" titulo={T.onde}>
              {item.onde === "vai_ate_voce" ? (
                <div className="flex items-start gap-4 rounded-card bg-mata-clara p-5">
                  <span className="grid size-12 shrink-0 place-items-center rounded-full bg-mata text-creme">
                    <MapPin className="size-6" aria-hidden />
                  </span>
                  <p className="text-lg text-mata">
                    <span className="block font-extrabold">{T.vaiAteVoce}</span>
                    {T.vaiAteVoceTexto}
                  </p>
                </div>
              ) : (
                <>
                  {centro && (
                    <div className="isolate h-56 overflow-hidden rounded-card sm:h-72">
                      <MapaPequeno centro={centro} />
                    </div>
                  )}
                  <p className="flex items-start gap-2 text-lg text-tinta">
                    <MapPin className="mt-1 size-5 shrink-0 text-urucum" aria-hidden />
                    <span>
                      <span className="font-bold">{lugar ? `${lugar}, Salvador` : "Salvador"}</span>
                      {" · "}
                      {T.combina}
                    </span>
                  </p>
                </>
              )}
            </Secao>

            {/* 7. Acessibilidade */}
            <Secao id="acessibilidade" titulo={T.acessibilidade}>
              {acessibilidade.length > 0 ? (
                <ul className="flex flex-col gap-3">
                  {acessibilidade.map((a) => (
                    <li key={a} className="flex items-start gap-3 text-lg text-tinta">
                      <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-mata text-creme">
                        <Check className="size-4" strokeWidth={3} aria-hidden />
                      </span>
                      {nomeAcessibilidade(a, lang, true)}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-lg text-tinta-suave">{T.semAcessibilidade}</p>
              )}
              <p className="text-lg font-bold text-tinta">{T.outraAdaptacao}</p>
            </Secao>

            {/* 8. Idiomas */}
            <Secao id="idiomas" titulo={T.idiomas}>
              <p className="flex items-start gap-3 text-lg text-tinta">
                <Languages className="mt-1 size-5 shrink-0 text-urucum" aria-hidden />
                {T.idiomasTexto}
              </p>
            </Secao>

            {/* 9. Bom saber */}
            <Secao id="bom-saber" titulo={T.bomSaber}>
              <dl className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
                <Dica icone={Backpack} rotulo={T.oQueLevar} texto={T.levar[item.saber]} />
                <Dica icone={CalendarClock} rotulo={T.remarcar} texto={T.remarcarTexto} />
              </dl>
            </Secao>
          </div>

          {/* 10. Computador: cartão de reserva fixo na coluna da direita */}
          <aside aria-label={t.quero} className="hidden lg:block">
            {/* Preço, uma linha com duração e pessoas (a mesma do título, que já saiu da tela) e o botão.
                Sem os quadradinhos cinza de "Duração / Pessoas": repetiam o topo em formato de painel. */}
            <div className="cartao sticky top-24 flex flex-col gap-5 p-6">
              <div className="flex flex-col gap-3">
                <Preco preco={preco} porPessoa={t.porPessoa} semPreco={T.precoCombinar} grande />
                {(duracao || item.max_pessoas) && (
                  <ul className="flex flex-wrap gap-x-4 gap-y-1 text-base font-medium text-tinta">
                    {duracao && (
                      <li className="flex items-center gap-1.5">
                        <Clock className="size-4 shrink-0" aria-hidden />
                        {duracao}
                      </li>
                    )}
                    {item.max_pessoas ? (
                      <li className="flex items-center gap-1.5">
                        <Users className="size-4 shrink-0" aria-hidden />
                        {T.atePessoas(item.max_pessoas)}
                      </li>
                    ) : null}
                  </ul>
                )}
              </div>
              <BotaoQuero rotulo={t.quero} onClick={abrirPedido} />
              <p className="text-center text-base text-tinta-suave">{numero ? t.queroSub : t.queroSubSite}</p>
            </div>
          </aside>
        </div>
      </div>

      {/* 10. Celular e tablet: barra de reserva fixa embaixo */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-tinta/10 bg-creme/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <Preco preco={preco} porPessoa={t.porPessoa} semPreco={T.precoCombinar} />
          <BotaoQuero rotulo={t.quero} onClick={abrirPedido} compacto />
        </div>
      </div>

      <PedidoRapido item={item} numero={numero} aberta={pedidoAberto} aoFechar={() => setPedidoAberto(false)} />
    </>
  );
}

// Bloco de conteúdo com título, separado do anterior por uma linha fina
function Secao({ id, titulo, children }: { id: string; titulo: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4 border-t border-tinta/10 pt-8">
      <h2 id={id} className="font-display text-3xl leading-tight text-tinta sm:text-4xl">
        {titulo}
      </h2>
      {children}
    </section>
  );
}

// Preço em texto (nunca em caixa): valor grande e "por pessoa" menor
function Preco({
  preco,
  porPessoa,
  semPreco,
  grande,
}: {
  preco: string;
  porPessoa: string;
  semPreco: string;
  grande?: boolean;
}) {
  if (!preco) return <p className="shrink-0 text-lg font-bold leading-tight text-tinta">{semPreco}</p>;
  return (
    <p className="shrink-0 leading-none">
      <span className={`block font-extrabold text-tinta ${grande ? "text-4xl" : "text-[1.75rem]"}`}>{preco}</span>{" "}
      <span className="mt-1 block text-base leading-tight text-tinta-suave">{porPessoa}</span>
    </p>
  );
}

function BotaoQuero({ rotulo, onClick, compacto }: { rotulo: string; onClick: () => void; compacto?: boolean }) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={onClick}
      // No cartão do computador, respiro lateral menor para "Quero viver essa experiência" caber numa linha
      className={`botao botao-mata ${compacto ? "min-h-14 flex-1 px-4 text-base leading-tight" : "botao-grande w-full !px-5"}`}
    >
      <MessageCircle className={`shrink-0 ${compacto ? "size-5" : "size-6"}`} aria-hidden />
      <span className="text-balance">{rotulo}</span>
    </button>
  );
}

// "Bom saber": rótulo com ícone e texto, direto na página. Sem caixa cinza: dois cartões
// iguais de ícone + título + texto eram o molde de página gerada.
function Dica({ icone: Icone, rotulo, texto }: { icone: typeof Clock; rotulo: string; texto: string }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="flex items-center gap-2 text-lg font-extrabold text-tinta">
        <Icone className="size-5 shrink-0 text-urucum" aria-hidden />
        {rotulo}
      </dt>
      <dd className="text-lg text-tinta-suave">{texto}</dd>
    </div>
  );
}

// Compartilhar: menu nativo do aparelho; sem ele, copia o link e avisa (aria-live)
function BotaoCompartilhar({ titulo, nome }: { titulo: string; nome: string }) {
  const { lang } = usePreferencias();
  const T = TEXTOS[lang];
  const [aviso, setAviso] = useState("");
  const temporizador = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(temporizador.current), []);

  function avisar(texto: string) {
    setAviso(texto);
    clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setAviso(""), 4000);
  }

  async function compartilhar() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: titulo, text: `${titulo} · ${nome}`, url });
      } catch {
        // cancelou o menu: nada a fazer
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      avisar(T.linkCopiado);
    } catch {
      avisar(T.naoCopiou);
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={compartilhar}
        aria-label={T.compartilhar}
        className="grid size-11 shrink-0 place-items-center rounded-full bg-creme text-tinta transition-colors hover:bg-areia"
      >
        <Share2 className="size-5" strokeWidth={2.25} aria-hidden />
      </button>
      <p
        role="status"
        className={`absolute right-0 top-full mt-2 whitespace-nowrap rounded-full bg-tinta px-3 py-1 text-base font-bold text-areia ${
          aviso ? "" : "sr-only"
        }`}
      >
        {aviso && (
          <>
            <Check className="mr-1 inline size-4 align-[-2px]" strokeWidth={3} aria-hidden />
            {aviso}
          </>
        )}
      </p>
    </div>
  );
}

export function PaginaDelaEsqueleto() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6" role="status" aria-label="Carregando">
      <div className="aspect-[4/3] animate-pulsar rounded-card bg-areia-escura sm:aspect-[16/9] lg:aspect-[3/1]" />
      <div className="mt-6 lg:mt-10 lg:grid lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-14">
        <div className="flex flex-col gap-4">
          <div className="h-12 w-3/4 animate-pulsar rounded-lg bg-areia-escura" />
          <div className="h-6 w-1/2 animate-pulsar rounded bg-areia-escura" />
          <div className="h-6 w-2/3 animate-pulsar rounded bg-areia-escura" />
          <div className="h-11 w-48 animate-pulsar rounded-full bg-areia-escura" />
          <div className="mt-6 flex items-center gap-4">
            <div className="size-20 shrink-0 animate-pulsar rounded-full bg-areia-escura" />
            <div className="h-6 flex-1 animate-pulsar rounded bg-areia-escura" />
          </div>
          <div className="h-72 animate-pulsar rounded-[1.75rem] bg-areia-escura" />
        </div>
        <div className="hidden h-80 animate-pulsar rounded-card bg-areia-escura lg:block" />
      </div>
    </div>
  );
}
