import Link from "next/link";
import { ExternalLink, Mic } from "lucide-react";
import { nomeSaber } from "@/lib/i18n";
import type { DadosGuardia, Resumo } from "@/lib/painel";
import { BotaoOuvir } from "../BotaoOuvir";
import { Retrato } from "../Retrato";
import { AvisoDemo } from "./Avisos";
import { ApagarHistoria, PerguntaEmpreendedora } from "./PerfilAcoes";

// E8 · Perfil
export function Perfil({ dados, resumo }: { dados: DadosGuardia; resumo: Resumo }) {
  const { guardia } = dados;
  const noAr = guardia.autorizou_publicacao;
  const local = [nomeSaber(guardia.saber, "pt"), guardia.bairro].filter(Boolean).join(" · ");
  // A pergunta volta depois da primeira experiência realizada (TELAS.md, E8)
  const perguntar = resumo.realizados > 0;
  // A página dela (/ela/<código>) só existe com a história e alguma experiência no ar
  const temPagina = resumo.experienciasNoAr > 0;

  const leitura = [
    `Perfil. ${guardia.nome}. ${local}.`,
    noAr ? "A sua história está no ar." : "A sua história está fora do ar.",
    perguntar ? "Você se considera empreendedora? Responda Sim, Mais ou menos, ou Ainda não." : "",
    "Você pode regravar a sua história, ver a sua página ou apagar a sua história.",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <header className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <span className="size-32 shrink-0 overflow-hidden rounded-full sm:size-40">
          <Retrato
            nome={guardia.nome}
            saber={guardia.saber}
            fotoUrl={guardia.foto_url}
            alt={guardia.foto_desc_pt ?? `Retrato de ${guardia.nome}`}
            semIcone
          />
        </span>
        <div className="flex min-w-0 flex-col gap-2">
          <h1 className="text-balance font-display text-5xl leading-[1.05] text-tinta">{guardia.nome}</h1>
          <p className="text-xl font-bold text-urucum">{local}</p>
          <div className="flex flex-wrap gap-2">
            <span
              className={`inline-flex items-center rounded-full px-3 py-0.5 text-base font-bold ${
                noAr ? "bg-mata-clara text-mata" : "bg-tinta/[0.07] text-tinta"
              }`}
            >
              {noAr ? "História no ar" : "História fora do ar"}
            </span>
            {guardia.exemplo && (
              <span className="inline-flex items-center rounded-full bg-tinta/[0.07] px-3 py-0.5 text-base font-bold text-tinta">
                Perfil de demonstração
              </span>
            )}
          </div>
          <div className="pt-1">
            <BotaoOuvir texto={leitura} locale="pt-BR" rotulo="Ouvir" rotuloParar="Parar" />
          </div>
        </div>
      </header>

      {dados.origem === "demo" && <AvisoDemo />}

      {perguntar && <PerguntaEmpreendedora codigo={guardia.codigo} inicial={guardia.se_ve_empreendedora} />}

      <section aria-labelledby="t-historia" className="flex flex-col gap-4">
        <h2 id="t-historia" className="font-display text-3xl text-tinta sm:text-4xl">
          Minha história
        </h2>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href="/conte" className="botao botao-mata botao-grande">
            <Mic className="size-5" aria-hidden />
            Regravar minha história
          </Link>
          {temPagina && (
            <Link href={`/ela/${guardia.codigo}`} className="botao botao-claro botao-grande">
              <ExternalLink className="size-5" aria-hidden />
              Ver minha página
            </Link>
          )}
        </div>
        {!noAr && (
          <p className="text-tinta-suave">
            A sua história está fora do ar. Para voltar, regrave a sua história e publique de novo.
          </p>
        )}
        {noAr && !temPagina && (
          <p className="text-tinta-suave">
            A sua página não aparece para as turistas porque nenhuma experiência está no ar. Veja em Experiências.
          </p>
        )}
      </section>

      {/* Sempre montada: depois de tirar do ar, a confirmação continua na tela */}
      <section aria-labelledby="t-apagar" className="flex flex-col gap-3 border-t border-tinta/10 pt-8">
        <h2 id="t-apagar" className="text-2xl font-extrabold text-tinta">
          Apagar minha história
        </h2>
        <ApagarHistoria codigo={guardia.codigo} exemplo={guardia.exemplo} noAr={noAr} />
      </section>
    </>
  );
}
