import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import type { DadosGuardia, Resumo } from "@/lib/painel";
import { Frase } from "../Impacto";
import { BotaoOuvir } from "../BotaoOuvir";
import { Padrao, Rabisco } from "../Padroes";
import { CartaoPedido, nomeTurista } from "./Pedidos";
import { AvisoDemo } from "./Avisos";
import { STATUS_PEDIDO, pessoasTexto, reais, rota } from "./util";

const plural = (n: number, um: string, varios: string) => (n === 1 ? `1 ${um}` : `${n} ${varios}`);

// E5 · Meu painel
export function Painel({ dados, resumo }: { dados: DadosGuardia; resumo: Resumo }) {
  const { guardia, pedidos } = dados;
  const codigo = guardia.codigo;
  const ultimos = pedidos.slice(0, 5);
  const variasExperiencias = dados.experiencias.length > 1;
  const temRenda = resumo.rendaMes > 0;
  const SEM_RENDA = "A renda do mês aparece aqui quando você marcar uma experiência como realizada.";

  // Na mesma ordem da tela: pedidos novos, experiências no ar, renda
  const leitura = [
    `Olá, ${guardia.nome}.`,
    `Pedidos novos: ${resumo.pedidosNovos}.`,
    `Experiências no ar: ${resumo.experienciasNoAr}.`,
    temRenda ? `Renda do mês: ${reais(resumo.rendaMes)}.` : SEM_RENDA,
    ultimos.length
      ? `Últimos pedidos: ${ultimos
          .map((p) => [nomeTurista(p), pessoasTexto(p.pessoas), STATUS_PEDIDO[p.status].rotulo].filter(Boolean).join(", "))
          .join(". ")}.`
      : "Ainda não chegou nenhum pedido.",
  ].join(" ");

  return (
    <>
      <header className="flex flex-col gap-4">
        <h1 className="text-balance font-display text-5xl leading-[1.05] text-tinta sm:text-6xl">Olá, {guardia.nome}</h1>
        <Rabisco className="h-3 w-40" cor="#a12104" />
        <div className="flex flex-wrap gap-3">
          <BotaoOuvir texto={leitura} locale="pt-BR" rotulo="Ouvir" rotuloParar="Parar" />
          {/* A página dela só existe com a história e alguma experiência no ar */}
          {resumo.experienciasNoAr > 0 && (
            <Link href={`/ela/${codigo}`} className="botao botao-claro min-h-11 px-4 text-base">
              <ExternalLink className="size-5" aria-hidden />
              Ver minha página
            </Link>
          )}
        </div>
      </header>

      {dados.origem === "demo" && <AvisoDemo />}

      {/* Os números num só bloco verde, uma frase por linha (como na página de Impacto). Antes eram três
          cartões coloridos de número gigante, que no celular ocupavam a tela toda e empurravam os pedidos
          para baixo. Agora o que pede ação vem primeiro e vira link: pedidos novos, experiências no ar. */}
      <section
        aria-labelledby="t-numeros"
        className="escuro relative overflow-hidden rounded-[1.75rem] bg-mata px-5 py-7 text-creme sm:px-8 sm:py-8"
      >
        <h2 id="t-numeros" className="sr-only">
          Seus números
        </h2>
        <Padrao variante="losangos" cor="#0c5a28" />
        <ul className="relative flex flex-col">
          <Frase
            valor={String(resumo.pedidosNovos)}
            rotulo={resumo.pedidosNovos === 1 ? "pedido novo" : "pedidos novos"}
            href={rota("/guardia/pedidos", codigo)}
          />
          <Frase
            valor={String(resumo.experienciasNoAr)}
            rotulo={resumo.experienciasNoAr === 1 ? "experiência no ar" : "experiências no ar"}
            href={rota("/guardia/experiencias", codigo)}
          />
          {/* "R$ 0" em destaque desanima: sem renda ainda, a linha explica quando ela aparece */}
          {temRenda ? (
            <Frase
              valor={reais(resumo.rendaMes)}
              rotulo="de renda este mês"
              nota="Soma do que você recebeu nas experiências realizadas."
            />
          ) : (
            <li className="border-t border-creme/15 pt-5 text-lg text-areia">{SEM_RENDA}</li>
          )}
        </ul>
      </section>

      <section aria-labelledby="t-ultimos" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="t-ultimos" className="font-display text-3xl text-tinta sm:text-4xl">
            Últimos pedidos
          </h2>
          {pedidos.length > 0 && (
            <Link
              href={rota("/guardia/pedidos", codigo)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full font-bold text-urucum underline-offset-4 hover:underline"
            >
              Ver todos ({plural(pedidos.length, "pedido", "pedidos")})
              <ArrowRight className="size-5" aria-hidden />
            </Link>
          )}
        </div>
        {ultimos.length ? (
          <ul className="flex flex-col gap-3">
            {ultimos.map((p) => (
              <CartaoPedido key={p.id} pedido={p} codigo={codigo} mostrarTitulo={variasExperiencias} />
            ))}
          </ul>
        ) : (
          <p className="rounded-card bg-tinta/[0.07] px-5 py-4 text-tinta">
            Ainda não chegou nenhum pedido. Quando uma turista pedir uma experiência, ele aparece aqui, já em português.
          </p>
        )}
      </section>
    </>
  );
}
