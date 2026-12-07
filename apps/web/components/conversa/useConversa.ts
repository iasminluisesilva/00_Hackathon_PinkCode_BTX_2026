"use client";

import { useCallback, useEffect, useState } from "react";
import type { Gravacao } from "@/components/cadastro/useGravador";
import { limparRascunho, registrarConversa, useRascunho } from "@/lib/conversas-locais";
import { parceiroSalvo } from "@/lib/parceiro-local";
import type { Idioma, ItemVitrine, Mensagem, Pedido, Saber } from "@/lib/tipos";

// Lógica da conversa do app, sem visual: carrega, pergunta por novidades a cada 2 s e
// envia texto ou áudio pela /api/chat. Usada pela /conversa e pelo modo pitch (/pitch).

export type Papel = "turista" | "anfitria";
export type Dados = { pedido: Pedido; mensagens: Mensagem[] };
export type Inicio =
  | { tipo: "demo" }
  | { tipo: "pedido"; id: string }
  | { tipo: "nova"; item: ItemVitrine };

export type Pendente = {
  id: string;
  papel: Papel;
  texto: string;
  audio?: Gravacao;
  estado: "enviando" | "erro";
  erro?: string;
};

export const ehIdioma = (l: string | null | undefined): l is Idioma =>
  l === "pt" || l === "en" || l === "es";
export const daTurista = (m: { direcao: Mensagem["direcao"] }) =>
  m.direcao === "turista_para_anfitria";

// Junta o que veio do servidor com o que já está na tela (mensagens nunca somem)
function juntar(atual: Mensagem[], novas: Mensagem[]): Mensagem[] {
  const porId = new Map(atual.map((m) => [m.id, m]));
  for (const m of novas) porId.set(m.id, m);
  return [...porId.values()].sort((a, b) =>
    a.criado_em.localeCompare(b.criado_em),
  );
}

// T6: guarda a conversa na lista do aparelho (/conversas), com a hora da última mensagem
function lembrar(d: Dados, saber?: Saber) {
  const e = d.pedido.experiencia;
  registrarConversa({
    pedidoId: d.pedido.id,
    codigo: d.pedido.anfitria.codigo,
    titulo: e.titulo_pt,
    titulos: { pt: e.titulo_pt, en: e.titulo_en ?? undefined, es: e.titulo_es ?? undefined },
    nomeDela: d.pedido.anfitria.nome,
    saber,
    atualizadoEm: d.mensagens.at(-1)?.criado_em ?? d.pedido.criado_em,
  });
}

function urlInicial(inicio: Inicio): string | null {
  if (inicio.tipo === "demo") return "/api/chat?turista=demo-sofia";
  if (inicio.tipo === "pedido")
    return `/api/chat?pedido_id=${encodeURIComponent(inicio.id)}`;
  return null;
}

export function useConversa(
  inicio: Inicio,
  {
    rota = "/conversa",
    nomePadrao = "",
  }: {
    // Página que mostra a conversa: a URL vira `${rota}?pedido=<id>` quando o pedido abre
    rota?: string;
    // Nome da turista quando ninguém digitou nem veio do pedido rápido
    nomePadrao?: string;
  } = {},
) {
  const url = urlInicial(inicio);
  const [estado, setEstado] = useState<"carregando" | "pronta" | "erro">(
    url ? "carregando" : "pronta",
  );
  const [naoAchou, setNaoAchou] = useState(false);
  const [tentativa, setTentativa] = useState(0);
  const [dados, setDados] = useState<Dados | null>(null);
  const [pendentes, setPendentes] = useState<Pendente[]>([]);
  // T5 · Pedido rápido: nome, pessoas, data, necessidades e a mensagem pronta vêm da aba (sessionStorage)
  const rascunho = useRascunho(inicio.tipo === "nova" ? inicio.item.codigo : null);
  const [nomeDigitado, setNomeTurista] = useState<string | null>(null);
  const nomeTurista = nomeDigitado ?? rascunho?.nome ?? nomePadrao;
  const pedidoId = dados?.pedido.id ?? null;
  // A conversa de exemplo já aparece na lista (/conversas); as outras entram quando abrem ou mandam
  const lembrarAoAbrir = inicio.tipo === "pedido";

  const receber = useCallback((novo: Dados) => {
    setDados((d) => ({
      pedido: novo.pedido,
      mensagens: juntar(d?.mensagens ?? [], novo.mensagens),
    }));
  }, []);

  // Primeira carga
  useEffect(() => {
    if (!url) return;
    const controle = new AbortController();
    fetch(url, { signal: controle.signal, cache: "no-store" })
      .then(async (r) => {
        const j = await r.json().catch(() => ({}));
        if (!r.ok) {
          setNaoAchou(r.status === 404);
          throw new Error(j.erro ?? "");
        }
        receber(j as Dados);
        if (lembrarAoAbrir) lembrar(j as Dados);
        setEstado("pronta");
      })
      .catch(() => {
        if (!controle.signal.aborted) setEstado("erro");
      });
    return () => controle.abort();
  }, [url, tentativa, receber, lembrarAoAbrir]);

  // Tempo real: pedidos e mensagens não são públicos no Supabase, então pergunta a cada 2 s (API.md)
  useEffect(() => {
    if (!pedidoId) return;
    let vivo = true;
    const id = setInterval(async () => {
      if (document.hidden) return;
      try {
        const r = await fetch(
          `/api/chat?pedido_id=${encodeURIComponent(pedidoId)}`,
          { cache: "no-store" },
        );
        if (r.ok && vivo) receber((await r.json()) as Dados);
      } catch {
        // sem rede: tenta de novo no próximo ciclo
      }
    }, 2000);
    return () => {
      vivo = false;
      clearInterval(id);
    };
  }, [pedidoId, receber]);

  async function reenviar(p: Pendente) {
    setPendentes((lista) => [
      ...lista.filter((x) => x.id !== p.id),
      { ...p, estado: "enviando", erro: undefined },
    ]);
    try {
      const base: Record<string, string> = { papel: p.papel };
      if (pedidoId) base.pedido_id = pedidoId;
      else if (inicio.tipo === "nova") {
        base.codigo = inicio.item.codigo;
        if (nomeTurista.trim()) base.nome = nomeTurista.trim();
        // T5: os dados do pedido rápido vão junto da 1ª mensagem e ficam gravados no pedido
        if (rascunho) {
          base.pessoas = String(rascunho.pessoas);
          if (rascunho.data) base.data_desejada = rascunho.data;
          if (rascunho.necessidades) base.necessidades = rascunho.necessidades;
          if (rascunho.interprete) base.interprete = rascunho.interprete;
        }
        // Hotel, hostel ou Airbnb que indicou (link ?p= dos últimos 30 dias): fica gravado no pedido
        const parceiro = parceiroSalvo();
        if (parceiro) base.parceiro = parceiro.slug;
      }
      let r: Response;
      if (p.audio) {
        const form = new FormData();
        for (const [k, v] of Object.entries(base)) form.append(k, v);
        form.append("audio", p.audio.blob, `mensagem.${p.audio.ext}`);
        r = await fetch("/api/chat", { method: "POST", body: form });
      } else {
        r = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...base, texto: p.texto }),
        });
      }
      const j = await r.json().catch(() => ({}));
      if (!r.ok || j.status !== "ok") throw new Error(j.erro ?? j.motivo ?? "");
      if (!pedidoId) window.history.replaceState(null, "", `${rota}?pedido=${j.pedido.id}`);
      receber({ pedido: j.pedido, mensagens: [j.mensagem] });
      if (inicio.tipo !== "demo") {
        lembrar({ pedido: j.pedido, mensagens: [j.mensagem] }, inicio.tipo === "nova" ? inicio.item.saber : undefined);
      }
      if (!pedidoId && inicio.tipo === "nova") limparRascunho(inicio.item.codigo);
      setPendentes((lista) => lista.filter((x) => x.id !== p.id));
    } catch (e) {
      const erro = e instanceof Error && e.message ? e.message : undefined;
      setPendentes((lista) =>
        lista.map((x) => (x.id === p.id ? { ...x, estado: "erro", erro } : x)),
      );
    }
  }

  const enviar = (papel: Papel, texto: string, audio?: Gravacao) =>
    reenviar({ id: `tmp-${Date.now()}`, papel, texto, audio, estado: "enviando" });

  const apagar = (id: string) =>
    setPendentes((lista) => lista.filter((x) => x.id !== id));

  const tentarDeNovo = () => {
    setEstado("carregando");
    setTentativa((n) => n + 1);
  };

  return {
    estado,
    naoAchou,
    tentarDeNovo,
    dados,
    pedidoId,
    pendentes,
    enviar,
    reenviar,
    apagar,
    rascunho,
    nomeTurista,
    setNomeTurista,
  };
}
