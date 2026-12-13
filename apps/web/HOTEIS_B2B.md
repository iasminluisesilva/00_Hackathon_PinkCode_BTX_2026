# Hotéis, hostels e Airbnb no site · Conectaê

Versão de 07/12, 11h30. **As regras (dinheiro, comissão, eventos, piloto) estão em `docs/PARCEIROS.md`**; este
arquivo diz só o que delas já está no site e o que fica para depois. Substitui a versão das 8h, que tinha link
`?hotel=`, painel do hotel e assinatura mensal: tudo isso saiu.

## A regra em uma linha

**15% de quem compra, 5% para o hotel que indicou, 100% para ela.** A taxa é o sinal da reserva: a turista paga os
15% quando a guardiã confirma e paga a guardiã (e a intérprete) direto, no dia. Divulgar é grátis para o parceiro;
quem contrata um evento é cliente e paga os 15%, sem comissão.

Quem compra pode ser **pessoa (CPF)** ou **empresa (CNPJ)**: turista, morador, hotel, empresa, escola ou evento cultural.
Hoje o site vende a experiência pela vitrine; o pedido de evento com os dados da empresa para a nota fica para depois
do Demoday (`docs/PARCEIROS.md`, "Quem compra").

| | Pessoa ou empresa, pela vitrine | Veio pelo QR de um parceiro | Evento (pessoa ou empresa contrata) |
| --- | --- | --- | --- |
| Taxa paga por quem compra | 15% | 15% | 15% |
| Parceiro recebe | — | 5% | — (ele é o cliente) |
| Plataforma fica com | 15% | 10% | 15% |
| Guardiã recebe | 100% do preço dela | 100% do preço dela | 100% do preço dela |

No código: `TAXA_SERVICO`, `COMISSAO_PARCEIRO` e `comissaoParceiro` em `lib/precos.ts`. Toda tela que mostra
percentual ou valor calcula por lá, então mudar a regra é mudar um número só.

## O que já está no site (07/12)

| Peça | Onde | O que faz |
| --- | --- | --- |
| Link do parceiro | `/?p=hostel-ladeira` (qualquer página aceita o `?p=`) | `CapturaParceiro` (no layout) guarda o parceiro no aparelho por 30 dias; vale o último link usado |
| Lista de parceiros | `lib/parceiros.ts` | 3 parceiros **fictícios** de exemplo: Hostel Ladeira, Hotel Maré Mansa e Casa no Rio Vermelho |
| Faixa na vitrine | Home (`FaixaParceiro`) | "Hostel Ladeira indicou o Conectaê para você…", em PT, EN e ES, com "Parceiro de exemplo" |
| Reserva (R3) | Pedido rápido (T5) | "Taxa de serviço (15%)", "{nome} recebe R$ 160: 100% do preço dela", o sinal ("quando ela confirmar, você paga só a taxa…") e, se veio por parceiro, "R$ 8 desta taxa vão para quem indicou o Conectaê" |
| Pedido | `POST /api/chat` (1ª mensagem) | Grava `pedidos.parceiro` e `pedidos.comissao_parceiro` (5%). Precisa de `database/migracao_parceiros.sql`; sem ela, grava sem a indicação |
| Painel da guardiã | Pedido (E6) e cadastro (E3) | "Você recebe R$ X, 100% do seu preço. A taxa do Conectaê é paga pela turista" e, se veio por parceiro, "Hostel Ladeira indicou o Conectaê…" |
| Página para parceiros | `/parceiros` (rodapé: "Tenho hotel, hostel ou Airbnb") | Divulgar × contratar, quem recebe o quê, exemplo com a Neide, as regras e o botão "Abrir como hóspede do Hostel Ladeira" |

Os parceiros são de exemplo: nunca usar o nome ou a marca de um hotel de verdade sem parceria.

## Depois do Demoday

- Cartaz e display com o QR em PT, EN e ES para imprimir (hoje: gerar o QR do link `/?p=hostel-ladeira` à parte)
- `/empresas`: pedido de orçamento de evento (tipo de lugar, data, pessoas, idioma do público) para hotel, empresa,
  escola e evento cultural, com razão social e CNPJ para a nota
- E3 da guardiã: "Aceito fazer eventos em hotéis e escolas" + preço por evento; pedido de evento no painel dela
- Relatório mensal do parceiro: leituras, reservas, renda gerada e comissão
- Tabela `parceiros` no banco no lugar de `lib/parceiros.ts`; `pedidos.tipo` (turista ou evento)
- Cobrar a taxa e pagar as comissões: exige CNPJ e conta da plataforma. Até lá o app só calcula.

## Na demo

1. Abrir `/parceiros` e mostrar a regra: "15% de quem compra, 5% para o hotel que indicou, 100% para ela".
2. Tocar em **Abrir como hóspede do Hostel Ladeira** (ou escanear um QR desse link): a vitrine abre com a faixa.
3. Escolher a oficina da Neide, 2 pessoas: o resumo mostra R$ 160 para ela, taxa de R$ 24 e R$ 8 para o hostel.

## Para o pitch

> "Como a turista encontra a guardiã? Pelo hotel. Cada hotel, hostel ou Airbnb parceiro recebe um QR code, de graça, e
> ganha 5% de cada reserva que vier por ele. A turista paga 15% de taxa, a guardiã recebe 100% do preço dela. E quando o
> hotel contrata uma roda de samba toda sexta, ela tem renda que se repete e um motivo concreto para tirar o MEI."
