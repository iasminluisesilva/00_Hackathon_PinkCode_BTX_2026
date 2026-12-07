import Link from "next/link";
import { ganhos, type DadosInterprete } from "@/lib/interpretes";
import { NOME_IDIOMA_INTERPRETE } from "@/lib/precos";
import { Frase } from "../Impacto";
import { Padrao } from "../Padroes";
import { reais } from "../guardia/util";
import { DevolverVaga } from "./Acoes";
import { AvisoDemoInterprete } from "./Estados";
import { dataLonga, duracaoTexto, maiuscula, rota } from "./util";

// I4 · Minha agenda e ganhos: as vagas que ela aceitou e quanto recebe.
// Os números seguem o bloco verde do painel da guardiã; valor zerado não aparece.
export function Agenda({ dados }: { dados: DadosInterprete }) {
  const { interprete: ela, minhas } = dados;
  const { recebido, aReceber } = ganhos(minhas);
  const proximas = minhas.filter((v) => v.pedido_status !== "realizado");
  const feitas = minhas.filter((v) => v.pedido_status === "realizado");

  return (
    <>
      <header className="flex flex-col gap-4">
        <h1 className="font-display text-5xl leading-[1.05] text-tinta sm:text-6xl">Minha agenda</h1>
      </header>

      {dados.origem === "demo" && <AvisoDemoInterprete />}

      {(aReceber > 0 || recebido > 0) && (
        <section
          aria-labelledby="t-ganhos"
          className="escuro relative overflow-hidden rounded-[1.75rem] bg-mata px-5 py-7 text-creme sm:px-8 sm:py-8"
        >
          <h2 id="t-ganhos" className="sr-only">
            Seus ganhos
          </h2>
          <Padrao variante="losangos" cor="#0c5a28" />
          <ul className="relative flex flex-col">
            {aReceber > 0 && <Frase valor={reais(aReceber)} rotulo="a receber pelas vagas confirmadas" />}
            {recebido > 0 && <Frase valor={reais(recebido)} rotulo="recebidos este mês" />}
          </ul>
        </section>
      )}

      <section aria-labelledby="t-proximas" className="flex flex-col gap-4">
        <h2 id="t-proximas" className="font-display text-3xl text-tinta sm:text-4xl">
          Próximas
        </h2>
        {proximas.length ? (
          <ul className="flex flex-col gap-3">
            {proximas.map((v) => (
              <li key={v.id} className="cartao flex flex-col gap-3 p-4 sm:p-5">
                <Link
                  href={rota(`/interprete/vagas/${v.id}`, ela.id)}
                  className="flex flex-col gap-1 decoration-urucum decoration-[3px] underline-offset-[0.18em] hover:[&>span:first-child]:underline"
                >
                  <span className="text-xl font-extrabold text-tinta">
                    {maiuscula(dataLonga(v.data_desejada) ?? "Data a combinar")}
                  </span>
                  <span className="text-tinta">
                    {v.titulo} · com {v.guardia.nome}
                  </span>
                  <span className="text-tinta-suave">
                    {[
                      duracaoTexto(v.duracao_min),
                      `intérprete de ${NOME_IDIOMA_INTERPRETE[v.idioma]}`,
                      v.onde === "vai_ate_voce" ? "no hotel da turista" : (v.local_desc ?? v.guardia.bairro),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                  <span className="font-extrabold text-mata">Você recebe {reais(v.valor)}</span>
                </Link>
                <DevolverVaga vagaId={v.id} interpreteId={ela.id} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-start gap-4 rounded-card bg-tinta/[0.07] px-5 py-4 text-tinta">
            <p>Você ainda não tem nenhuma vaga marcada. Quando aceitar uma vaga, ela aparece aqui.</p>
            <Link href={rota("/interprete/vagas", ela.id)} className="botao botao-mata min-h-11 px-4">
              Ver vagas
            </Link>
          </div>
        )}
      </section>

      {feitas.length > 0 && (
        <section aria-labelledby="t-feitas" className="flex flex-col gap-4">
          <h2 id="t-feitas" className="font-display text-3xl text-tinta">
            Já realizadas
          </h2>
          <ul className="flex flex-col gap-2">
            {feitas.map((v) => (
              <li key={v.id} className="flex flex-wrap justify-between gap-x-4 rounded-2xl bg-tinta/[0.05] px-4 py-3 text-tinta">
                <span>
                  {maiuscula(dataLonga(v.data_desejada) ?? "")} · {v.titulo}
                </span>
                <span className="font-bold tabular-nums">{reais(v.valor)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
