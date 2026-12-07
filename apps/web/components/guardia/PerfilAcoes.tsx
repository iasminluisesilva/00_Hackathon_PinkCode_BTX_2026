"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Info, LoaderCircle, Trash2 } from "lucide-react";
import type { Empreendedora } from "@/lib/tipos";
import { BotaoOuvir } from "../BotaoOuvir";
import { Folha } from "../Folha";
import { Padrao } from "../Padroes";
import { RESPOSTAS_EMPREENDEDORA } from "./util";

async function salvarPerfil(codigo: string, corpo: Record<string, unknown>) {
  const r = await fetch(`/api/guardia/${encodeURIComponent(codigo)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(corpo),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.erro || "Não deu certo agora. Tente de novo.");
  return j as { salvo: boolean; aviso?: string };
}

const PERGUNTA = "Você se considera empreendedora?";

// E8 · Pergunta de novo, depois da primeira experiência realizada (mede o impacto, P1)
export function PerguntaEmpreendedora({ codigo, inicial }: { codigo: string; inicial: Empreendedora | null }) {
  const [resposta, setResposta] = useState<Empreendedora | null>(inicial);
  const [enviando, setEnviando] = useState<Empreendedora | null>(null);
  const [retorno, setRetorno] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  async function responder(v: Empreendedora) {
    setEnviando(v);
    setErro(null);
    setAviso(null);
    setRetorno(null);
    try {
      const j = await salvarPerfil(codigo, { se_ve_empreendedora: v });
      setResposta(v);
      if (j.salvo) setRetorno("Obrigada! Sua resposta foi guardada.");
      else setAviso(j.aviso ?? "Sua resposta ainda não pôde ser guardada.");
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não deu certo agora. Tente de novo.");
    } finally {
      setEnviando(null);
    }
  }

  return (
    <section aria-labelledby="t-empreendedora" className="relative overflow-hidden rounded-card bg-ambar p-6 text-tinta">
      <Padrao variante="pontos" cor="#e9a02a" />
      <div className="relative flex flex-col gap-4">
        <p className="text-lg font-bold">Agora que você já recebeu turistas, uma pergunta:</p>
        <h2 id="t-empreendedora" className="text-balance font-display text-4xl leading-tight">
          {PERGUNTA}
        </h2>
        <div>
          <BotaoOuvir texto={PERGUNTA} locale="pt-BR" rotulo="Ouvir a pergunta" rotuloParar="Parar" />
        </div>
        <div role="group" aria-labelledby="t-empreendedora" className="flex flex-col gap-3 sm:flex-row">
          {RESPOSTAS_EMPREENDEDORA.map(({ valor, rotulo }) => {
            const marcada = resposta === valor;
            return (
              <button
                key={valor}
                type="button"
                aria-pressed={marcada}
                disabled={enviando !== null}
                onClick={() => void responder(valor)}
                className={`botao botao-grande ${marcada ? "bg-tinta text-areia" : "bg-creme text-tinta hover:bg-white"}`}
              >
                {enviando === valor ? (
                  <LoaderCircle className="size-5 animate-spin" aria-hidden />
                ) : (
                  marcada && <Check className="size-5" aria-hidden />
                )}
                {rotulo}
              </button>
            );
          })}
        </div>
        <div aria-live="polite">
          {retorno && <p className="font-bold">{retorno}</p>}
          {aviso && (
            <p className="flex items-start gap-2 rounded-2xl bg-creme px-4 py-3">
              <Info className="mt-1 size-5 shrink-0" aria-hidden />
              {aviso}
            </p>
          )}
        </div>
        {erro && (
          <p role="alert" className="rounded-2xl bg-creme px-4 py-3 font-bold text-urucum">
            {erro}
          </p>
        )}
      </div>
    </section>
  );
}

// E8 · Apagar minha história: tira do ar (autorizou_publicacao = false), sem apagar de vez.
// Perfil de exemplo da demo não apaga: só mostra o aviso.
export function ApagarHistoria({ codigo, exemplo, noAr }: { codigo: string; exemplo: boolean; noAr: boolean }) {
  const router = useRouter();
  const [aberta, setAberta] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  async function tirarDoAr() {
    setEnviando(true);
    setErro(null);
    try {
      await salvarPerfil(codigo, { autorizou_publicacao: false });
      setAberta(false);
      setAviso("Pronto. A sua história saiu do ar.");
      router.refresh();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não deu certo agora. Tente de novo.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      {noAr ? (
        <p className="text-tinta-suave">A sua página sai do ar e as turistas não veem mais a sua história.</p>
      ) : (
        <p className="text-tinta-suave">A sua história está fora do ar: as turistas não veem a sua página.</p>
      )}
      {noAr && (
        <button
          type="button"
          onClick={() => {
            setErro(null);
            if (exemplo) {
              setAviso(
                "Este é um perfil de demonstração e não pode ser apagado. No seu perfil de verdade, este botão tira a sua história do ar.",
              );
            } else {
              setAviso(null);
              setAberta(true);
            }
          }}
          className="botao botao-claro botao-grande text-urucum sm:w-fit"
        >
          <Trash2 className="size-5" aria-hidden />
          Apagar minha história
        </button>
      )}
      <div aria-live="polite">
        {aviso && (
          <p className="flex items-start gap-3 rounded-2xl bg-ambar-claro px-4 py-3 text-tinta">
            <Info className="mt-1 size-5 shrink-0" aria-hidden />
            {aviso}
          </p>
        )}
      </div>

      <Folha
        aberta={aberta}
        aoFechar={() => setAberta(false)}
        titulo="Apagar minha história?"
        rotuloFechar="Fechar"
        lang="pt-BR"
        rodape={
          <div className="flex flex-col gap-3 sm:flex-row-reverse">
            <button type="button" onClick={tirarDoAr} disabled={enviando} className="botao botao-urucum botao-grande">
              {enviando && <LoaderCircle className="size-5 animate-spin" aria-hidden />}
              Sim, tirar do ar
            </button>
            <button type="button" onClick={() => setAberta(false)} className="botao botao-claro botao-grande">
              Não, voltar
            </button>
          </div>
        }
      >
        <div className="flex flex-col gap-3 text-lg text-tinta">
          <p>
            A sua história, a sua voz e as suas experiências <strong>saem do ar</strong>: as turistas não vão mais ver
            a sua página.
          </p>
          <p>
            Nada é apagado de vez: fica guardado, e você pode voltar quando quiser, regravando a sua história.
          </p>
          {erro && (
            <p role="alert" className="rounded-2xl bg-urucum-claro px-4 py-3 font-bold text-urucum">
              {erro}
            </p>
          )}
        </div>
      </Folha>
    </>
  );
}
