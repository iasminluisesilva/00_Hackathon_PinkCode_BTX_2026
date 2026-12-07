import Link from "next/link";
import { BadgeCheck, ChevronRight } from "lucide-react";
import type { DadosInterprete, Vaga } from "@/lib/interpretes";
import { NOME_IDIOMA_INTERPRETE } from "@/lib/precos";
import { Rabisco } from "../Padroes";
import { Retrato } from "../Retrato";
import { reais } from "../guardia/util";
import { AvisoDemoInterprete } from "./Estados";
import { dataLonga, duracaoTexto, idiomasTexto, maiuscula, rota } from "./util";

// I2 · Mural de vagas: só as compatíveis com ela (idioma, data livre, rodízio justo), da mais próxima
// para a mais distante. Cada cartão abre o detalhe da vaga (I3), onde ela aceita.
export function Mural({ dados }: { dados: DadosInterprete }) {
  const { interprete: ela, vagas } = dados;
  return (
    <>
      <header className="flex flex-col gap-4">
        <h1 className="text-balance font-display text-5xl leading-[1.05] text-tinta sm:text-6xl">Olá, {ela.nome}</h1>
        <Rabisco className="h-3 w-40" cor="#a12104" />
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg text-tinta-suave">
          Intérprete de {idiomasTexto(ela.idiomas, false)}
          {ela.verificada && (
            <span className="inline-flex items-center gap-1.5 font-bold text-mata">
              <BadgeCheck className="size-5" aria-hidden />
              Verificada
            </span>
          )}
        </p>
      </header>

      {dados.origem === "demo" && <AvisoDemoInterprete />}

      <section aria-labelledby="t-vagas" className="flex flex-col gap-4">
        <h2 id="t-vagas" className="font-display text-3xl text-tinta sm:text-4xl">
          {vagas.length === 1 ? "1 vaga para você" : vagas.length ? `${vagas.length} vagas para você` : "Vagas para você"}
        </h2>
        {vagas.length ? (
          <ul className="flex flex-col gap-3">
            {vagas.map((v) => (
              <CartaoVaga key={v.id} vaga={v} href={rota(`/interprete/vagas/${v.id}`, ela.id)} />
            ))}
          </ul>
        ) : (
          <p className="rounded-card bg-tinta/[0.07] px-5 py-4 text-tinta">
            Nenhuma vaga aberta agora. Quando uma guardiã aceitar um pedido com intérprete de{" "}
            {idiomasTexto(ela.idiomas, false)}, a vaga aparece aqui.
          </p>
        )}
        <p className="text-base text-tinta-suave">
          Rodízio justo: nas primeiras 6 horas, a vaga nova aparece só para quem fez menos trabalhos no mês. Depois, abre
          para todas. A primeira que aceitar fica com a vaga.
        </p>
      </section>
    </>
  );
}

// Uma vaga do mural: experiência, guardiã, quando, idioma e quanto ela recebe
export function CartaoVaga({ vaga: v, href }: { vaga: Vaga; href: string }) {
  const detalhes = [
    maiuscula(dataLonga(v.data_desejada) ?? "Data a combinar"),
    duracaoTexto(v.duracao_min),
    v.pessoas ? (v.pessoas === 1 ? "1 pessoa" : `${v.pessoas} pessoas`) : null,
  ].filter(Boolean);
  return (
    <li>
      <Link href={href} className="cartao group flex items-center gap-4 p-4 sm:p-5">
        <span className="hidden size-16 shrink-0 overflow-hidden rounded-full sm:block">
          <Retrato nome={v.guardia.nome} saber={v.guardia.saber} fotoUrl={v.guardia.foto_url} alt="" decorativo semIcone />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-xl font-extrabold text-tinta decoration-urucum decoration-[3px] underline-offset-[0.18em] group-hover:underline">
              {v.titulo}
            </span>
            <span className="inline-flex shrink-0 items-center rounded-full bg-ambar-claro px-3 py-0.5 text-base font-bold text-tinta">
              {maiuscula(NOME_IDIOMA_INTERPRETE[v.idioma])}
            </span>
          </span>
          <span className="text-tinta">{["com " + v.guardia.nome, v.guardia.bairro].filter(Boolean).join(" · ")}</span>
          <span className="text-tinta-suave">{detalhes.join(" · ")}</span>
          <span className="text-lg font-extrabold text-mata">Você recebe {reais(v.valor)}</span>
        </span>
        <ChevronRight className="size-6 shrink-0 text-tinta-suave" aria-hidden />
      </Link>
    </li>
  );
}
