"use client";

import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import { MessageCircle, Minus, Plus } from "lucide-react";
import { Folha } from "@/components/Folha";
import { usePreferencias } from "@/components/Preferencias";
import { guardarRascunho } from "@/lib/conversas-locais";
import { campo, formatarPreco } from "@/lib/i18n";
import type { ItemVitrine } from "@/lib/tipos";
import { hojeISO, linkWhatsapp, montarMensagem } from "./mensagem";
import { TEXTOS } from "./textos";

// Sem máximo informado, o contador para aqui
const MAXIMO_PADRAO = 20;

// T5 · Pedido rápido (painel que sobe de baixo). Antes de falar com ela: nome, data, pessoas e
// necessidade de acessibilidade. Com o número da plataforma, abre o WhatsApp com a mensagem pronta;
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
  const [erros, setErros] = useState<{ nome?: string; data?: string }>({});

  const maximo = Math.max(1, item.max_pessoas ?? MAXIMO_PADRAO);
  const titulo = campo(item, "titulo", lang);
  const mensagem = montarMensagem({ lang, titulo, codigo: item.codigo, pessoas, data, necessidades });
  const total = item.preco_pessoa != null ? formatarPreco(item.preco_pessoa * pessoas, lang) : "";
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
      data: data && data < hojeISO() ? T.dataPassada : undefined,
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
          {total && (
            <p className="text-base text-tinta">
              {T.totalEstimado}: <span className="text-lg font-extrabold">{total}</span>
            </p>
          )}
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
