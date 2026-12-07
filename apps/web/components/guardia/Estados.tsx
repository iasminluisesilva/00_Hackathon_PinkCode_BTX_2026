"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { RotateCcw } from "lucide-react";
import { Sol } from "../Padroes";
import { CHAVE_GUARDIA, CODIGO_VALIDO } from "./util";

// Sem ?codigo= na URL: usa o perfil guardado no aparelho (escolhido na E0) ou volta para a E0
export function SemCodigo() {
  const router = useRouter();
  const caminho = usePathname();
  const params = useSearchParams();

  useEffect(() => {
    let codigo: string | null = null;
    try {
      codigo = localStorage.getItem(CHAVE_GUARDIA);
    } catch {
      // sem armazenamento no navegador
    }
    if (codigo && CODIGO_VALIDO.test(codigo)) {
      const p = new URLSearchParams(params.toString());
      p.set("codigo", codigo);
      router.replace(`${caminho}?${p}`);
    } else {
      router.replace("/guardia");
    }
  }, [router, caminho, params]);

  return <Carregando texto="Abrindo o seu painel..." />;
}

export function Carregando({ texto = "Carregando..." }: { texto?: string }) {
  return (
    <div role="status" className="flex flex-col gap-6">
      <span className="sr-only">{texto}</span>
      <div aria-hidden className="h-12 w-2/3 animate-pulsar rounded-lg bg-areia-escura" />
      <div aria-hidden className="h-6 w-1/2 animate-pulsar rounded bg-areia-escura" />
      {/* Um bloco e duas linhas de cartão: o desenho do painel novo (e perto das listas) */}
      <div aria-hidden className="flex flex-col gap-3">
        <div className="h-48 animate-pulsar rounded-[1.75rem] bg-areia-escura" />
        <div className="h-20 animate-pulsar rounded-card bg-areia-escura" />
        <div className="h-20 animate-pulsar rounded-card bg-areia-escura" />
      </div>
    </div>
  );
}

function Aviso({ titulo, texto, children }: { titulo: string; texto: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-5 py-12 text-center">
      <Sol className="size-24" cor="#de8f05" />
      <h1 className="text-balance font-display text-4xl leading-tight text-tinta">{titulo}</h1>
      <p className="max-w-md text-pretty text-lg text-tinta-suave">{texto}</p>
      <div className="flex flex-wrap justify-center gap-3">{children}</div>
    </div>
  );
}

export function NaoEncontrada({ oQue = "perfil" }: { oQue?: "perfil" | "pedido" }) {
  return oQue === "perfil" ? (
    <Aviso titulo="Não encontramos esse perfil." texto="Escolha de novo como entrar.">
      <Link href="/guardia" className="botao botao-mata botao-grande">
        Escolher perfil
      </Link>
    </Aviso>
  ) : (
    <Aviso titulo="Não encontramos esse pedido." texto="Ele pode ser de outro perfil. Veja a lista dos seus pedidos.">
      <Voltar />
    </Aviso>
  );
}

function Voltar() {
  const params = useSearchParams();
  const codigo = params.get("codigo");
  return (
    <Link
      href={codigo ? `/guardia/pedidos?codigo=${encodeURIComponent(codigo)}` : "/guardia"}
      className="botao botao-mata botao-grande"
    >
      Ver meus pedidos
    </Link>
  );
}

export function ErroCarregar() {
  const router = useRouter();
  return (
    <div role="alert" className="flex flex-1 flex-col">
      <Aviso titulo="Não conseguimos carregar agora." texto="Verifique a internet e tente de novo.">
        <button type="button" onClick={() => router.refresh()} className="botao botao-mata botao-grande">
          <RotateCcw className="size-5" aria-hidden />
          Tentar de novo
        </button>
      </Aviso>
    </div>
  );
}
