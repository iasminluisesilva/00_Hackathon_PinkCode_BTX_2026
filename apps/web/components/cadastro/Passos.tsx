"use client";

import { Plus, X } from "lucide-react";

export const MAX_PASSOS = 4;
const VAZIOS = ["", "", ""];

// E3 · "O que a turista vai viver": 3 ou 4 frases curtas, editáveis (vão para passos_pt)
export function Passos({ passos, mudar }: { passos: string[] | undefined; mudar: (p: string[]) => void }) {
  const lista = passos?.length ? passos : VAZIOS;

  function focar(k: number) {
    setTimeout(() => document.getElementById(`passo-${k}`)?.focus());
  }

  function tirar(k: number) {
    mudar(lista.filter((_, j) => j !== k));
    focar(Math.max(0, k - 1));
  }

  function juntar() {
    mudar([...lista, ""]);
    focar(lista.length);
  }

  return (
    <section aria-labelledby="t-passos" className="cartao flex flex-col gap-5 p-5 sm:p-7">
      <div>
        <h2 id="t-passos" className="font-display text-3xl text-tinta">
          O que a turista vai viver
        </h2>
        <p className="text-tinta-suave">De 3 a 4 frases curtas, na ordem em que acontecem. Elas aparecem na sua página.</p>
      </div>

      <ol className="flex flex-col gap-4">
        {lista.map((p, k) => (
          <li key={k} className="flex flex-col gap-2">
            <div className="flex min-h-11 items-center justify-between gap-3">
              <label htmlFor={`passo-${k}`} className="flex items-center gap-2 font-bold text-tinta">
                <span aria-hidden className="grid size-8 place-items-center rounded-full bg-ambar text-base font-extrabold text-tinta">
                  {k + 1}
                </span>
                Passo {k + 1}
              </label>
              {lista.length > 1 && (
                <button
                  type="button"
                  onClick={() => tirar(k)}
                  aria-label={`Tirar o passo ${k + 1}`}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 font-bold text-urucum hover:underline"
                >
                  <X className="size-4" aria-hidden />
                  Tirar
                </button>
              )}
            </div>
            <input
              id={`passo-${k}`}
              className="campo"
              value={p}
              maxLength={160}
              onChange={(e) => mudar(lista.map((x, j) => (j === k ? e.target.value : x)))}
              placeholder={k === 0 ? "Ex.: Ela conta de onde vem cada tempero" : undefined}
            />
          </li>
        ))}
      </ol>

      {lista.length < MAX_PASSOS && (
        <button type="button" onClick={juntar} className="botao botao-claro w-fit">
          <Plus className="size-5" aria-hidden />
          Adicionar um passo
        </button>
      )}
    </section>
  );
}
