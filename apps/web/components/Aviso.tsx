"use client";

import Link from "next/link";
import { Sol } from "./Padroes";
import { usePreferencias } from "./Preferencias";

// Estados de erro e "não encontrada", no idioma da turista
export function AvisoPagina({ tipo, tentar }: { tipo: "erro" | "nao-encontrada"; tentar?: () => void }) {
  const { t } = usePreferencias();
  return (
    <div className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center gap-5 px-6 py-20 text-center">
      <Sol className="size-24" cor={tipo === "erro" ? "#a12104" : "#de8f05"} />
      <h1 className="font-display text-4xl leading-tight text-tinta">{tipo === "erro" ? t.erroTitulo : t.naoEncontrada}</h1>
      {tipo === "erro" && <p className="text-lg text-tinta-suave">{t.erroTexto}</p>}
      <div className="flex flex-wrap justify-center gap-3">
        {tentar && (
          <button type="button" onClick={tentar} className="botao botao-urucum">
            {t.tentar}
          </button>
        )}
        <Link href="/" className="botao botao-claro">
          {t.voltar}
        </Link>
      </div>
    </div>
  );
}
