"use client";

import { useSyncExternalStore } from "react";

// T7 · Salvas: códigos das experiências marcadas com ♡, guardados no próprio navegador (sem login).
// Mesmo padrão das Preferências: o servidor e a hidratação veem a lista vazia e só depois a salva.
const CHAVE = "salvas";
const VAZIA: string[] = [];
const ouvintes = new Set<() => void>();
let lista: string[] | null = null;

function ler(): string[] {
  if (lista) return lista;
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE) ?? "[]");
    lista = Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    lista = [];
  }
  return lista;
}

function assinar(f: () => void) {
  ouvintes.add(f);
  // Outra aba salvou ou tirou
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

export function alternarSalva(codigo: string) {
  const atual = ler();
  lista = atual.includes(codigo) ? atual.filter((c) => c !== codigo) : [codigo, ...atual];
  localStorage.setItem(CHAVE, JSON.stringify(lista));
  ouvintes.forEach((f) => f());
}

export function useSalvas(): string[] {
  return useSyncExternalStore(assinar, ler, () => VAZIA);
}
