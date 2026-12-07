import Link from "next/link";
import { ChevronDown } from "lucide-react";
import type { DadosGuardia, PedidoGuardia } from "@/lib/painel";
import type { StatusPedido } from "@/lib/tipos";
import { BotaoOuvir } from "../BotaoOuvir";
import { ListaAnimada } from "../ListaAnimada";
import { AvisoDemo } from "./Avisos";
import { CartaoPedido, nomeTurista } from "./Pedidos";
import { ABAS, pessoasTexto, rota, type Aba } from "./util";

const ABA: Record<Aba, { rotulo: string; status: StatusPedido; vazio: string; leitura: (n: number) => string }> = {
  novos: {
    rotulo: "Novos",
    status: "novo",
    vazio: "Nenhum pedido novo agora. Quando uma turista pedir, ele aparece aqui.",
    leitura: (n) => (n === 1 ? "1 pedido novo" : `${n} pedidos novos`),
  },
  aceitos: {
    rotulo: "Aceitos",
    status: "aceito",
    vazio: "Nenhum pedido aceito. Abra um pedido novo para aceitar.",
    leitura: (n) => (n === 1 ? "1 pedido aceito" : `${n} pedidos aceitos`),
  },
  realizados: {
    rotulo: "Realizados",
    status: "realizado",
    vazio: "Nenhuma experiência realizada ainda. Depois do encontro, abra o pedido aceito e marque como realizada.",
    leitura: (n) => (n === 1 ? "1 experiência realizada" : `${n} experiências realizadas`),
  },
};

// E6 · Lista de pedidos por status: Novos · Aceitos · Realizados
export function ListaPedidos({ dados, aba }: { dados: DadosGuardia; aba: Aba }) {
  const codigo = dados.guardia.codigo;
  const doStatus = (s: StatusPedido) => dados.pedidos.filter((p) => p.status === s);
  const lista = doStatus(ABA[aba].status);
  const recusados = doStatus("recusado");
  const variasExperiencias = dados.experiencias.length > 1;

  const leitura = [
    `Seus pedidos. Você tem ${ABAS.map((a) => ABA[a].leitura(doStatus(ABA[a].status).length)).join(", ")}.`,
    `${ABA[aba].rotulo}:`,
    lista.length ? descrever(lista) : ABA[aba].vazio,
  ].join(" ");

  return (
    <>
      <header className="flex flex-col gap-4">
        <h1 className="font-display text-5xl leading-[1.05] text-tinta sm:text-6xl">Pedidos</h1>
        <div>
          <BotaoOuvir texto={leitura} locale="pt-BR" rotulo="Ouvir" rotuloParar="Parar" />
        </div>
      </header>

      {dados.origem === "demo" && <AvisoDemo />}

      <nav aria-label="Pedidos por situação">
        {/* Pílulas que quebram linha: cabem em qualquer celular, mesmo com o texto aumentado */}
        <ul className="flex flex-wrap gap-2">
          {ABAS.map((a) => {
            const ativa = a === aba;
            const n = doStatus(ABA[a].status).length;
            return (
              <li key={a}>
                <Link
                  href={rota("/guardia/pedidos", codigo, { aba: a })}
                  aria-current={ativa ? "page" : undefined}
                  className={`inline-flex min-h-12 items-center gap-1.5 rounded-full px-5 text-lg font-bold transition-colors ${
                    ativa ? "bg-tinta text-areia" : "bg-tinta/[0.07] text-tinta hover:bg-tinta/[0.12]"
                  }`}
                >
                  {ABA[a].rotulo}
                  <span className="tabular-nums">({n})</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* A seção anima a troca lista ↔ aviso de vazio; a lista anima os cartões que mudam */}
      <ListaAnimada como="section" aria-label={`Pedidos ${ABA[aba].rotulo.toLowerCase()}`} className="flex flex-col gap-3">
        {lista.length ? (
          <ListaAnimada className="flex flex-col gap-3">
            {lista.map((p) => (
              <CartaoPedido key={p.id} pedido={p} codigo={codigo} mostrarTitulo={variasExperiencias} />
            ))}
          </ListaAnimada>
        ) : (
          <p className="rounded-card bg-tinta/[0.07] px-5 py-4 text-tinta">{ABA[aba].vazio}</p>
        )}
      </ListaAnimada>

      {recusados.length > 0 && (
        <details className="group rounded-card bg-tinta/[0.07]">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-card px-5 py-3 font-bold text-tinta [&::-webkit-details-marker]:hidden">
            {recusados.length === 1 ? "1 pedido recusado" : `${recusados.length} pedidos recusados`}
            <ChevronDown className="size-5 transition-transform group-open:rotate-180" aria-hidden />
          </summary>
          <ul className="flex flex-col gap-3 px-3 pb-3">
            {recusados.map((p) => (
              <CartaoPedido key={p.id} pedido={p} codigo={codigo} mostrarTitulo={variasExperiencias} />
            ))}
          </ul>
        </details>
      )}
    </>
  );
}

function descrever(lista: PedidoGuardia[]) {
  return lista.map((p) => [nomeTurista(p), pessoasTexto(p.pessoas)].filter(Boolean).join(", ")).join(". ") + ".";
}
