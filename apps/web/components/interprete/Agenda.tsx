import Link from "next/link";
import type { DadosInterprete } from "@/lib/interpretes";
import { NOME_IDIOMA_INTERPRETE } from "@/lib/precos";
import { reais } from "../guardia/util";
import { DevolverVaga } from "./Acoes";
import { AvisoDemo } from "../AvisoDemo";
import { dataLonga, duracaoTexto, maiuscula, rota } from "./util";

// I4 · Minha agenda: as vagas que ela aceitou e ainda vão acontecer. O que já recebeu e o que vai
// receber ficam em "Meus ganhos" (I5).
export function Agenda({ dados }: { dados: DadosInterprete }) {
  const { interprete: ela, minhas } = dados;
  const proximas = minhas.filter((v) => !["realizado", "cancelado", "recusado"].includes(v.pedido_status));

  return (
    <>
      <header className="flex flex-col gap-4">
        <h1 className="font-display text-5xl leading-[1.05] text-tinta sm:text-6xl">Minha agenda</h1>
      </header>

      {dados.origem === "demo" && <AvisoDemo />}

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
                  className="group flex flex-col gap-1"
                >
                  <span className="text-xl font-extrabold text-tinta decoration-urucum decoration-[3px] underline-offset-[0.18em] group-hover:underline">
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

    </>
  );
}
