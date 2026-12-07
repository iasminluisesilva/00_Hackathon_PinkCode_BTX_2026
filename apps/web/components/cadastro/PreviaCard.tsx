import { AudioLines, Clock, Users } from "lucide-react";
import { formatarDuracao, formatarPreco, nomeOnde, nomeSaber } from "@/lib/i18n";
import type { Acessibilidade, ResultadoCadastro } from "@/lib/tipos";
import { SeloAcessibilidade } from "../Acessibilidade";
import { Etiqueta, EtiquetaOnde } from "../Etiqueta";
import { Retrato } from "../Retrato";

// E3 · O card como a turista vai ver na lista (T1), montado aqui com o que ela está editando.
// Não é link: é só a prévia.
export function PreviaCard({
  sugestao,
  acessibilidade,
  fotoUrl,
  temVoz,
}: {
  sugestao: ResultadoCadastro;
  acessibilidade: Acessibilidade[];
  fotoUrl: string | null;
  temVoz: boolean;
}) {
  const exp = sugestao.experiencia;
  const nome = sugestao.nome.trim() || "Seu nome";
  const saber = nomeSaber(sugestao.saber, "pt");
  const duracao = formatarDuracao(exp.duracao_min);

  return (
    <article className="cartao flex flex-col overflow-hidden">
      <div className="relative aspect-[4/3]">
        <Retrato
          nome={nome}
          saber={sugestao.saber}
          fotoUrl={fotoUrl}
          alt={fotoUrl ? `Foto de ${nome}` : `Ilustração de uma empreendedora de ${saber.toLowerCase()}, no lugar da foto`}
        />
        {temVoz && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-ambar px-3 py-0.5 text-base font-bold text-tinta">
            <AudioLines className="size-4" aria-hidden />
            Na voz dela
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap gap-2">
          <Etiqueta tipo="saber">{saber}</Etiqueta>
          <EtiquetaOnde onde={exp.onde} texto={nomeOnde(exp.onde, "pt")} />
        </div>

        <div>
          <h3 className="font-display text-[1.75rem] leading-tight text-tinta">{exp.titulo.trim() || "Nome da experiência"}</h3>
          <p className="font-bold text-urucum">{[nome, sugestao.bairro.trim()].filter(Boolean).join(" · ")}</p>
        </div>

        {(duracao || exp.max_pessoas) && (
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-base text-tinta-suave">
            {duracao && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-4" aria-hidden />
                {duracao}
              </span>
            )}
            {exp.max_pessoas ? (
              <span className="inline-flex items-center gap-1.5">
                <Users className="size-4" aria-hidden />
                até {exp.max_pessoas} {exp.max_pessoas === 1 ? "pessoa" : "pessoas"}
              </span>
            ) : null}
          </p>
        )}

        {acessibilidade.length > 0 && (
          <ul aria-label="Acessibilidade" className="flex flex-wrap gap-2">
            {acessibilidade.map((a) => (
              <li key={a}>
                <SeloAcessibilidade item={a} lang="pt" />
              </li>
            ))}
          </ul>
        )}

        <p className="mt-auto border-t border-tinta/10 pt-4 text-tinta">
          <span className="text-[1.75rem] font-extrabold leading-none">{formatarPreco(exp.preco_sugerido_pessoa || 0, "pt")}</span>{" "}
          <span className="text-base text-tinta-suave">por pessoa</span>
        </p>
      </div>
    </article>
  );
}
