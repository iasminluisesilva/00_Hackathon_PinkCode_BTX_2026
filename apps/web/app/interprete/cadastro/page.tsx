import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { HORA_INTERPRETE } from "@/lib/precos";
import { reais } from "@/components/guardia/util";

export const metadata: Metadata = { title: "Quero ser intérprete" };

// I1 · Quero ser intérprete. Por enquanto, a página explica quem pode e como funciona; o cadastro
// pelo site (nome, foto, idiomas, certificado, bairros, dias livres e WhatsApp) é o próximo passo.
const QUEM: [string, string][] = [
  [
    "Libras",
    "Certificado de tradutora e intérprete de Libras. A profissão é regulamentada pela Lei 12.319/2010, e a equipe confere o certificado antes de liberar as vagas.",
  ],
  [
    "Inglês e espanhol",
    "Estudantes de Letras, professoras ou mulheres bilíngues da comunidade. A equipe faz uma conversa de verificação antes de liberar as vagas.",
  ],
];

const COMO = [
  "Você diz os idiomas, os bairros que atende e os dias em que está livre.",
  "Quando uma empreendedora aceita um pedido com intérprete, a vaga aparece no seu mural (na versão final, chega também um aviso no WhatsApp).",
  "A primeira que aceitar fica com a vaga. Nas primeiras 6 horas, a vaga nova aparece só para quem fez menos trabalhos no mês.",
  "Você recebe 100% da sua taxa. Quem paga a taxa de serviço da plataforma é a turista.",
];

export default function Page() {
  return (
    <main id="conteudo" className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex flex-col gap-4">
        <Link
          href="/interprete"
          className="-ml-2 inline-flex min-h-11 w-fit items-center gap-2 rounded-full px-2 font-bold text-urucum hover:underline"
        >
          <ArrowLeft className="size-5" aria-hidden />
          Voltar
        </Link>
        <h1 className="text-balance font-display text-5xl leading-[1.05] text-tinta sm:text-6xl">Quero ser intérprete</h1>
        <p className="text-pretty text-xl text-tinta-suave">
          Uma oficina, duas mulheres ganhando: a empreendedora conta o saber dela e você faz a ponte com a turista.
        </p>
      </div>

      <section aria-labelledby="t-quem" className="flex flex-col gap-4">
        <h2 id="t-quem" className="font-display text-3xl text-tinta">
          Quem pode ser
        </h2>
        <dl className="flex flex-col gap-4">
          {QUEM.map(([k, v]) => (
            <div key={k} className="cartao flex flex-col gap-1 p-5">
              <dt className="text-xl font-extrabold text-tinta">{k}</dt>
              <dd className="text-tinta">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="t-como" className="flex flex-col gap-4">
        <h2 id="t-como" className="font-display text-3xl text-tinta">
          Como funciona
        </h2>
        <ol className="flex flex-col gap-4">
          {COMO.map((p, i) => (
            <li key={i} className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-baseline gap-3">
              <span aria-hidden className="text-center font-display text-4xl leading-none text-urucum">
                {i + 1}
              </span>
              <span className="text-lg text-tinta">{p}</span>
            </li>
          ))}
        </ol>
        <p className="text-tinta">
          Valores de exemplo da demonstração: {reais(HORA_INTERPRETE.en)} por hora em inglês ou espanhol e{" "}
          {reais(HORA_INTERPRETE.libras)} por hora em Libras. Os valores reais são definidos no piloto, com vocês.
        </p>
      </section>

      <p className="rounded-2xl bg-tinta/[0.07] px-4 py-3 text-tinta">
        O cadastro pelo site é o próximo passo. Por enquanto, a equipe faz o cadastro e a verificação com você.
      </p>
    </main>
  );
}
