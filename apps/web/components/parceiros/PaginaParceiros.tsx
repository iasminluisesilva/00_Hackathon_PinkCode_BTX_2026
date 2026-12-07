import { BedDouble } from "lucide-react";
import { AvisoDemo } from "@/components/AvisoDemo";
import { Padrao, Rabisco } from "@/components/Padroes";
import { formatarPreco } from "@/lib/i18n";
import { PARCEIROS, VALIDADE_DIAS } from "@/lib/parceiros";
import { COMISSAO_PARCEIRO, TAXA_SERVICO, calcularValor, comissaoParceiro } from "@/lib/precos";

// P · Parceiros: a página para hotel, hostel e anfitrião de Airbnb (docs/PARCEIROS.md). Só em português.
// Os percentuais e os exemplos saem de lib/precos.ts: mudou a regra lá, muda aqui junto.
const pct = (v: number) => `${Math.round(v * 100)}%`;
const reais = (v: number) => formatarPreco(v, "pt");

const TAXA = pct(TAXA_SERVICO);
const COMISSAO = pct(COMISSAO_PARCEIRO);
const PLATAFORMA_COM_PARCEIRO = pct(TAXA_SERVICO - COMISSAO_PARCEIRO);

// Exemplos da demo: oficina de tranças da Neide (R$ 80 por pessoa, 2h) e um evento de R$ 400
const EXEMPLO = calcularValor(80, 2, 120, null);
const EXEMPLO_INTERPRETE = calcularValor(80, 2, 120, "en");
const EVENTO = 400;
const TAXA_EVENTO = Math.round(EVENTO * TAXA_SERVICO);
const PARCEIRO_DEMO = PARCEIROS[0];

const DIVULGAR = [
  "QR code na recepção, no quarto ou no guia do Airbnb, com cartaz em português, inglês e espanhol.",
  `Um link só seu (…/?p=${PARCEIRO_DEMO.slug}). O site abre no idioma do celular do hóspede.`,
  "Você não atende ninguém: a conversa e a reserva são com o Conectaê.",
  "Todo mês, um relatório: reservas, a sua comissão e quanto os seus hóspedes geraram para as empreendedoras.",
];

const CONTRATAR = [
  "Oficina de turbante e tranças, roda de samba, jantar baiano, roda de histórias, capoeira ou artesanato.",
  `Você paga o preço dela mais a taxa de ${TAXA}. Ela recebe 100% do preço dela.`,
  "Ela emite recibo (RPA) ou nota fiscal como MEI. É aqui que a formalização vira contrato.",
  `Ex.: oficina de turbante para 15 hóspedes: ${reais(EVENTO)} para a Neide + ${reais(TAXA_EVENTO)} de taxa = ${reais(EVENTO + TAXA_EVENTO)}.`,
];

const QUEM_RECEBE: { rotulo: string; valores: [string, string, string] }[] = [
  { rotulo: "Quem compra paga de taxa", valores: [TAXA, TAXA, TAXA] },
  { rotulo: "A empreendedora recebe", valores: ["100% do preço dela", "100% do preço dela", "100% do preço dela"] },
  { rotulo: "O parceiro que indicou recebe", valores: ["Nada", COMISSAO, "Nada (ele é o cliente)"] },
  { rotulo: "O Conectaê fica com", valores: [TAXA, PLATAFORMA_COM_PARCEIRO, TAXA] },
];

const REGRAS = [
  "Entrar é grátis: sem mensalidade, sem exclusividade e sem meta. Qualquer lado sai quando quiser, e as comissões de reservas já realizadas são pagas.",
  `A comissão é de ${COMISSAO} de cada reserva feita pelo seu link ou QR, sobre a experiência mais a intérprete. Ela sai da taxa de ${TAXA}: a turista não paga a mais e a empreendedora continua com 100%.`,
  `Vale o último link de parceiro que a turista usou nos ${VALIDADE_DIAS} dias antes de reservar.`,
  "Só conta o que aconteceu: reserva cancelada, recusada ou que não se realizou não gera comissão.",
  "Pagamento todo mês, por Pix, até o dia 10 do mês seguinte, junto com o relatório. Menos de R$ 50 fica para o mês seguinte.",
  `Quando você contrata um evento, você é cliente: paga os ${TAXA} e não recebe comissão sobre a própria compra. Escolas contratam eventos e não recebem comissão.`,
  "Sem atravessar: você não cobra nada a mais da turista nem pede comissão à empreendedora. O contato com ela é sempre pelo Conectaê, e o número dela nunca é divulgado.",
  "A empreendedora é livre: não tem exclusividade com nenhum parceiro e pode recusar qualquer pedido.",
  "Nome, foto, voz e história das empreendedoras só entram no seu material com autorização delas.",
  "No evento, você indica uma pessoa responsável e garante o espaço combinado. O primeiro evento de cada empreendedora com uma empresa tem acompanhamento da equipe.",
];

export function PaginaParceiros() {
  return (
    <div lang="pt-BR" className="mx-auto flex w-full max-w-6xl flex-col gap-14 px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
      <header className="flex max-w-3xl flex-col gap-4">
        <h1 className="text-balance font-display text-4xl leading-[1.05] text-tinta sm:text-6xl">
          Tem hotel, hostel ou Airbnb em Salvador?
        </h1>
        <Rabisco className="h-3 w-48" cor="#a12104" />
        <p className="text-pretty text-lg text-tinta-suave sm:text-xl">
          Seus hóspedes conhecem a Bahia pelas mulheres que guardam a cultura afro-baiana, no idioma deles. Você entra
          de dois jeitos: divulgando, de graça, ou contratando uma empreendedora para um evento no seu espaço.
        </p>
        <p className="text-pretty text-xl font-bold text-tinta">
          {TAXA} de quem compra, {COMISSAO} para quem indicou, 100% para ela.
        </p>
      </header>

      {/* Os dois jeitos de entrar, em dois blocos de cor (como o "Como funciona" da home) */}
      <div className="grid gap-6 md:grid-cols-2">
        <section
          aria-labelledby="divulgar"
          className="escuro relative overflow-hidden rounded-[1.75rem] bg-mata px-6 py-9 text-creme sm:px-9"
        >
          <Padrao variante="losangos" cor="#0c5a28" />
          <div className="relative flex flex-col gap-4">
            <h2 id="divulgar" className="font-display text-3xl sm:text-4xl">
              Divulgar é grátis
            </h2>
            <p className="text-xl font-bold text-ambar">E rende {COMISSAO} de cada reserva que vier pelo seu QR.</p>
            <ul className="flex list-disc flex-col gap-2 pl-5 text-lg text-areia marker:text-ambar">
              {DIVULGAR.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        <section
          aria-labelledby="contratar"
          className="relative overflow-hidden rounded-[1.75rem] bg-ambar px-6 py-9 text-tinta sm:px-9"
        >
          <Padrao variante="pintas" cor="#ca8204" />
          <div className="relative flex flex-col gap-4">
            <h2 id="contratar" className="font-display text-3xl sm:text-4xl">
              Contratar gera renda que se repete
            </h2>
            <p className="text-xl font-bold">Leve uma empreendedora para um evento no seu espaço.</p>
            <ul className="flex list-disc flex-col gap-2 pl-5 text-lg marker:text-urucum">
              {CONTRATAR.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {/* Quem recebe o quê: tabela de verdade (o leitor de tela lê linha e coluna) */}
      <section aria-labelledby="quem-recebe" className="flex flex-col gap-5">
        <h2 id="quem-recebe" className="font-display text-3xl text-tinta sm:text-4xl">
          Quem recebe o quê
        </h2>
        <div className="cartao overflow-x-auto">
          <table className="w-full min-w-[40rem] border-collapse text-left text-lg text-tinta">
            <thead>
              <tr className="border-b border-tinta/10">
                <td className="px-5 py-4" />
                <th scope="col" className="px-5 py-4 font-bold">
                  Turista
                </th>
                <th scope="col" className="px-5 py-4 font-bold">
                  Turista que veio pelo seu QR
                </th>
                <th scope="col" className="px-5 py-4 font-bold">
                  Empresa que contrata um evento
                </th>
              </tr>
            </thead>
            <tbody>
              {QUEM_RECEBE.map(({ rotulo, valores }) => (
                <tr key={rotulo} className="border-b border-tinta/10 last:border-b-0">
                  <th scope="row" className="px-5 py-4 font-bold text-tinta-suave">
                    {rotulo}
                  </th>
                  {valores.map((v, i) => (
                    <td key={i} className="px-5 py-4 tabular-nums">
                      {v}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="max-w-3xl text-lg text-tinta">
          <strong>A taxa é o sinal da reserva:</strong> a turista paga os {TAXA} ao Conectaê quando a empreendedora confirma e
          paga a empreendedora (e a intérprete, se tiver) direto, no dia. O Conectaê não segura o dinheiro delas, e o sinal
          diminui as faltas.
        </p>
      </section>

      {/* Na prática: a mesma conta da reserva (lib/precos.ts) */}
      <section aria-labelledby="na-pratica" className="flex flex-col gap-5">
        <h2 id="na-pratica" className="font-display text-3xl text-tinta sm:text-4xl">
          Na prática
        </h2>
        <div className="flex max-w-3xl flex-col gap-4 rounded-2xl bg-tinta/[0.06] p-5 sm:p-6">
          <p className="text-lg text-tinta">
            Uma turista chega pelo QR do {PARCEIRO_DEMO.nome} e reserva a oficina de tranças da Neide para 2 pessoas.
          </p>
          <dl className="flex flex-col gap-2 text-lg text-tinta">
            <Linha rotulo={`Experiência (${reais(80)} × 2), paga à Neide no dia`} valor={reais(EXEMPLO.experiencia)} />
            <Linha rotulo={`Taxa de serviço (${TAXA}), paga ao confirmar`} valor={reais(EXEMPLO.taxa)} />
            <Linha
              rotulo={`Desta taxa, para o ${PARCEIRO_DEMO.nome} (${COMISSAO})`}
              valor={reais(comissaoParceiro(EXEMPLO))}
              recuo
            />
            <Linha
              rotulo={`Desta taxa, para o Conectaê (${PLATAFORMA_COM_PARCEIRO})`}
              valor={reais(EXEMPLO.taxa - comissaoParceiro(EXEMPLO))}
              recuo
            />
          </dl>
          <p className="text-lg text-tinta">
            Com uma intérprete de inglês ({reais(EXEMPLO_INTERPRETE.valorInterprete)}, 100% para ela), a taxa vai a{" "}
            {reais(EXEMPLO_INTERPRETE.taxa)}, o total a {reais(EXEMPLO_INTERPRETE.total)} e a comissão do hostel a{" "}
            {reais(comissaoParceiro(EXEMPLO_INTERPRETE))}.
          </p>
          <AvisoDemo texto="Valores de demonstração" />
        </div>
      </section>

      <section aria-labelledby="regras" className="flex flex-col gap-5">
        <h2 id="regras" className="font-display text-3xl text-tinta sm:text-4xl">
          As regras do parceiro
        </h2>
        <ol className="flex max-w-3xl list-decimal flex-col gap-3 pl-6 text-lg text-tinta marker:font-bold marker:text-urucum">
          {REGRAS.map((regra) => (
            <li key={regra}>{regra}</li>
          ))}
        </ol>
      </section>

      {/* Para a demo: abrir a vitrine como hóspede de um parceiro de exemplo. <a> e não <Link>: a página
          carrega de novo e a CapturaParceiro (no layout) lê o ?p= */}
      <section
        aria-labelledby="como-hospede"
        className="relative flex flex-col gap-4 overflow-hidden rounded-[1.75rem] bg-mata-clara px-6 py-9 sm:px-9"
      >
        <h2 id="como-hospede" className="font-display text-3xl text-tinta sm:text-4xl">
          Veja o que o hóspede vê
        </h2>
        <p className="max-w-2xl text-lg text-tinta">
          Abra a vitrine pelo link de um parceiro de exemplo. O site guarda a indicação por {VALIDADE_DIAS} dias e, na
          reserva, mostra quanto da taxa vai para ele.
        </p>
        <a href={`/?p=${PARCEIRO_DEMO.slug}`} className="botao botao-mata botao-grande w-fit">
          <BedDouble className="size-6" aria-hidden />
          Abrir como hóspede do {PARCEIRO_DEMO.nome}
        </a>
        <p className="max-w-2xl text-base text-tinta-suave">
          No piloto, o app calcula a taxa e a comissão e o relatório mostra os valores, sem movimentar dinheiro: cobrar e
          repassar exige o CNPJ e a conta do Conectaê. {PARCEIRO_DEMO.nome} é um parceiro de exemplo.
        </p>
      </section>
    </div>
  );
}

function Linha({ rotulo, valor, recuo = false }: { rotulo: string; valor: string; recuo?: boolean }) {
  return (
    <div className={`flex items-baseline justify-between gap-4 ${recuo ? "pl-5 text-tinta-suave" : ""}`}>
      <dt>{rotulo}</dt>
      <dd className="font-bold tabular-nums">{valor}</dd>
    </div>
  );
}
