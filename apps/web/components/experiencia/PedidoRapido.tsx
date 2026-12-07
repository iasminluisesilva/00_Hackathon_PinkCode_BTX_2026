"use client";

import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import { MessageCircle, Minus, Plus } from "lucide-react";
import { Folha } from "@/components/Folha";
import { usePreferencias } from "@/components/Preferencias";
import { guardarRascunho } from "@/lib/conversas-locais";
import { campo, formatarPreco } from "@/lib/i18n";
import { ANTECEDENCIA_HORAS, IDIOMAS_INTERPRETE, calcularValor, type IdiomaInterprete } from "@/lib/precos";
import type { ItemVitrine } from "@/lib/tipos";
import { formatarData, hojeISO, linkWhatsapp, montarMensagem } from "./mensagem";
import { TEXTOS } from "./textos";

// Sem máximo informado, o contador para aqui
const MAXIMO_PADRAO = 20;

// T5 · Pedido rápido (painel que sobe de baixo). Antes de falar com ela: nome, data, pessoas,
// necessidade de acessibilidade e, desde 07/12, como vão conversar (R2: tradução pelo app ou
// intérprete da comunidade) com o valor dividido (R3, RESERVA_E_INTERPRETES.md). Com o número da plataforma, abre o WhatsApp com a mensagem pronta;
// sem ele, continua no chat do site (/conversa) com tudo preenchido.
export function PedidoRapido({
  item,
  numero,
  aberta,
  aoFechar,
}: {
  item: ItemVitrine;
  numero: string;
  aberta: boolean;
  aoFechar: () => void;
}) {
  const { lang, t } = usePreferencias();
  const T = TEXTOS[lang];
  const router = useRouter();
  const id = useId();
  const refNome = useRef<HTMLInputElement>(null);
  const refData = useRef<HTMLInputElement>(null);

  const [nome, setNome] = useState("");
  const [data, setData] = useState("");
  const [pessoas, setPessoas] = useState(1);
  const [necessidades, setNecessidades] = useState("");
  const [interprete, setInterprete] = useState<IdiomaInterprete | null>(null);
  const [erros, setErros] = useState<{ nome?: string; data?: string }>({});

  const maximo = Math.max(1, item.max_pessoas ?? MAXIMO_PADRAO);
  const titulo = campo(item, "titulo", lang);
  const mensagem = montarMensagem({ lang, titulo, codigo: item.codigo, pessoas, data, necessidades, interprete });
  // R3: o mesmo cálculo do servidor (lib/precos.ts). Sem preço dela, não dá para mostrar o total.
  const valor = item.preco_pessoa != null ? calcularValor(item.preco_pessoa, pessoas, item.duracao_min, interprete) : null;
  const precoInterprete = (i: IdiomaInterprete) => calcularValor(0, pessoas, item.duracao_min, i).valorInterprete;
  const r$ = (v: number) => formatarPreco(v, lang);
  // Intérprete precisa de 48h: a data mínima passa a ser depois de amanhã
  const minimoInterprete = hojeISO(Math.ceil(ANTECEDENCIA_HORAS / 24));
  const ids = {
    form: `${id}-form`,
    nome: `${id}-nome`,
    nomeErro: `${id}-nome-erro`,
    data: `${id}-data`,
    dataDica: `${id}-data-dica`,
    dataErro: `${id}-data-erro`,
    pessoas: `${id}-pessoas`,
    maximo: `${id}-maximo`,
    necessidades: `${id}-necessidades`,
    necessidadesDica: `${id}-necessidades-dica`,
  };

  function mudarPessoas(n: number) {
    setPessoas(Math.min(maximo, Math.max(1, n)));
  }

  function continuar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const novos = {
      nome: nome.trim() ? undefined : T.nomeFalta,
      data:
        data && data < hojeISO()
          ? T.dataPassada
          : interprete && data && data < minimoInterprete
            ? T.dataInterprete(formatarData(minimoInterprete, lang))
            : undefined,
    };
    setErros(novos);
    if (novos.nome) return refNome.current?.focus();
    if (novos.data) return refData.current?.focus();

    // Qual botão foi apertado (Enter num campo = o primeiro, o principal)
    const botao = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    if (numero && botao?.value !== "chat") {
      window.open(linkWhatsapp(numero, mensagem), "_blank", "noopener,noreferrer");
      aoFechar();
      return;
    }
    guardarRascunho(item.codigo, {
      nome: nome.trim(),
      pessoas,
      data: data || undefined,
      necessidades: necessidades.trim() || undefined,
      interprete: interprete ?? undefined,
      mensagem,
    });
    router.push(`/conversa?codigo=${encodeURIComponent(item.codigo)}`);
  }

  const descrito = (...lista: (string | false | undefined)[]) => lista.filter(Boolean).join(" ") || undefined;

  return (
    <Folha
      aberta={aberta}
      aoFechar={aoFechar}
      titulo={T.pedidoTitulo}
      rotuloFechar={t.fechar}
      rodape={
        <div className="flex flex-col items-center gap-1">
          <button
            type="submit"
            form={ids.form}
            value={numero ? "whatsapp" : "chat"}
            className="botao botao-mata botao-grande w-full"
          >
            <MessageCircle className="size-6" aria-hidden />
            {numero ? T.continuarWhats : T.continuarAqui}
          </button>
          {numero && (
            <button
              type="submit"
              form={ids.form}
              value="chat"
              className="inline-flex min-h-11 items-center px-2 text-base font-bold text-urucum underline"
            >
              {t.conversarAqui}
            </button>
          )}
        </div>
      }
    >
      <form id={ids.form} noValidate onSubmit={continuar} className="flex flex-col gap-6">
        {/* Qual experiência */}
        <p className="rounded-2xl bg-tinta/[0.07] px-4 py-3 font-bold leading-snug text-tinta">
          {titulo}
          <span className="block font-medium text-tinta-suave">
            {item.nome} · #{item.codigo}
          </span>
        </p>

        {/* Nome (obrigatório) */}
        <div className="flex flex-col gap-2">
          <label htmlFor={ids.nome} className="text-lg font-bold text-tinta">
            {T.seuNome}
          </label>
          <input
            ref={refNome}
            id={ids.nome}
            value={nome}
            onChange={(e) => {
              setNome(e.target.value);
              if (erros.nome) setErros((x) => ({ ...x, nome: undefined }));
            }}
            autoComplete="name"
            required
            aria-invalid={Boolean(erros.nome)}
            aria-describedby={descrito(erros.nome && ids.nomeErro)}
            className="campo"
          />
          {erros.nome && (
            <p id={ids.nomeErro} className="font-bold text-urucum">
              {erros.nome}
            </p>
          )}
        </div>

        {/* Data (opcional, de hoje em diante) */}
        <div className="flex flex-col gap-2">
          <label htmlFor={ids.data} className="text-lg font-bold text-tinta">
            {T.data} <span className="font-medium text-tinta-suave">({T.opcional})</span>
          </label>
          <input
            ref={refData}
            id={ids.data}
            type="date"
            value={data}
            // Só calcula "hoje" com o painel aberto: no servidor o fuso pode ser outro
            min={aberta ? hojeISO() : undefined}
            onChange={(e) => {
              setData(e.target.value);
              if (erros.data) setErros((x) => ({ ...x, data: undefined }));
            }}
            aria-invalid={Boolean(erros.data)}
            aria-describedby={descrito(ids.dataDica, erros.data && ids.dataErro)}
            className="campo"
          />
          <p id={ids.dataDica} className="text-base text-tinta-suave">
            {T.dataDica}
          </p>
          {erros.data && (
            <p id={ids.dataErro} className="font-bold text-urucum">
              {erros.data}
            </p>
          )}
        </div>

        {/* Quantas pessoas: contador de 1 até o máximo dela */}
        <div className="flex flex-col gap-2">
          <span id={ids.pessoas} className="text-lg font-bold text-tinta">
            {T.quantas}
          </span>
          <div role="group" aria-labelledby={ids.pessoas} aria-describedby={ids.maximo} className="flex items-center gap-3">
            <BotaoContador
              rotulo={T.menos}
              desligado={pessoas <= 1}
              onClick={() => mudarPessoas(pessoas - 1)}
              icone={Minus}
            />
            <output aria-live="polite" className="min-w-32 text-center text-xl font-extrabold tabular-nums text-tinta">
              {T.pessoas(pessoas)}
            </output>
            <BotaoContador
              rotulo={T.mais}
              desligado={pessoas >= maximo}
              onClick={() => mudarPessoas(pessoas + 1)}
              icone={Plus}
            />
          </div>
          <p id={ids.maximo} className="text-base text-tinta-suave">
            {T.maximo(maximo)}
          </p>
        </div>

        {/* Necessidade de acessibilidade (opcional, texto livre) */}
        <div className="flex flex-col gap-2">
          <label htmlFor={ids.necessidades} className="text-lg font-bold text-tinta">
            {T.necessidades} <span className="font-medium text-tinta-suave">({T.opcional})</span>
          </label>
          <textarea
            id={ids.necessidades}
            rows={3}
            maxLength={500}
            value={necessidades}
            onChange={(e) => setNecessidades(e.target.value)}
            aria-describedby={ids.necessidadesDica}
            className="campo resize-y leading-snug"
          />
          <p id={ids.necessidadesDica} className="text-base text-tinta-suave">
            {T.necessidadesDica}
          </p>
        </div>

        {/* R2 · Como vocês vão conversar? Um só: tradução pelo app (grátis) ou uma intérprete */}
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 text-lg font-bold text-tinta">{T.conversar}</legend>
          <OpcaoConversa
            nome={`${id}-conversa`}
            marcada={interprete === null}
            aoMarcar={() => setInterprete(null)}
            rotulo={T.porApp}
            preco={T.gratis}
            texto={T.porAppTexto}
          />
          {IDIOMAS_INTERPRETE.map((i) => (
            <OpcaoConversa
              key={i}
              nome={`${id}-conversa`}
              marcada={interprete === i}
              aoMarcar={() => {
                setInterprete(i);
                if (erros.data) setErros((x) => ({ ...x, data: undefined }));
              }}
              rotulo={T.interpreteDe[i]}
              preco={`+ ${r$(precoInterprete(i))}`}
              texto={T.interpreteTexto}
            />
          ))}
          <p className="text-base text-tinta-suave">{T.aviso48h}</p>
        </fieldset>

        {/* R3 · Valor: quanto custa e quem recebe o quê */}
        {valor && (
          <section aria-labelledby={`${id}-valor`} className="flex flex-col gap-3 rounded-2xl bg-tinta/[0.06] p-4 sm:p-5">
            <h3 id={`${id}-valor`} className="text-lg font-bold text-tinta">
              {T.valor}
            </h3>
            <dl className="flex flex-col gap-1.5 text-tinta">
              <LinhaValor rotulo={T.linhaExperiencia(r$(item.preco_pessoa ?? 0), T.pessoas(pessoas))} valor={r$(valor.experiencia)} />
              {interprete && (
                <LinhaValor rotulo={T.linhaInterprete(T.interpreteDe[interprete], valor.horas)} valor={r$(valor.valorInterprete)} />
              )}
              <LinhaValor rotulo={T.taxa} valor={r$(valor.taxa)} />
              <LinhaValor rotulo={T.total} valor={r$(valor.total)} destaque />
            </dl>
            <p className="text-base text-tinta">
              {T.quemRecebe(item.nome, r$(valor.experiencia), interprete ? r$(valor.valorInterprete) : undefined)}
            </p>
            <p className="text-base font-bold text-mata">{T.pagaDepois}</p>
          </section>
        )}

        {/* Prévia: a turista vê exatamente o que vai mandar */}
        <div className="flex flex-col gap-2 border-t border-tinta/10 pt-5">
          <p className="font-bold text-tinta">{T.previa}</p>
          <p className="whitespace-pre-line rounded-2xl rounded-br-md bg-mata-clara px-4 py-3 leading-snug text-tinta">
            {mensagem}
          </p>
          <p className="text-base text-tinta-suave">{numero ? t.queroSub : t.queroSubSite}</p>
        </div>
      </form>
    </Folha>
  );
}

// Um cartão de escolha da R2: rádio nativo (teclado e leitor de tela de graça) dentro do rótulo inteiro
function OpcaoConversa({
  nome,
  marcada,
  aoMarcar,
  rotulo,
  preco,
  texto,
}: {
  nome: string;
  marcada: boolean;
  aoMarcar: () => void;
  rotulo: string;
  preco: string;
  texto: string;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-tinta/[0.06] p-4 ring-2 ring-transparent transition-colors hover:bg-tinta/[0.1] has-[:checked]:bg-mata-clara has-[:checked]:ring-mata has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-tinta">
      <input
        type="radio"
        name={nome}
        checked={marcada}
        onChange={aoMarcar}
        className="mt-1 size-5 shrink-0 accent-mata focus-visible:outline-none"
      />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex flex-wrap items-baseline justify-between gap-x-3 font-bold text-tinta">
          <span>{rotulo}</span>
          <span className="tabular-nums">{preco}</span>
        </span>
        <span className="text-base text-tinta-suave">{texto}</span>
      </span>
    </label>
  );
}

function LinhaValor({ rotulo, valor, destaque }: { rotulo: string; valor: string; destaque?: boolean }) {
  return (
    <div
      className={`flex items-baseline justify-between gap-4 ${
        destaque ? "mt-1 border-t border-tinta/15 pt-2 text-xl font-extrabold" : "text-base"
      }`}
    >
      <dt>{rotulo}</dt>
      <dd className="shrink-0 tabular-nums">{valor}</dd>
    </div>
  );
}

// − e + do contador. aria-disabled (e não disabled) para o foco não sumir quando chega no limite.
function BotaoContador({
  rotulo,
  desligado,
  onClick,
  icone: Icone,
}: {
  rotulo: string;
  desligado: boolean;
  onClick: () => void;
  icone: typeof Plus;
}) {
  return (
    <button
      type="button"
      aria-label={rotulo}
      aria-disabled={desligado}
      onClick={() => {
        if (!desligado) onClick();
      }}
      className={`grid size-12 shrink-0 place-items-center rounded-full bg-tinta/[0.07] text-tinta transition-colors hover:bg-tinta/[0.12] ${
        desligado ? "cursor-not-allowed opacity-50" : ""
      }`}
    >
      <Icone className="size-5" strokeWidth={2.5} aria-hidden />
    </button>
  );
}
