"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ArrowLeft, Check, CircleCheck, Languages, LoaderCircle, Mic, RotateCcw, Send, Square, Trash2, X } from "lucide-react";
import type { PedidoGuardia } from "@/lib/painel";
import { NOME_IDIOMA_INTERPRETE } from "@/lib/precos";
import type { Mensagem, StatusPedido } from "@/lib/tipos";
import { BotaoOuvir } from "../BotaoOuvir";
import { Folha } from "../Folha";
import { useGravador, type Gravacao } from "../cadastro/useGravador";
import { PilulaStatus, maiuscula, nomeTurista } from "./Pedidos";
import {
  STATUS_PEDIDO,
  abaDoStatus,
  dataDoPedido,
  horaDa,
  lerValor,
  linguaDa,
  pessoasTexto,
  reais,
  rota,
  valorSugerido,
} from "./util";

type Pendente = { id: string; texto: string; audio?: Gravacao; estado: "enviando" | "erro"; erro?: string };

// A ordem do pedido: a consulta periódica nunca volta o status para trás
const ORDEM: Record<StatusPedido, number> = { novo: 0, aceito: 1, realizado: 2, recusado: 2 };
const INTERVALO = 4000;

const daTurista = (m: Mensagem) => m.direcao === "turista_para_anfitria";

function juntar(atuais: Mensagem[], novas: Mensagem[]): Mensagem[] {
  const porId = new Map(atuais.map((m) => [m.id, m]));
  for (const m of novas) porId.set(m.id, m);
  return [...porId.values()].sort((a, b) => new Date(a.criado_em).getTime() - new Date(b.criado_em).getTime());
}

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const valorEmTexto = (v: number | null) => (v === null ? "" : String(v).replace(".", ","));

// E6 · Pedido e conversa: dados, Aceitar / Recusar / Marcar como realizada e a conversa já em português
export function PedidoDetalhe({
  pedido,
  mensagens: iniciais,
  codigo,
}: {
  pedido: PedidoGuardia;
  mensagens: Mensagem[];
  codigo: string;
}) {
  const [status, setStatus] = useState<StatusPedido>(pedido.status);
  const [valor, setValor] = useState<number | null>(pedido.valor_total);
  const [mensagens, setMensagens] = useState<Mensagem[]>(iniciais);
  const [pendentes, setPendentes] = useState<Pendente[]>([]);
  const [acao, setAcao] = useState<StatusPedido | null>(null);
  const [erroAcao, setErroAcao] = useState<string | null>(null);
  const [retorno, setRetorno] = useState<string | null>(null);
  const [folha, setFolha] = useState<"recusar" | "realizar" | null>(null);

  const abrir = (f: "recusar" | "realizar") => {
    setErroAcao(null);
    setFolha(f);
  };

  const nome = nomeTurista(pedido);
  // Idioma da turista: o do pedido ou o da primeira mensagem dela
  const lingua =
    linguaDa(pedido.idioma_turista) ?? linguaDa(mensagens.find(daTurista)?.idioma_original ?? null) ?? null;
  // Com o valor gravado no pedido (reserva com valor dividido), a sugestão é ele
  const sugestao = pedido.valor_experiencia ?? valorSugerido(pedido.preco_pessoa, pedido.pessoas);
  const idiomaInterprete = pedido.interprete_idioma ? NOME_IDIOMA_INTERPRETE[pedido.interprete_idioma] : null;

  // Conversa ao vivo: pedidos e mensagens não são públicos no Supabase, então pergunta à API
  // a cada poucos segundos (como o chat da T6). Para quando a aba fica escondida.
  useEffect(() => {
    let vivo = true;
    async function buscar() {
      if (document.hidden) return;
      try {
        const r = await fetch(`/api/chat?pedido_id=${encodeURIComponent(pedido.id)}`, { cache: "no-store" });
        if (!r.ok || !vivo) return;
        const j = (await r.json()) as { pedido?: { status?: StatusPedido }; mensagens?: Mensagem[] };
        if (!vivo) return;
        setMensagens((m) => juntar(m, j.mensagens ?? []));
        const novo = j.pedido?.status;
        if (novo && novo in ORDEM) setStatus((s) => (ORDEM[novo] > ORDEM[s] ? novo : s));
      } catch {
        // sem rede: tenta de novo no próximo ciclo
      }
    }
    const id = setInterval(buscar, INTERVALO);
    const aoVoltar = () => {
      if (!document.hidden) void buscar();
    };
    document.addEventListener("visibilitychange", aoVoltar);
    return () => {
      vivo = false;
      clearInterval(id);
      document.removeEventListener("visibilitychange", aoVoltar);
    };
  }, [pedido.id]);

  async function mudarStatus(novo: "aceito" | "recusado" | "realizado", valorTotal?: number): Promise<boolean> {
    setAcao(novo);
    setErroAcao(null);
    setRetorno(null);
    try {
      const r = await fetch(`/api/pedidos/${encodeURIComponent(pedido.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(valorTotal === undefined ? { status: novo } : { status: novo, valor_total: valorTotal }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.erro || "Não deu certo agora. Tente de novo.");
      setStatus(j.pedido?.status ?? novo);
      if (j.pedido && "valor_total" in j.pedido) setValor(j.pedido.valor_total ?? null);
      setRetorno(
        novo === "aceito" && idiomaInterprete
          ? `Pedido aceito. A gente já está procurando uma intérprete de ${idiomaInterprete} para ir com vocês.`
          : novo === "aceito"
          ? `Pedido aceito. Combine os detalhes com ${nome} na conversa aqui embaixo.`
          : novo === "recusado"
            ? "Pedido recusado."
            : "Experiência realizada! O valor entrou na sua renda do mês.",
      );
      return true;
    } catch (e) {
      setErroAcao(e instanceof Error ? e.message : "Não deu certo agora. Tente de novo.");
      return false;
    } finally {
      setAcao(null);
    }
  }

  // Resposta dela: POST /api/chat (traduz para o idioma da turista)
  const enviar = useCallback(
    async (p: Pendente) => {
      setPendentes((l) => [...l.filter((x) => x.id !== p.id), { ...p, estado: "enviando", erro: undefined }]);
      try {
        let r: Response;
        if (p.audio) {
          const form = new FormData();
          form.append("papel", "anfitria");
          form.append("pedido_id", pedido.id);
          form.append("audio", p.audio.blob, `resposta.${p.audio.ext}`);
          r = await fetch("/api/chat", { method: "POST", body: form });
        } else {
          r = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ papel: "anfitria", pedido_id: pedido.id, texto: p.texto }),
          });
        }
        const j = await r.json().catch(() => ({}));
        if (!r.ok || j.status !== "ok") {
          throw new Error(j.status === "sem_conteudo" ? "Não deu para entender o áudio. Grave de novo ou escreva." : j.erro || "");
        }
        setMensagens((m) => juntar(m, [j.mensagem as Mensagem]));
        setPendentes((l) => l.filter((x) => x.id !== p.id));
      } catch (e) {
        const erro = e instanceof Error && e.message ? e.message : undefined;
        setPendentes((l) => l.map((x) => (x.id === p.id ? { ...x, estado: "erro", erro } : x)));
      }
    },
    [pedido.id],
  );

  const novoPendente = (texto: string, audio?: Gravacao) =>
    void enviar({ id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, texto, audio, estado: "enviando" });

  const dados: [string, string][] = [
    ["Experiência", pedido.titulo || "Sem título"],
    [
      "Data",
      pedido.data_desejada
        ? maiuscula(dataDoPedido(pedido))
        : `Ainda não combinada (${dataDoPedido({ criado_em: pedido.criado_em })}). Combine na conversa.`,
    ],
    ["Pessoas", pessoasTexto(pedido.pessoas) ?? "Não informou. Pergunte na conversa."],
    ["Acessibilidade", pedido.necessidades ?? "Não pediu nenhuma adaptação."],
    [
      "Idioma",
      lingua && lingua !== "português"
        ? `${nome} fala ${lingua}. As mensagens dela chegam aqui em português e as suas vão em ${lingua}.`
        : `${nome} fala português.`,
    ],
  ];
  // Intérprete: ela fica sabendo quem vai junto (RESERVA_E_INTERPRETES.md, "Ajustes no lado da guardiã")
  if (idiomaInterprete) dados.push(["Intérprete", textoInterprete(pedido, status, idiomaInterprete)]);
  // Ela vê só o valor dela: 100% do preço dela × pessoas (a intérprete e a taxa são pagas à parte)
  const recebe = sugestao;
  if (status === "realizado" && valor !== null) dados.push(["Valor recebido", reais(valor)]);
  else if (status !== "recusado" && recebe !== null) {
    dados.push(["Você recebe", `${reais(recebe)}, 100% do seu preço. A taxa do Conectaê é paga pela turista.`]);
  }
  // Veio pelo QR de um hotel, hostel ou Airbnb (docs/PARCEIROS.md): a comissão dele sai da taxa, não dela
  if (pedido.parceiro) {
    dados.push(["Indicação", `${pedido.parceiro} indicou o Conectaê para ${nome}. Isso não muda nada no que você recebe.`]);
  }

  const leitura = [
    `Pedido de ${nome}. Situação: ${STATUS_PEDIDO[status].rotulo}.`,
    ...dados.map(([k, v]) => `${k}: ${v}`),
  ].join(" ");

  return (
    <>
      <div className="flex flex-col gap-4">
        <Link
          href={rota("/guardia/pedidos", codigo, { aba: abaDoStatus(status) })}
          className="-ml-2 inline-flex min-h-11 w-fit items-center gap-2 rounded-full px-2 font-bold text-urucum hover:underline"
        >
          <ArrowLeft className="size-5" aria-hidden />
          Pedidos
        </Link>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h1 className="text-balance font-display text-5xl leading-[1.05] text-tinta">Pedido de {nome}</h1>
          <PilulaStatus status={status} />
        </div>
        <div>
          <BotaoOuvir texto={leitura} locale="pt-BR" rotulo="Ouvir o pedido" rotuloParar="Parar" />
        </div>
      </div>

      <section aria-labelledby="t-dados" className="cartao p-5 sm:p-6">
        <h2 id="t-dados" className="sr-only">
          Dados do pedido
        </h2>
        <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {dados.map(([k, v]) => (
            <div key={k} className="flex flex-col gap-0.5">
              <dt className="text-base font-bold text-tinta-suave">{k}</dt>
              <dd className="text-lg text-tinta">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="t-acao" className="flex flex-col gap-4">
        <h2 id="t-acao" className="sr-only">
          O que fazer
        </h2>
        {status === "novo" && (
          <>
            <p className="text-xl font-bold text-tinta">Você pode receber {nome}?</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => void mudarStatus("aceito")}
                disabled={acao !== null}
                className="botao botao-mata botao-grande"
              >
                {acao === "aceito" ? (
                  <LoaderCircle className="size-5 animate-spin" aria-hidden />
                ) : (
                  <Check className="size-5" aria-hidden />
                )}
                Aceitar pedido
              </button>
              <button
                type="button"
                onClick={() => abrir("recusar")}
                disabled={acao !== null}
                className="botao botao-claro botao-grande"
              >
                <X className="size-5" aria-hidden />
                Recusar
              </button>
            </div>
          </>
        )}
        {status === "aceito" && (
          <>
            <p className="text-xl font-bold text-tinta">Depois do encontro, marque como realizada.</p>
            <button
              type="button"
              onClick={() => abrir("realizar")}
              disabled={acao !== null}
              className="botao botao-mata botao-grande sm:w-fit"
            >
              <CircleCheck className="size-5" aria-hidden />
              Marcar como realizada
            </button>
          </>
        )}
        {status === "realizado" && (
          <p className="flex items-start gap-3 rounded-2xl bg-mata-clara px-4 py-3 text-lg font-bold text-mata">
            <CircleCheck className="mt-1 size-5 shrink-0" aria-hidden />
            {valor !== null ? `Experiência realizada. Você recebeu ${reais(valor)}.` : "Experiência realizada."}
          </p>
        )}
        {status === "recusado" && (
          <p className="rounded-2xl bg-tinta/[0.07] px-4 py-3 text-lg text-tinta">Você recusou este pedido.</p>
        )}
        <div aria-live="polite">
          {retorno && <p className="font-bold text-mata">{retorno}</p>}
        </div>
        {/* Com o painel aberto, o erro aparece lá dentro */}
        {erroAcao && folha === null && (
          <p role="alert" className="rounded-2xl bg-urucum-claro px-4 py-3 font-bold text-urucum">
            {erroAcao}
          </p>
        )}
      </section>

      <Conversa
        nome={nome}
        lingua={lingua}
        mensagens={mensagens}
        pendentes={pendentes}
        reenviar={(p) => void enviar(p)}
        apagar={(id) => setPendentes((l) => l.filter((x) => x.id !== id))}
        mandar={novoPendente}
      />

      <Folha
        aberta={folha === "recusar"}
        aoFechar={() => setFolha(null)}
        titulo="Recusar este pedido?"
        rotuloFechar="Fechar"
        lang="pt-BR"
        rodape={
          <div className="flex flex-col gap-3 sm:flex-row-reverse">
            <button
              type="button"
              disabled={acao !== null}
              onClick={async () => {
                if (await mudarStatus("recusado")) setFolha(null);
              }}
              className="botao botao-urucum botao-grande"
            >
              {acao === "recusado" && <LoaderCircle className="size-5 animate-spin" aria-hidden />}
              Sim, recusar
            </button>
            <button type="button" onClick={() => setFolha(null)} className="botao botao-claro botao-grande">
              Não, voltar
            </button>
          </div>
        }
      >
        <div className="flex flex-col gap-3 text-lg text-tinta">
          <p>
            {nome} não vai poder viver a experiência com você neste pedido. <strong>Isso não dá para desfazer.</strong>
          </p>
          <p>Se quiser, explique o motivo para ela na conversa.</p>
          {erroAcao && (
            <p role="alert" className="rounded-2xl bg-urucum-claro px-4 py-3 font-bold text-urucum">
              {erroAcao}
            </p>
          )}
        </div>
      </Folha>

      <Folha
        aberta={folha === "realizar"}
        aoFechar={() => setFolha(null)}
        titulo="Experiência realizada"
        rotuloFechar="Fechar"
        lang="pt-BR"
        rodape={
          <div className="flex flex-col gap-3 sm:flex-row-reverse">
            <button type="submit" form="form-valor" disabled={acao !== null} className="botao botao-mata botao-grande">
              {acao === "realizado" ? (
                <LoaderCircle className="size-5 animate-spin" aria-hidden />
              ) : (
                <Check className="size-5" aria-hidden />
              )}
              Confirmar
            </button>
            <button type="button" onClick={() => setFolha(null)} className="botao botao-claro botao-grande">
              Cancelar
            </button>
          </div>
        }
      >
        {folha === "realizar" && (
          <FormValor
            sugestao={sugestao}
            preco={pedido.preco_pessoa}
            pessoas={pedido.pessoas}
            erroAcao={erroAcao}
            confirmar={async (v) => {
              if (await mudarStatus("realizado", v)) setFolha(null);
            }}
          />
        )}
      </Folha>
    </>
  );
}

// "Júlia vai com vocês" · "Procurando" · aviso antes de aceitar
function textoInterprete(p: PedidoGuardia, status: StatusPedido, idioma: string): string {
  if (status === "novo") return `A turista pediu intérprete de ${idioma}. Quando você aceitar, a gente procura uma intérprete.`;
  if (p.interprete?.status === "preenchida") {
    return `${p.interprete.nome ?? "Uma intérprete"} vai com vocês (intérprete de ${idioma}).`;
  }
  if (p.interprete?.status === "expirada") return `Nenhuma intérprete de ${idioma} pôde ir. O encontro segue sem intérprete; as mensagens continuam traduzidas no app.`;
  if (status === "recusado") return `A turista tinha pedido intérprete de ${idioma}.`;
  return `Com intérprete de ${idioma}: procurando.`;
}

// Pergunta o valor recebido (sugestão: preço × pessoas). Vai para valor_total, a renda e o impacto.
function FormValor({
  sugestao,
  preco,
  pessoas,
  erroAcao,
  confirmar,
}: {
  sugestao: number | null;
  preco: number | null;
  pessoas: number | null;
  erroAcao: string | null;
  confirmar: (v: number) => void;
}) {
  const [texto, setTexto] = useState(valorEmTexto(sugestao));
  const [erro, setErro] = useState<string | null>(null);
  const idDica = useId();
  const idErro = useId();

  return (
    <form
      id="form-valor"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const v = lerValor(texto);
        if (v === null) {
          setErro("Escreva só o valor em reais, por exemplo 720 ou 720,50.");
          return;
        }
        setErro(null);
        confirmar(v);
      }}
      className="flex flex-col gap-3"
    >
      <label htmlFor="valor-recebido" className="text-lg font-bold text-tinta">
        Quanto você recebeu, em reais?
      </label>
      <div className="flex items-center gap-2">
        <span className="text-2xl font-bold text-tinta" aria-hidden>
          R$
        </span>
        <input
          id="valor-recebido"
          inputMode="decimal"
          autoComplete="off"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          aria-invalid={erro ? true : undefined}
          aria-describedby={erro ? `${idErro} ${idDica}` : idDica}
          className="campo text-2xl font-bold tabular-nums"
        />
      </div>
      <p id={idDica} className="text-base text-tinta-suave">
        {sugestao !== null && preco && pessoas
          ? `Sugestão: ${reais(preco)} por pessoa × ${pessoasTexto(pessoas)} = ${reais(sugestao)}. `
          : ""}
        Esse valor entra na sua renda do mês e no impacto do Conectaê.
      </p>
      {erro && (
        <p id={idErro} role="alert" className="font-bold text-urucum">
          {erro}
        </p>
      )}
      {erroAcao && (
        <p role="alert" className="rounded-2xl bg-urucum-claro px-4 py-3 font-bold text-urucum">
          {erroAcao}
        </p>
      )}
    </form>
  );
}

function Conversa({
  nome,
  lingua,
  mensagens,
  pendentes,
  reenviar,
  apagar,
  mandar,
}: {
  nome: string;
  lingua: string | null;
  mensagens: Mensagem[];
  pendentes: Pendente[];
  reenviar: (p: Pendente) => void;
  apagar: (id: string) => void;
  mandar: (texto: string, audio?: Gravacao) => void;
}) {
  const lista = useRef<HTMLOListElement>(null);
  const total = mensagens.length + pendentes.length;

  // Mensagem nova: rola para o fim
  useEffect(() => {
    const el = lista.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [total]);

  return (
    <section aria-labelledby="t-conversa" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 id="t-conversa" className="font-display text-3xl text-tinta sm:text-4xl">
          Conversa com {nome}
        </h2>
        <p className="text-tinta-suave">
          {lingua && lingua !== "português"
            ? `Você lê e escreve em português. ${nome} recebe em ${lingua}.`
            : "Vocês duas falam português."}
        </p>
      </div>

      <div className="cartao overflow-hidden p-0">
        <ol
          ref={lista}
          role="log"
          aria-label={`Mensagens com ${nome}`}
          tabIndex={0}
          className="flex max-h-[60dvh] min-h-48 flex-col gap-3 overflow-y-auto p-3 sm:p-4"
        >
          {total === 0 && (
            <li className="m-auto max-w-sm px-4 py-6 text-center text-tinta-suave">
              Ainda não tem mensagens. Escreva para {nome} aqui embaixo.
            </li>
          )}
          {mensagens.map((m) => (
            <Bolha key={m.id} m={m} nome={nome} />
          ))}
          {pendentes.map((p) => (
            <li key={p.id} className="flex justify-end">
              <div
                className={`escuro flex max-w-[90%] flex-col gap-1 rounded-2xl rounded-br-md px-4 py-3 text-creme ${
                  p.estado === "erro" ? "bg-urucum" : "bg-mata/85"
                }`}
              >
                <p className="text-base font-bold">Você</p>
                {p.audio ? (
                  <p className="flex items-center gap-1.5 text-lg">
                    <Mic className="size-5" aria-hidden />
                    Mensagem de voz
                  </p>
                ) : (
                  <p className="whitespace-pre-line text-lg leading-snug">{p.texto}</p>
                )}
                {p.estado === "enviando" ? (
                  <p role="status" className="flex items-center gap-1.5 text-base">
                    <LoaderCircle className="size-4 animate-spin" aria-hidden />
                    {p.audio ? "Enviando, transcrevendo e traduzindo..." : "Enviando e traduzindo..."}
                  </p>
                ) : (
                  <div role="alert" className="flex flex-col gap-1 text-base">
                    <p className="font-bold">
                      Não foi enviada.{p.erro ? ` ${p.erro}` : ""}
                    </p>
                    <div className="flex flex-wrap gap-x-4">
                      <button
                        type="button"
                        onClick={() => reenviar(p)}
                        className="inline-flex min-h-11 items-center gap-1.5 font-bold underline"
                      >
                        <RotateCcw className="size-4" aria-hidden />
                        Tentar de novo
                      </button>
                      <button
                        type="button"
                        onClick={() => apagar(p.id)}
                        className="inline-flex min-h-11 items-center gap-1.5 font-bold underline"
                      >
                        <Trash2 className="size-4" aria-hidden />
                        Apagar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
        <Resposta nome={nome} lingua={lingua} mandar={mandar} />
      </div>
    </section>
  );
}

// Mensagem da turista: já traduzida para o português, com "ver original". Dela: o que ela escreveu.
// Áudio: a transcrição é a legenda.
function Bolha({ m, nome }: { m: Mensagem; nome: string }) {
  const [verOriginal, setVerOriginal] = useState(false);
  const dela = daTurista(m);
  const original = m.texto_original ?? "";
  const texto = dela ? m.texto_traduzido || original : original;
  const traduzida = dela && Boolean(m.texto_traduzido) && m.texto_traduzido !== original && m.idioma_original !== "pt";
  const lingua = linguaDa(m.idioma_original);
  const hora = horaDa(m.criado_em);

  return (
    <li className={`flex ${dela ? "justify-start" : "justify-end"}`}>
      <div
        className={`flex max-w-[90%] flex-col gap-1 rounded-2xl px-4 py-3 ${
          dela ? "rounded-bl-md bg-tinta/[0.07] text-tinta" : "escuro rounded-br-md bg-mata text-creme"
        }`}
      >
        <p className="text-base font-bold">
          {dela ? nome : "Você"}
          {hora && (
            <>
              {" · "}
              <time dateTime={m.criado_em} className="font-medium tabular-nums">
                {hora}
              </time>
            </>
          )}
        </p>
        {m.tipo === "audio" && (
          <p className={`flex items-center gap-1.5 text-base font-bold ${dela ? "text-urucum" : "text-ambar-claro"}`}>
            <Mic className="size-4" aria-hidden />
            Mensagem de voz · transcrição
          </p>
        )}
        <p lang="pt-BR" className="whitespace-pre-line text-lg leading-snug">
          {texto}
        </p>
        {traduzida && (
          <div className="flex flex-wrap items-center gap-x-3 text-base">
            <span className="inline-flex items-center gap-1 font-bold text-urucum">
              <Languages className="size-4" aria-hidden />
              {lingua ? `Traduzido do ${lingua}` : "Traduzido"}
            </span>
            <button
              type="button"
              aria-expanded={verOriginal}
              onClick={() => setVerOriginal((v) => !v)}
              className="inline-flex min-h-11 items-center font-bold text-tinta underline"
            >
              {verOriginal ? "Esconder original" : "Ver original"}
            </button>
          </div>
        )}
        {traduzida && verOriginal && (
          <p lang={m.idioma_original ?? undefined} className="border-t border-tinta/15 pt-2 text-base italic text-tinta-suave">
            {original}
          </p>
        )}
        {dela && texto && (
          <div className="pt-1">
            <BotaoOuvir texto={texto} locale="pt-BR" rotulo="Ouvir" rotuloParar="Parar" />
          </div>
        )}
      </div>
    </li>
  );
}

// Campo para responder: texto ou áudio gravado (vai traduzido para a turista)
function Resposta({ nome, lingua, mandar }: { nome: string; lingua: string | null; mandar: (texto: string, audio?: Gravacao) => void }) {
  const [texto, setTexto] = useState("");
  const gravador = useGravador((g) => mandar("", g));
  const gravando = gravador.estado === "gravando";
  const idDica = useId();

  function enviarTexto(e?: React.FormEvent) {
    e?.preventDefault();
    const limpo = texto.trim();
    if (!limpo) return;
    mandar(limpo);
    setTexto("");
  }

  return (
    <form onSubmit={enviarTexto} className="flex flex-col gap-3 border-t border-tinta/10 p-4 sm:p-5">
      <label htmlFor="resposta" className="text-lg font-bold text-tinta">
        Sua resposta para {nome}
      </label>
      {gravando ? (
        <p role="status" className="flex min-h-24 items-center gap-3 rounded-2xl bg-urucum-claro px-4 text-lg font-bold text-urucum">
          <span className="size-3 animate-pulsar rounded-full bg-urucum" aria-hidden />
          Gravando {mmss(gravador.segundos)}
        </p>
      ) : (
        <textarea
          id="resposta"
          rows={3}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          aria-describedby={idDica}
          placeholder="Escreva em português"
          className="campo resize-y leading-snug"
        />
      )}
      <p id={idDica} className="text-base text-tinta-suave">
        {lingua && lingua !== "português"
          ? `Escreva ou grave em português. ${nome} recebe em ${lingua}.`
          : "Escreva ou grave a sua resposta."}
      </p>
      {gravador.erro && (
        <p role="alert" className="font-bold text-urucum">
          {gravador.erro}
        </p>
      )}
      <div className="flex flex-col gap-3 sm:flex-row">
        {!gravando && (
          <button type="submit" disabled={!texto.trim()} className="botao botao-mata botao-grande">
            <Send className="size-5" aria-hidden />
            Enviar
          </button>
        )}
        <button
          type="button"
          onClick={gravando ? gravador.parar : gravador.gravar}
          disabled={gravador.estado === "pedindo"}
          className={`botao botao-grande ${gravando ? "bg-urucum text-creme hover:bg-urucum-escuro" : "botao-claro"}`}
        >
          {gravando ? (
            <Square className="size-5" fill="currentColor" aria-hidden />
          ) : (
            <Mic className="size-5" aria-hidden />
          )}
          {gravando ? "Parar e enviar o áudio" : gravador.estado === "pedindo" ? "Liberando o microfone..." : "Gravar áudio"}
        </button>
      </div>
    </form>
  );
}
