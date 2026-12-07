"use client";

import { useSyncExternalStore } from "react";
import { parceiroPorSlug, VALIDADE_DIAS, type Parceiro } from "./parceiros";

// O parceiro que trouxe a turista (link /?p=<slug> do QR), guardado neste aparelho por 30 dias.
// Vale o último link usado. Vai junto da 1ª mensagem e fica gravado no pedido (docs/PARCEIROS.md).
// Mesmo padrão das Salvas: o servidor e a hidratação veem "sem parceiro" e só depois o salvo.
const CHAVE = "parceiro";
const VALIDADE_MS = VALIDADE_DIAS * 24 * 60 * 60 * 1000;
const ouvintes = new Set<() => void>();
let cache: { bruto: string | null; valor: Parceiro | null } | null = null;

function ler(): Parceiro | null {
  let bruto: string | null = null;
  try {
    bruto = localStorage.getItem(CHAVE);
  } catch {
    return null;
  }
  if (cache?.bruto === bruto) return cache.valor;
  let valor: Parceiro | null = null;
  try {
    const v = JSON.parse(bruto ?? "null") as { slug?: unknown; em?: unknown } | null;
    if (v && typeof v.em === "number" && Date.now() - v.em < VALIDADE_MS) valor = parceiroPorSlug(v.slug);
  } catch {
    valor = null;
  }
  cache = { bruto, valor };
  return valor;
}

function assinar(f: () => void) {
  ouvintes.add(f);
  const aoMudar = (e: StorageEvent) => {
    if (e.key === CHAVE) f();
  };
  window.addEventListener("storage", aoMudar);
  return () => {
    ouvintes.delete(f);
    window.removeEventListener("storage", aoMudar);
  };
}

// Chamado ao abrir o site por um link com ?p=. Slug que não é de parceiro é ignorado.
export function registrarParceiro(slug: string) {
  const p = parceiroPorSlug(slug);
  if (!p) return;
  try {
    localStorage.setItem(CHAVE, JSON.stringify({ slug: p.slug, em: Date.now() }));
  } catch {
    return;
  }
  ouvintes.forEach((f) => f());
}

// Leitura fora de componente (na hora de mandar a 1ª mensagem)
export const parceiroSalvo = (): Parceiro | null => (typeof window === "undefined" ? null : ler());

export function useParceiro(): Parceiro | null {
  return useSyncExternalStore(assinar, ler, () => null);
}
