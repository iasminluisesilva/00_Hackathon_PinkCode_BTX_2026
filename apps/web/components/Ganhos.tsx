import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Ganhos, Lancamento } from "@/lib/ganhos";
import { AvisoDemo } from "./AvisoDemo";
import { BotaoOuvir } from "./BotaoOuvir";
import { Frase } from "./Impacto";
import { Padrao, Rabisco } from "./Padroes";
import { reais } from "./guardia/util";

// "Meus ganhos", a mesma tela para a guardiã e para a intérprete. Os números ficam no bloco verde
// (como no painel), depois mês a mês com uma barra para comparar sem precisar ler os valores, e as
// listas do que vai receber e do que já recebeu. Cada linha abre o pedido ou a vaga.

export type TextosGanhos = {
  aReceber: string; // "a receber pelas experiências confirmadas"
  unidade: [string, string]; // ["experiência", "experiências"]
  vazio: string;
  acaoVazia: { rotulo: string; href: string };
};

const plural = (n: number, [um, varios]: [string, string]) => (n === 1 ? `1 ${um}` : `${n} ${varios}`);

// "2026-12" → "Dezembro de 2026" · "2026-12-05" → "5 de dezembro"
function nomeMes(mes: string): string {
  const [a, m] = mes.split("-").map(Number);
  const t = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(a, m - 1, 1)),
  );
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function dataCurta(iso: string | null): string {
  const [a, m, d] = (iso ?? "").split("-").map(Number);
  if (!a || !m || !d) return "Data a combinar";
  return new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", timeZone: "UTC" }).format(
    new Date(Date.UTC(a, m - 1, d)),
  );
}

export function TelaGanhos({
  ganhos,
  textos,
  demo,
  leitura,
}: {
  ganhos: Ganhos;
  textos: TextosGanhos;
  demo: boolean;
  leitura?: string;
}) {
  const { mes, aReceber, total, porMes, recebidos, proximos } = ganhos;
  const vazio = total === 0 && aReceber === 0;
  const maior = Math.max(1, ...porMes.map((m) => m.valor));

  return (
    <>
      <header className="flex flex-col gap-4">
        <h1 className="font-display text-5xl leading-[1.05] text-tinta sm:text-6xl">Meus ganhos</h1>
        <Rabisco className="h-3 w-40" cor="#a12104" />
        {leitura && (
          <div>
            <BotaoOuvir texto={leitura} locale="pt-BR" rotulo="Ouvir" rotuloParar="Parar" />
          </div>
        )}
      </header>

      {demo && <AvisoDemo />}

      <section
        aria-labelledby="t-resumo"
        className="escuro relative overflow-hidden rounded-[1.75rem] bg-mata px-5 py-7 text-creme sm:px-8 sm:py-8"
      >
        <h2 id="t-resumo" className="sr-only">
          Resumo
        </h2>
        <Padrao variante="losangos" cor="#0c5a28" />
        {vazio ? (
          <div className="relative flex flex-col items-start gap-4">
            <p className="text-xl font-bold">{textos.vazio}</p>
            <Link href={textos.acaoVazia.href} className="botao botao-claro min-h-11 px-4">
              {textos.acaoVazia.rotulo}
              <ArrowRight className="size-5" aria-hidden />
            </Link>
          </div>
        ) : (
          <ul className="relative flex flex-col">
            {mes > 0 && <Frase valor={reais(mes)} rotulo="recebidos este mês" />}
            {aReceber > 0 && <Frase valor={reais(aReceber)} rotulo={textos.aReceber} />}
            {/* Com tudo no mês de agora, o total repetiria o mesmo número */}
            {total > mes && <Frase valor={reais(total)} rotulo="recebidos desde o começo" />}
          </ul>
        )}
      </section>

      {porMes.length > 0 && (
        <section aria-labelledby="t-meses" className="flex flex-col gap-5">
          <h2 id="t-meses" className="font-display text-3xl text-tinta sm:text-4xl">
            Mês a mês
          </h2>
          <ul className="flex flex-col gap-5">
            {porMes.map((m) => (
              <li key={m.mes} className="flex flex-col gap-2">
                <p className="flex items-baseline justify-between gap-4">
                  <span className="text-lg font-bold text-tinta">{nomeMes(m.mes)}</span>
                  <span className="text-lg font-extrabold tabular-nums text-tinta">{reais(m.valor)}</span>
                </p>
                <div className="h-3 overflow-hidden rounded-full bg-tinta/[0.07]" aria-hidden>
                  <div
                    className="h-full rounded-full bg-ambar"
                    style={{ width: `${Math.max(4, Math.round((m.valor / maior) * 100))}%` }}
                  />
                </div>
                <p className="text-base text-tinta-suave">{plural(m.quantos, textos.unidade)}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {proximos.length > 0 && <Lista id="t-proximos" titulo="A receber" itens={proximos} />}
      {recebidos.length > 0 && <Lista id="t-recebidos" titulo="Já recebidos" itens={recebidos} />}
    </>
  );
}

function Lista({ id, titulo, itens }: { id: string; titulo: string; itens: Lancamento[] }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4">
      <h2 id={id} className="font-display text-3xl text-tinta sm:text-4xl">
        {titulo}
      </h2>
      <ul className="cartao divide-y divide-tinta/10 overflow-hidden">
        {itens.map((l) => (
          <li key={l.id}>
            <Link href={l.href} className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-tinta/[0.04]">
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-bold text-tinta decoration-urucum decoration-2 underline-offset-4 group-hover:underline">
                  {dataCurta(l.data)}
                </span>
                <span className="text-tinta">{l.titulo}</span>
                {l.detalhe && <span className="text-base text-tinta-suave">{l.detalhe}</span>}
              </span>
              <span className="shrink-0 text-lg font-extrabold tabular-nums text-mata">{reais(l.valor)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
