"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, CircleCheck, LoaderCircle, Undo2 } from "lucide-react";

async function postar(vagaId: string, acao: "aceitar" | "desistir", interpreteId: string) {
  const r = await fetch(`/api/vagas/${encodeURIComponent(vagaId)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ acao, interprete_id: interpreteId }),
  });
  const j = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, erro: (j.erro as string | undefined) ?? "Não deu certo agora. Tente de novo." };
}

// I3 · Aceitar vaga. A primeira que aceitar fica com ela; as outras recebem "outra aceitou antes".
// Na demonstração (sem as tabelas), aceitar muda só esta tela.
export function AceitarVaga({
  vagaId,
  interpreteId,
  estado,
  demo,
  guardia,
  quando,
  agenda,
  vagas,
}: {
  vagaId: string;
  interpreteId: string;
  estado: "aberta" | "minha" | "outra";
  demo: boolean;
  guardia: string;
  quando: string;
  agenda: string;
  vagas: string;
}) {
  const [agora, setAgora] = useState(estado);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function aceitar() {
    setEnviando(true);
    setErro(null);
    if (demo) {
      setAgora("minha");
      setEnviando(false);
      return;
    }
    const r = await postar(vagaId, "aceitar", interpreteId);
    setEnviando(false);
    if (r.ok) setAgora("minha");
    else if (r.status === 409) setAgora("outra");
    else setErro(r.erro);
  }

  if (agora === "minha") {
    return (
      <div className="flex flex-col gap-3" aria-live="polite">
        <p className="flex items-start gap-3 rounded-2xl bg-mata-clara px-4 py-3 text-lg font-bold text-mata">
          <CircleCheck className="mt-1 size-5 shrink-0" aria-hidden />
          <span>
            A vaga é sua. Você vai com {guardia} {quando}.
            {demo && <span className="block font-medium">Demonstração: nada foi salvo.</span>}
          </span>
        </p>
        {!demo && (
          <Link href={agenda} className="botao botao-claro botao-grande sm:w-fit">
            Ver minha agenda
          </Link>
        )}
      </div>
    );
  }
  if (agora === "outra") {
    return (
      <div className="flex flex-col gap-3" aria-live="polite">
        <p className="rounded-2xl bg-tinta/[0.07] px-4 py-3 text-lg text-tinta">
          Outra intérprete aceitou esta vaga antes de você. Novas vagas aparecem no mural.
        </p>
        <Link href={vagas} className="botao botao-mata botao-grande sm:w-fit">
          Ver vagas
        </Link>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-3">
      <p className="text-xl font-bold text-tinta">Você pode ir {quando}?</p>
      <button type="button" onClick={() => void aceitar()} disabled={enviando} className="botao botao-mata botao-grande sm:w-fit">
        {enviando ? <LoaderCircle className="size-5 animate-spin" aria-hidden /> : <Check className="size-5" aria-hidden />}
        Aceitar vaga
      </button>
      <p className="text-base text-tinta-suave">A primeira que aceitar fica com a vaga. Ela some do mural das outras.</p>
      {erro && (
        <p role="alert" className="rounded-2xl bg-urucum-claro px-4 py-3 font-bold text-urucum">
          {erro}
        </p>
      )}
    </div>
  );
}

// I4 · "Não vou conseguir ir": pede confirmação, devolve a vaga para o mural e avisa a equipe
export function DevolverVaga({ vagaId, interpreteId }: { vagaId: string; interpreteId: string }) {
  const router = useRouter();
  const [confirmando, setConfirmando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function devolver() {
    setEnviando(true);
    setErro(null);
    const r = await postar(vagaId, "desistir", interpreteId);
    setEnviando(false);
    if (r.ok) router.refresh();
    else setErro(r.erro);
  }

  if (!confirmando) {
    return (
      <button
        type="button"
        onClick={() => setConfirmando(true)}
        className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full px-2 font-bold text-urucum underline-offset-4 hover:underline"
      >
        <Undo2 className="size-5" aria-hidden />
        Não vou conseguir ir
      </button>
    );
  }
  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-urucum-claro p-4">
      <p className="font-bold text-tinta">A vaga volta para o mural e a equipe é avisada. Quer mesmo devolver?</p>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => void devolver()} disabled={enviando} className="botao botao-urucum min-h-11 px-4">
          {enviando && <LoaderCircle className="size-5 animate-spin" aria-hidden />}
          Sim, devolver a vaga
        </button>
        <button type="button" onClick={() => setConfirmando(false)} className="botao botao-claro min-h-11 px-4">
          Não, eu vou
        </button>
      </div>
      {erro && (
        <p role="alert" className="font-bold text-urucum">
          {erro}
        </p>
      )}
    </div>
  );
}
