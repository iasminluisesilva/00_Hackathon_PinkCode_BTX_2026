import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { PedidoGuardia } from "@/lib/painel";
import type { StatusPedido } from "@/lib/tipos";
import { NOME_IDIOMA_INTERPRETE } from "@/lib/precos";
import { STATUS_PEDIDO, dataDoPedido, linguaDa, pessoasTexto, rota } from "./util";

// Pílula de status do pedido: novo · aceito · realizado · recusado
export function PilulaStatus({ status, className = "" }: { status: StatusPedido; className?: string }) {
  const s = STATUS_PEDIDO[status];
  return (
    <span className={`inline-flex shrink-0 items-center rounded-full px-3 py-0.5 text-base font-bold ${s.classe} ${className}`}>
      {s.rotulo}
    </span>
  );
}

export const maiuscula = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

export function nomeTurista(p: Pick<PedidoGuardia, "turista_nome">) {
  return p.turista_nome?.trim() || "Turista";
}

// Uma linha da lista: nome da turista, data, pessoas, status. Abre o pedido (E6).
export function CartaoPedido({ pedido, codigo, mostrarTitulo }: { pedido: PedidoGuardia; codigo: string; mostrarTitulo?: boolean }) {
  const lingua = linguaDa(pedido.idioma_turista);
  const detalhes = [
    maiuscula(dataDoPedido(pedido)),
    pessoasTexto(pedido.pessoas),
    lingua && lingua !== "português" ? `fala ${lingua}` : null,
    pedido.interprete_idioma ? `com intérprete de ${NOME_IDIOMA_INTERPRETE[pedido.interprete_idioma]}` : null,
  ].filter(Boolean);

  return (
    <li>
      <Link
        href={rota(`/guardia/pedidos/${pedido.id}`, codigo)}
        className="cartao group flex items-center gap-3 p-4 sm:p-5"
      >
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-xl font-extrabold text-tinta decoration-urucum decoration-[3px] underline-offset-[0.18em] group-hover:underline">
              <span className="sr-only">Pedido de </span>
              {nomeTurista(pedido)}
            </span>
            <PilulaStatus status={pedido.status} />
          </span>
          <span className="text-tinta">{detalhes.join(" · ")}</span>
          {mostrarTitulo && pedido.titulo && <span className="text-base text-tinta-suave">{pedido.titulo}</span>}
        </span>
        <ChevronRight className="size-6 shrink-0 text-tinta-suave" aria-hidden />
      </Link>
    </li>
  );
}
