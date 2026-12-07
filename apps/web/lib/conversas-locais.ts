"use client";

import { useSyncExternalStore } from "react";
import type { Idioma, Saber } from "./tipos";
import { idiomaInterprete, type IdiomaInterprete } from "./precos";

// T6 · Conversas: as conversas que a turista abriu neste navegador (sem login), guardadas pelo
// chat (/conversa) depois de cada envio e ao abrir ?pedido=. Mesmo padrão de lib/salvas.ts:
// o servidor e a hidratação veem a lista vazia e só depois a salva.
export type ConversaLocal = {
  pedidoId: string;
  codigo: string; // código dela (#012)
  titulo: string; // título da experiência em português (reserva)
  titulos?: Partial<Record<Idioma, string>>;
  nomeDela: string;
  saber?: Saber; // para a ilustração (Retrato)
  atualizadoEm: string; // ISO: última mensagem
};

const CHAVE = "conversas";
const LIMITE = 50;
const VAZIA: ConversaLocal[] = [];
const ouvintes = new Set<() => void>();
let lista: ConversaLocal[] | null = null;

const tempo = (iso: string) => Date.parse(iso) || 0;

function valida(x: unknown): x is ConversaLocal {
  if (!x || typeof x !== "object") return false;
  const c = x as Record<string, unknown>;
  return ["pedidoId", "codigo", "titulo", "nomeDela", "atualizadoEm"].every((k) => typeof c[k] === "string");
}

function ler(): ConversaLocal[] {
  if (lista) return lista;
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE) ?? "[]");
    lista = Array.isArray(v) ? v.filter(valida) : [];
  } catch {
    lista = [];
  }
  return lista;
}

function assinar(f: () => void) {
  ouvintes.add(f);
  // Outra aba abriu ou continuou uma conversa
  const aoMudar = (e: StorageEvent) => {
    if (e.key !== CHAVE) return;
    lista = null;
    f();
  };
  window.addEventListener("storage", aoMudar);
  return () => {
    ouvintes.delete(f);
    window.removeEventListener("storage", aoMudar);
  };
}

// Grava ou atualiza a conversa (pelo pedido). A mais recente fica no topo.
export function registrarConversa(c: ConversaLocal) {
  const atual = ler();
  const antes = atual.find((x) => x.pedidoId === c.pedidoId);
  const nova: ConversaLocal = {
    ...c,
    titulos: { ...antes?.titulos, ...c.titulos },
    saber: c.saber ?? antes?.saber,
    atualizadoEm: antes && tempo(antes.atualizadoEm) > tempo(c.atualizadoEm) ? antes.atualizadoEm : c.atualizadoEm,
  };
  lista = [nova, ...atual.filter((x) => x.pedidoId !== c.pedidoId)]
    .sort((a, b) => tempo(b.atualizadoEm) - tempo(a.atualizadoEm))
    .slice(0, LIMITE);
  try {
    localStorage.setItem(CHAVE, JSON.stringify(lista));
  } catch {
    // navegador sem espaço ou em modo restrito: a lista vale só nesta visita
  }
  ouvintes.forEach((f) => f());
}

export function useConversasLocais(): ConversaLocal[] {
  return useSyncExternalStore(assinar, ler, () => VAZIA);
}

// T5 → chat: o pedido rápido (nome, pessoas, data, necessidades e a mensagem pronta) vai para
// /conversa pelo sessionStorage da aba, e não pela URL: nome e necessidade de acessibilidade
// são dados pessoais e não devem ficar no histórico nem nos logs do servidor.
export type Rascunho = {
  nome: string;
  pessoas: number;
  data?: string; // YYYY-MM-DD
  necessidades?: string;
  interprete?: IdiomaInterprete; // R2: intérprete de inglês, espanhol ou Libras (sem: ninguém traduz no encontro; as mensagens o app traduz)
  mensagem: string;
};

const chaveRascunho = (codigo: string) => `pedido-rapido:${codigo}`;
const ouvintesRascunho = new Set<() => void>();
let cacheRascunho: { chave: string; bruto: string | null; valor: Rascunho | null } | null = null;

function lerRascunho(codigo: string): Rascunho | null {
  const chave = chaveRascunho(codigo);
  let bruto: string | null = null;
  try {
    bruto = sessionStorage.getItem(chave);
  } catch {
    bruto = null;
  }
  // Mesmo objeto enquanto nada mudar (exigência do useSyncExternalStore)
  if (cacheRascunho?.chave === chave && cacheRascunho.bruto === bruto) return cacheRascunho.valor;
  let valor: Rascunho | null = null;
  try {
    const v = bruto ? JSON.parse(bruto) : null;
    if (v && typeof v.nome === "string" && typeof v.mensagem === "string" && Number.isInteger(v.pessoas)) {
      valor = {
        nome: v.nome,
        pessoas: v.pessoas,
        mensagem: v.mensagem,
        data: typeof v.data === "string" ? v.data : undefined,
        necessidades: typeof v.necessidades === "string" ? v.necessidades : undefined,
        interprete: idiomaInterprete(v.interprete) ?? undefined,
      };
    }
  } catch {
    valor = null;
  }
  cacheRascunho = { chave, bruto, valor };
  return valor;
}

function assinarRascunho(f: () => void) {
  ouvintesRascunho.add(f);
  return () => {
    ouvintesRascunho.delete(f);
  };
}

export function guardarRascunho(codigo: string, r: Rascunho) {
  try {
    sessionStorage.setItem(chaveRascunho(codigo), JSON.stringify(r));
  } catch {
    // sem sessionStorage: o chat abre com a mensagem padrão
  }
  ouvintesRascunho.forEach((f) => f());
}

export function limparRascunho(codigo: string) {
  try {
    sessionStorage.removeItem(chaveRascunho(codigo));
  } catch {
    // nada a limpar
  }
  ouvintesRascunho.forEach((f) => f());
}

export function useRascunho(codigo: string | null): Rascunho | null {
  return useSyncExternalStore(
    assinarRascunho,
    () => (codigo ? lerRascunho(codigo) : null),
    () => null,
  );
}
