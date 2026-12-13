# Reserva, intérpretes e valor · PinkCode

Versão de 07/12, 7h · complementa o `TELAS.md`

## A ideia em uma frase

A guardiã só fala português: a história e o roteiro já chegam traduzidos e o app traduz as **mensagens** entre as duas.
**No encontro, o app não traduz.** Se a turista quiser, uma **intérprete da comunidade** (inglês, espanhol ou **Libras**)
vai junto, por uma taxa extra; se não, o encontro é em português. Uma oficina, duas mulheres ganhando.

## Quem recebe o quê

| Parte | Quanto | Quem paga |
| --- | --- | --- |
| Guardiã | **100% do preço dela** × número de pessoas | Quem compra |
| Intérprete | **100% da taxa dela** (valor por hora × duração) | Quem compra |
| Plataforma | **Taxa de serviço de 15%** somada ao total | Quem compra |
| Parceiro (hotel, hostel, Airbnb) | **5%**, só se a turista veio pelo QR dele; sai dos 15% | — |

Quem compra pode ser pessoa (CPF: turista ou morador) ou empresa (CNPJ: hotel, empresa, escola, evento cultural); as
telas abaixo falam em "turista" porque a reserva pela vitrine é o caso da demo. Para a guardiã e para a intérprete, a
plataforma é gratuita: a comissão é cobrada de quem compra, como taxa de serviço.
A taxa de 15% está decidida (regras dos parceiros em `docs/PARCEIROS.md`); a hora de intérprete abaixo é **exemplo para
a demo** e o valor real é definido no piloto, com elas.

```ts
// lib/precos.ts · valores de exemplo, marcados como demonstração
export const TAXA_SERVICO = 0.15;                 // 15%, paga por quem compra
export const HORA_INTERPRETE = { en: 40, es: 40, libras: 60 }; // R$ por hora, exemplo

export function calcularValor(precoPessoa: number, pessoas: number, duracaoMin: number,
                              interprete?: "en" | "es" | "libras") {
  const experiencia = precoPessoa * pessoas;
  const horas = Math.ceil(duracaoMin / 60);
  const valorInterprete = interprete ? HORA_INTERPRETE[interprete] * horas : 0;
  const taxa = Math.round((experiencia + valorInterprete) * TAXA_SERVICO);
  return { experiencia, valorInterprete, taxa, total: experiencia + valorInterprete + taxa };
}
```

Exemplo (Oficina de tranças, R$ 80 por pessoa, 2 pessoas, 2h, intérprete de inglês):
experiência R$ 160 + intérprete R$ 80 + taxa R$ 36 = **R$ 276**. A guardiã recebe R$ 160 e a intérprete R$ 80.
Se a turista veio pelo QR de um hostel parceiro, R$ 12 dos R$ 36 vão para o hostel.

---

## Reserva da turista (substitui a T5)

O botão **Quero viver essa experiência** (T4) abre a reserva em 4 passos. A turista **não paga nada ao pedir**. Quando tudo
estiver confirmado, paga só a taxa de 15%, que é o sinal da reserva; a guardiã e a intérprete ela paga direto, no dia
(`docs/PARCEIROS.md`). Então não existe reembolso por falta de intérprete, e a plataforma não segura o dinheiro delas.

### R1 · Detalhes
- Data e horário que prefere
- Quantas pessoas (até o máximo da experiência)
- Seu nome
- Alguma necessidade de acessibilidade? (texto livre, opcional)

### R2 · Quer uma intérprete no encontro?
Cards de escolha (um só). As mensagens o app traduz sempre; aqui a escolha é só sobre o encontro:
- **Sem intérprete** · grátis · "Vocês combinam tudo pelas mensagens, que o app traduz. No encontro, ela fala português."
- **Intérprete de inglês** · + R$ X
- **Intérprete de espanhol** · + R$ X
- **Intérprete de Libras** · + R$ X
Aviso embaixo: "Intérprete precisa de 48h de antecedência. Se ninguém estiver disponível, a gente te avisa antes e você não paga a taxa."

### R3 · Resumo e valor
- Card da experiência (foto, título, nome dela, data, pessoas)
- Linhas de valor:
  - Experiência: R$ 80 × 2 pessoas = R$ 160
  - Intérprete de inglês (2h): R$ 80
  - Taxa de serviço (15%): R$ 36
  - **Total: R$ 276**
- Texto: "A Tia Mariazinha recebe R$ 160 e a intérprete, R$ 80: 100% do preço de cada uma."
- Texto: "Você não paga nada agora. Quando a Tia Mariazinha confirmar, você paga só a taxa (R$ 36), que garante a reserva.
  O resto você paga direto a elas, no dia."
- Se veio pelo QR de um parceiro (link `?p=`): "R$ 12 desta taxa vão para quem indicou o Conectaê: Hostel Ladeira. Você
  não paga nada a mais."
- Botão **Enviar pedido**

### R4 · Acompanhar o pedido
Linha do tempo com o status atual em destaque:
1. Pedido enviado
2. Aguardando a empreendedora aceitar
3. Procurando intérprete (só se pediu) → "Júlia vai com vocês" (foto, idiomas, selo de verificada)
4. **Confirmado: pagar a taxa** → botão **Pagar a taxa com Pix (demonstração)**
5. Taxa paga · "Reserva garantida. A experiência você paga direto a ela no dia"
6. Realizado · "A empreendedora e a intérprete receberam no dia"

Botões: **Conversar com ela** (abre a T6, no app) · **Cancelar pedido**

### R5 · Pagamento (demonstração)
- QR code de exemplo, com faixa "Demonstração: nenhum pagamento real"
- Quem recebe o quê: a guardiã e a intérprete, 100% do preço, direto no dia; a taxa (o Pix) fica com a plataforma, que
  repassa 5% ao parceiro que indicou, se houver
- Botão **Já paguei** → volta para R4 com status "Pago"

### Se ninguém aceitar a vaga de intérprete até 48h antes
A turista recebe: "Não encontramos intérprete para essa data." Opções: **Trocar a data** · **Seguir sem intérprete**
(o valor é recalculado sem a intérprete).

---

## Status do pedido

```
novo → aceito → procurando_interprete → confirmado → pago → realizado
           ↘ (sem intérprete) ───────────↗
recusado · cancelado · sem_interprete (volta para "confirmado" sem a taxa, se a turista seguir com o app)
```

- **novo:** turista enviou
- **aceito:** guardiã aceitou (se não pediu intérprete, pula para **confirmado**)
- **procurando_interprete:** a vaga está no mural
- **confirmado:** tudo certo, a turista pode pagar a taxa
- **pago:** taxa (sinal) paga; a experiência ela paga direto à guardiã, no dia
- **realizado:** guardiã marcou como realizada; o valor dela entra no painel de impacto e, se a turista veio por um
  parceiro, a comissão dele (5%) entra no relatório do mês

---

## Ajustes no lado da guardiã (E6 Pedidos)

- No pedido: data, pessoas, necessidades de acessibilidade e **"Com intérprete de inglês: procurando"** ou **"Júlia vai com vocês"**
- Ela vê **só o valor dela**: "Você recebe R$ 160, 100% do seu preço. A taxa do Conectaê é paga pela turista"
- Se a turista veio por um parceiro: "Hostel Ladeira indicou o Conectaê para a Emily. Isso não muda nada no que você recebe"
- Botões: **Aceitar** · **Recusar** · depois **Marcar como realizada**
- Aceitar é o que abre a vaga para as intérpretes

---

## Painel da intérprete (terceiro perfil do app)

Entrada pela T0 ou pelo rodapé: **Sou intérprete**.

### I1 · Cadastro
- Nome, foto, bairro
- Idiomas: inglês · espanhol · Libras
- Libras: certificado de tradutora e intérprete (a profissão é regulamentada pela Lei 12.319/2010). A equipe verifica antes de liberar.
- Inglês e espanhol: estudantes de Letras, professoras ou mulheres bilíngues da comunidade, com verificação
- Bairros que atende e dias livres
- Autorização para receber avisos de vaga no WhatsApp

### I2 · Mural de vagas
- Só aparecem vagas compatíveis: mesmo idioma, data livre, bairro que ela atende
- Card da vaga: experiência · guardiã · bairro · data e horário · duração · idioma · **"Você recebe R$ 80"**
- Filtro por data
- Aviso no WhatsApp quando abre uma vaga nova: "Vaga: oficina de tranças · Liberdade · sáb, 14h · 2h · inglês · R$ 80. Ver vaga"

### I3 · Detalhe da vaga
- Resumo da experiência, a história da guardiã (para ela já chegar sabendo o contexto), roteiro e palavras do saber
- Necessidades da turista
- Botão **Aceitar vaga**
- **A primeira que aceitar fica com a vaga**; ela some do mural das outras

### I4 · Minha agenda e ganhos
- Vagas confirmadas (data, local, guardiã, contato pela plataforma)
- Ganhos do mês
- Botão **Não vou conseguir ir** (devolve a vaga para o mural e avisa a equipe)

### Regras do mural
- A vaga só abre depois que a guardiã aceita o pedido
- **Rodízio justo:** nas primeiras 6h, a vaga aparece só para quem fez menos trabalhos no mês; depois abre para todas
- Vaga sem aceite até 48h antes → status **sem_interprete** e aviso para a turista

---

## Banco (rodar depois do schema atual)

```sql
create table if not exists interpretes (
  id                 uuid primary key default gen_random_uuid(),
  nome               text not null,
  bairro             text,
  foto_url           text,
  idiomas            text[] not null,          -- en | es | libras
  libras_certificada boolean default false,
  verificada         boolean default false,
  bairros_atende     text[],
  ativa              boolean default true,
  exemplo            boolean default true,
  criado_em          timestamptz default now()
);

create table if not exists interpretes_privado (
  interprete_id uuid primary key references interpretes(id) on delete cascade,
  telefone      text unique not null
);

create table if not exists vagas_interprete (
  id             uuid primary key default gen_random_uuid(),
  pedido_id      uuid references pedidos(id) on delete cascade,
  idioma         text not null,                -- en | es | libras
  valor          numeric(10,2) not null,
  status         text default 'aberta',        -- aberta | preenchida | expirada
  interprete_id  uuid references interpretes(id),
  aberta_em      timestamptz default now(),
  expira_em      timestamptz,                  -- 48h antes da experiência
  preenchida_em  timestamptz
);

alter table pedidos add column if not exists data_hora         timestamptz;
alter table pedidos add column if not exists interprete_idioma text;           -- null | en | es | libras
alter table pedidos add column if not exists valor_experiencia numeric(10,2);
alter table pedidos add column if not exists valor_interprete  numeric(10,2) default 0;
alter table pedidos add column if not exists taxa_servico      numeric(10,2);
alter table pedidos add column if not exists pago_em           timestamptz;
-- status passa a usar: novo | aceito | procurando_interprete | confirmado | pago | realizado | recusado | cancelado | sem_interprete

alter table interpretes         enable row level security;
alter table interpretes_privado enable row level security;
alter table vagas_interprete    enable row level security;
create policy "leitura publica" on interpretes for select using (verificada and ativa);
```

Rotas novas (back):
- `POST /api/pedidos` · cria o pedido com o valor calculado no servidor (`calcularValor`)
- `POST /api/pedidos/[id]/aceitar` · guardiã aceita; se tiver intérprete, cria a vaga
- `POST /api/vagas/[id]/aceitar` · intérprete aceita; só funciona se a vaga ainda estiver `aberta` (evita duas aceitarem)
- `POST /api/pedidos/[id]/pagar` · demonstração: a turista paga a taxa e o pedido muda para `pago`
- `POST /api/pedidos/[id]/realizado` · guardiã marca; soma no impacto (guardiã + intérprete)

Seed: 2 intérpretes de exemplo (Júlia, inglês e espanhol, estudante de Letras; Rita, Libras certificada), marcadas como exemplo.

---

## O que entra na demo (congelar às 10h)

| Prioridade | O quê |
| --- | --- |
| **P0** | R1, R2, R3 com o valor calculado; R4 com os status; R5 Pix de demonstração |
| **P0** | Na guardiã: "Você recebe R$ X" e o status da intérprete no pedido |
| **P1** | I2 Mural de vagas + I3 com **Aceitar vaga** (dá para mostrar a vaga mudando de "aberta" para "Júlia vai com vocês") |
| **Pitch** | I1 e I4 como telas do Figma, apresentadas como próximo passo |
| **Fallback** | Se o mural não ficar pronto, a equipe confirma a intérprete à mão e mostra o status mudando |

## Para o pitch

> "A Tia Mariazinha só fala português. A história e o roteiro chegam traduzidos, o app traduz as mensagens entre as duas
> e, se a turista quiser, uma intérprete da comunidade, inclusive de Libras, vai junto no encontro. A turista paga 15% de taxa para garantir a
> reserva e paga as duas direto, no dia: 100% do preço de cada uma. Uma oficina de trança, duas mulheres ganhando."
