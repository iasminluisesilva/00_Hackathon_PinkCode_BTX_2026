"use client";

import Link from "next/link";
import { useState } from "react";
import { Clock, ExternalLink, LoaderCircle, Pause, Play, Users } from "lucide-react";
import { formatarDuracao, nomeOnde } from "@/lib/i18n";
import type { ExperienciaGuardia } from "@/lib/painel";
import { EtiquetaOnde } from "../Etiqueta";
import { reais } from "./util";

// E7 · Uma experiência dela: no ar ou pausada, ver como a turista vê, pausar / voltar ao ar
export function CartaoExperiencia({
  exp,
  codigo,
  historiaNoAr,
  pedidos,
}: {
  exp: ExperienciaGuardia;
  codigo: string;
  historiaNoAr: boolean; // com a história fora do ar (E8), nada aparece para as turistas
  pedidos: number;
}) {
  const [publicada, setPublicada] = useState(exp.publicada);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [retorno, setRetorno] = useState<string | null>(null);
  const idTitulo = `exp-${exp.id}`;
  const duracao = formatarDuracao(exp.duracao_min);

  async function alternar() {
    setEnviando(true);
    setErro(null);
    setRetorno(null);
    try {
      const r = await fetch(`/api/experiencias/${encodeURIComponent(exp.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publicada: !publicada }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.erro || "Não deu certo agora. Tente de novo.");
      const agora = j.experiencia?.publicada ?? !publicada;
      setPublicada(agora);
      setRetorno(agora ? "Pronto: a experiência voltou ao ar." : "Pronto: a experiência está pausada. As turistas não veem mais.");
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não deu certo agora. Tente de novo.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <li className="cartao flex flex-col gap-4 p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h2 id={idTitulo} className="text-balance font-display text-3xl leading-tight text-tinta">
          {exp.titulo_pt || "Experiência sem título"}
        </h2>
        <span
          className={`inline-flex shrink-0 items-center rounded-full px-3 py-0.5 text-base font-bold ${
            publicada && historiaNoAr ? "bg-mata-clara text-mata" : "bg-tinta/[0.07] text-tinta"
          }`}
        >
          {!publicada ? "Pausada" : historiaNoAr ? "No ar" : "Fora do ar"}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-tinta">
        <EtiquetaOnde onde={exp.onde} texto={nomeOnde(exp.onde, "pt")} />
        {duracao && (
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-5 text-tinta-suave" aria-hidden />
            {duracao}
          </span>
        )}
        {exp.max_pessoas && (
          <span className="inline-flex items-center gap-1.5">
            <Users className="size-5 text-tinta-suave" aria-hidden />
            até {exp.max_pessoas} pessoas
          </span>
        )}
      </div>

      <p className="text-tinta">
        {exp.preco_pessoa !== null && (
          <>
            <span className="text-2xl font-extrabold">{reais(exp.preco_pessoa)}</span> por pessoa
            {" · "}
          </>
        )}
        {pedidos === 1 ? "1 pedido" : `${pedidos} pedidos`}
      </p>

      {publicada && !historiaNoAr && (
        <p className="text-base text-tinta-suave">A sua história está fora do ar: as turistas não veem esta experiência.</p>
      )}
      {!publicada && <p className="text-base text-tinta-suave">Pausada: as turistas não veem esta experiência.</p>}

      <div className="flex flex-col gap-3 sm:flex-row">
        {publicada && historiaNoAr && (
          <Link href={`/ela/${codigo}`} className="botao botao-claro">
            <ExternalLink className="size-5" aria-hidden />
            Ver como a turista vê
          </Link>
        )}
        <button
          type="button"
          onClick={alternar}
          disabled={enviando}
          className={`botao ${publicada ? "botao-claro" : "botao-mata"}`}
        >
          {enviando ? (
            <LoaderCircle className="size-5 animate-spin" aria-hidden />
          ) : publicada ? (
            <Pause className="size-5" aria-hidden />
          ) : (
            <Play className="size-5" aria-hidden />
          )}
          {publicada ? "Pausar" : "Voltar ao ar"}
        </button>
      </div>

      <div aria-live="polite">{retorno && <p className="font-bold text-mata">{retorno}</p>}</div>
      {erro && (
        <p role="alert" className="rounded-2xl bg-urucum-claro px-4 py-3 font-bold text-urucum">
          {erro}
        </p>
      )}
    </li>
  );
}
