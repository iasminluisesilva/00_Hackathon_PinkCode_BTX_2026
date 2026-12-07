import Link from "next/link";
import { ArrowLeft, CircleCheck } from "lucide-react";
import type { DadosInterprete, Vaga } from "@/lib/interpretes";
import { NOME_IDIOMA_INTERPRETE } from "@/lib/precos";
import { Padrao } from "../Padroes";
import { Retrato } from "../Retrato";
import { reais } from "../guardia/util";
import { AceitarVaga } from "./Acoes";
import { AvisoDemo } from "../AvisoDemo";
import { dataLonga, duracaoTexto, maiuscula, quandoTexto, rota } from "./util";

// I3 · Detalhe da vaga: o que é, quando, quanto ela recebe e a história da guardiã, para ela já
// chegar sabendo o contexto. Embaixo, "Aceitar vaga".
export function VagaDetalhe({ dados, vaga: v }: { dados: DadosInterprete; vaga: Vaga }) {
  const ela = dados.interprete;
  const quando = dataLonga(v.data_desejada);
  const estado = v.interprete_id === ela.id ? "minha" : v.status === "aberta" ? "aberta" : "outra";
  const feita = estado === "minha" && v.pedido_status === "realizado";

  const info: [string, string][] = [
    ["Data", quando ? maiuscula(quando) : "Ainda não combinada com a empreendedora"],
    ["Duração", duracaoTexto(v.duracao_min) ?? "Não informada"],
    ["Pessoas", v.pessoas ? (v.pessoas === 1 ? "1 pessoa" : `${v.pessoas} pessoas`) : "Não informado"],
    ["Idioma", maiuscula(NOME_IDIOMA_INTERPRETE[v.idioma])],
    [
      "Onde",
      v.onde === "vai_ate_voce"
        ? "A empreendedora vai até a turista (hotel ou hospedagem em Salvador)"
        : [...new Set([v.local_desc, v.guardia.bairro].filter(Boolean))].join(" · ") || "No espaço da empreendedora",
    ],
    ["Necessidades da turista", v.necessidades ?? "Não pediu nenhuma adaptação."],
  ];

  return (
    <>
      <div className="flex flex-col gap-4">
        <Link
          href={rota("/interprete/vagas", ela.id)}
          className="-ml-2 inline-flex min-h-11 w-fit items-center gap-2 rounded-full px-2 font-bold text-urucum hover:underline"
        >
          <ArrowLeft className="size-5" aria-hidden />
          Vagas
        </Link>
        <h1 className="text-balance font-display text-5xl leading-[1.05] text-tinta">{v.titulo}</h1>
        {/* div, e não p: o Retrato sem foto é um <div> (p com div dentro quebra a hidratação) */}
        <div className="flex items-center gap-3 text-lg text-tinta">
          <span className="size-12 shrink-0 overflow-hidden rounded-full">
            <Retrato nome={v.guardia.nome} saber={v.guardia.saber} fotoUrl={v.guardia.foto_url} alt="" decorativo semIcone />
          </span>
          <span>
            com <strong className="font-extrabold">{v.guardia.nome}</strong>
            {v.guardia.bairro && `, ${v.guardia.bairro}`}
          </span>
        </div>
        <p className="text-2xl font-extrabold text-mata">
          {feita ? "Você recebeu" : "Você recebe"} {reais(v.valor)}
        </p>
      </div>

      {dados.origem === "demo" && <AvisoDemo />}

      <section aria-labelledby="t-dados" className="cartao p-5 sm:p-6">
        <h2 id="t-dados" className="sr-only">
          Dados da vaga
        </h2>
        <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {info.map(([k, val]) => (
            <div key={k} className="flex flex-col gap-0.5">
              <dt className="text-base font-bold text-tinta-suave">{k}</dt>
              <dd className="text-lg text-tinta">{val}</dd>
            </div>
          ))}
        </dl>
      </section>

      {feita ? (
        <p className="flex items-start gap-3 rounded-2xl bg-mata-clara px-4 py-3 text-lg font-bold text-mata">
          <CircleCheck className="mt-1 size-5 shrink-0" aria-hidden />
          Trabalho realizado com {v.guardia.nome}.
        </p>
      ) : (
        <section aria-label="Aceitar a vaga">
          <AceitarVaga
            vagaId={v.id}
            interpreteId={ela.id}
            estado={estado}
            demo={dados.origem === "demo"}
            guardia={v.guardia.nome}
            quando={quandoTexto(v.data_desejada)}
            agenda={rota("/interprete/agenda", ela.id)}
            vagas={rota("/interprete/vagas", ela.id)}
          />
        </section>
      )}

      {(v.guardia.resumo || v.guardia.historia) && (
        <section
          aria-labelledby="t-historia"
          className="escuro relative flex flex-col gap-3 overflow-hidden rounded-[1.75rem] bg-mata px-5 py-7 text-creme sm:px-8"
        >
          <Padrao variante="losangos" cor="#0c5a28" />
          <h2 id="t-historia" className="relative font-display text-3xl">
            A história de {v.guardia.nome}
          </h2>
          {v.guardia.resumo && <p className="relative text-xl font-bold">{v.guardia.resumo}</p>}
          {v.guardia.historia && <p className="relative max-w-[65ch] text-lg leading-relaxed">{v.guardia.historia}</p>}
        </section>
      )}

      {v.passos.length > 0 && (
        <section aria-labelledby="t-passos" className="flex flex-col gap-4">
          <h2 id="t-passos" className="font-display text-3xl text-tinta">
            O que vão viver
          </h2>
          <ol className="flex flex-col gap-4">
            {v.passos.map((p, i) => (
              <li key={i} className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-baseline gap-3">
                <span aria-hidden className="text-center font-display text-4xl leading-none text-urucum">
                  {i + 1}
                </span>
                <span className="text-lg text-tinta">{p}</span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </>
  );
}
