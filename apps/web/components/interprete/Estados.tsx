"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { Info } from "lucide-react";
import { Carregando } from "../guardia/Estados";
import { Sol } from "../Padroes";
import { CHAVE_INTERPRETE, ID_VALIDO } from "./util";

// Sem ?interprete= na URL: usa o perfil guardado no aparelho ou volta para a entrada
export function SemId() {
  const router = useRouter();
  const caminho = usePathname();
  const params = useSearchParams();

  useEffect(() => {
    let id: string | null = null;
    try {
      id = localStorage.getItem(CHAVE_INTERPRETE);
    } catch {
      // sem armazenamento no navegador
    }
    if (id && ID_VALIDO.test(id)) {
      const p = new URLSearchParams(params.toString());
      p.set("interprete", id);
      router.replace(`${caminho}?${p}`);
    } else {
      router.replace("/interprete");
    }
  }, [router, caminho, params]);

  return <Carregando texto="Abrindo o seu painel..." />;
}

export function NaoEncontrada({ oQue = "perfil" }: { oQue?: "perfil" | "vaga" }) {
  const params = useSearchParams();
  const id = params.get("interprete");
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-5 py-12 text-center">
      <Sol className="size-24" cor="#de8f05" />
      <h1 className="text-balance font-display text-4xl leading-tight text-tinta">
        {oQue === "perfil" ? "Não encontramos esse perfil." : "Não encontramos essa vaga."}
      </h1>
      <p className="max-w-md text-pretty text-lg text-tinta-suave">
        {oQue === "perfil"
          ? "Escolha de novo como entrar."
          : "Ela pode ser de outro idioma ou já ter sido preenchida. Veja as vagas abertas para você."}
      </p>
      <Link
        href={oQue === "vaga" && id ? `/interprete/vagas?interprete=${encodeURIComponent(id)}` : "/interprete"}
        className="botao botao-mata botao-grande"
      >
        {oQue === "perfil" ? "Escolher perfil" : "Ver vagas"}
      </Link>
    </div>
  );
}

// Migração ainda não rodou (ou sem Supabase): nada do que ela fizer fica salvo
export function AvisoDemoInterprete() {
  return (
    <p className="flex items-start gap-3 rounded-2xl bg-ambar-claro px-4 py-3 text-tinta">
      <Info className="mt-1 size-5 shrink-0" aria-hidden />
      <span>
        Modo de demonstração: as vagas são de exemplo e aceitar uma vaga muda só esta tela. (Equipe: rodar
        database/migracao_interpretes.sql para as vagas de verdade.)
      </span>
    </p>
  );
}
