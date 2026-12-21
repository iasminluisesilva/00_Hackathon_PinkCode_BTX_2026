# Conectaê · Hackathon BTX26: Elas em Campo

**Descubra a Bahia por quem faz a Bahia.** Produto **Conectaê**, feito pela equipe **PinkCode**.

- Site: https://pinkcode-btx26.vercel.app
- Modo pitch (a conversa traduzida em dois celulares): https://pinkcode-btx26.vercel.app/pitch
- Impacto (para a banca): https://pinkcode-btx26.vercel.app/impacto

**Desafio 4:** Economia Criativa, Turismo Comunitário, Afroturismo, Qualificação e Empreendedorismo Feminino.

## A ideia em uma frase
 
A mulher conta, quem chega escuta, as duas conversam e o saber vira renda: um serviço que leva a cultura afro-baiana
para turistas, moradores, hotéis, empresas, escolas e eventos culturais.

## O problema

A cultura afro-baiana é guardada e transmitida por mulheres negras que continuam invisíveis, mal remuneradas e que
muitas vezes não se reconhecem como empreendedoras. Quando esse saber não gera reconhecimento nem renda, ele deixa de
ser passado adiante. A Copa do Mundo Feminina de 2027 vai trazer o mundo para Salvador: a cultura delas vira
cartão-postal, mas o dinheiro e o reconhecimento não chegam até elas.

## Como funciona

1. **Ela conta** (`/conte`): 6 perguntas, uma por tela, por áudio ou texto. A IA organiza a história sem inventar,
   sugere a experiência com preço justo e traduz para inglês e espanhol. Ela confere, ajusta e publica.
2. **A turista descobre e escuta** (`/` e `/ela/012`): lista ou mapa, filtros por saber, preço, duração e
   acessibilidade. Na página de cada mulher, a história na voz dela, com legenda no idioma da turista.
3. **Elas conversam** (`/conversa`): o botão "Quero viver essa experiência" abre a conversa no próprio app,
   traduzida nos dois sentidos, inclusive áudio. A guardiã responde pelo painel dela.
4. **Ela acompanha** (`/guardia`): painel com renda, pedidos (aceitar, recusar, marcar como realizado),
   experiências e perfil.
5. **Empresas contratam** (`/parceiros`): hotéis, hostels e anfitriões de Airbnb divulgam com um QR code e ganham 5%;
   hotéis, empresas, escolas e eventos culturais contratam a guardiã para um evento no espaço deles.

**Quem compra:** pessoa (CPF), como a turista ou o morador de Salvador, ou empresa (CNPJ), como hotel, empresa, escola e
produtora de evento cultural. A Copa de 2027 traz o pico; os eventos e o calendário escolar sustentam o ano inteiro.

**Como medimos:** renda gerada para as mulheres, histórias registradas, mulheres ativas e % que passaram a se ver como
empreendedoras (pergunta 6 do cadastro).

**Modelo de negócio:** grátis para a mulher, que recebe 100% do preço dela. Quem compra (pessoa ou empresa) paga
**15% de taxa**; se a turista veio pelo QR de um hotel, hostel ou Airbnb parceiro, 5% vão para ele. A taxa é o sinal
da reserva: a turista paga a guardiã direto no dia. Outras receitas: eventos contratados por hotéis e escolas, licença
do painel de impacto para o poder público e patrocínio. Regras dos parceiros em `docs/PARCEIROS.md`.

## Situação em 07/12, 6h

**Pronto**
- [x] Site no ar com todas as telas da turista e da guardiã (`apps/web/TELAS.md`), impacto e modo pitch
- [x] Supabase com as 3 mulheres de exemplo (Dona Cida, Mestra Dandara, Neide), traduzidas, e a conversa da Sofía
- [x] Rotas de API: cadastro, transcrição, tradução, publicar, chat do app, pedidos e webhook do WhatsApp (desligado)
- [x] Tradução pelo DeepL funcionando
- [x] Canvas enviado no formulário oficial e modelagem de negócio escrita

**Falta para o Demoday** (em ordem)
- [x] Rodar `database/migracao_telas.sql` no Supabase: liga filtros de acessibilidade, pin no mapa, passos e a % de empreendedoras (feito 07/12, 6h50)
- [x] Áudio da história no ar para 8 das 10 mulheres, todas menos Tia Bete e Rosinha (voz gerada pela equipe, de 14 a 21 s, `database/audios_exemplo.sql`, feito 07/12)
- [x] Cadastrar mais 5 a 7 mulheres fictícias (documento "Povoamento do banco") e alguns pedidos realizados: 10 mulheres no ar, 16 pedidos simulados, Impacto com R$ 5.620 e 50% (`database/povoamento.sql`, feito 07/12). Na apresentação, dizer que os números são simulados
- [ ] Decidir sobre a chave da OpenAI: sem ela, o cadastro devolve sempre a Dona Cida de exemplo e o áudio não vira texto
- [x] Juntar a branch `feat/animacoes-e-pitch` na `main`
- [x] Conversa só no app, sem WhatsApp (decidido 07/12): a turista conversa em `/conversa`, a guardiã responde pelo painel e o `/pitch` mostra os dois lados
- [x] Regra do dinheiro e parceiros no site (07/12): a reserva mostra a taxa de 15% como sinal e os 100% dela; o link `/?p=hostel-ladeira` do QR mostra a faixa do parceiro e a parte dele (5%); página `/parceiros` no rodapé (`apps/web/HOTEIS_B2B.md`)
- [x] Rodar `database/migracao_parceiros.sql` no Supabase: o pedido grava o parceiro que indicou e os 5% dele (feito 07/12)
- [x] Rodar `database/migracao_interpretes.sql` e as vagas de exemplo (`database/vagas_exemplo.sql`): mural, agenda e ganhos da Júlia e da Rita vêm do banco (feito 07/12)

**Pitch**
- [ ] Definir quem apresenta
- [ ] Roteiro de 3 minutos
- [ ] Slides enviados até **16h**: 10 de pitch + 5 técnicos (feedback do mentor). Roteiro em `docs/PITCH.md`, dados e concorrentes em `docs/MERCADO.md`, custo e ROI em `docs/FINANCEIRO.md`
- [ ] Gravar vídeo da demo como plano B
- [ ] Ensaiar pelo menos 5 vezes com cronômetro
- [ ] Respostas para a banca divididas (técnica, negócio, impacto)

| Quando (seg, 07/12) | Marco |
| --- | --- |
| 10h | Congelar funcionalidades |
| **16h** | **Slides enviados** |
| 17h30 | Demoday (camisa oficial) |

## Decisões em aberto

Os documentos se contradizem nestes pontos. Vale a equipe bater o martelo antes do pitch:

1. **Nome:** o site e o logo dizem Conectaê; a fundamentação e os requisitos ainda dizem PinkCode. Proposta: Conectaê é o produto, PinkCode é a equipe.
2. ~~**Comissão**~~ **decidido:** 15% pagos por quem compra; 5% deles para o parceiro que indicou. A modelagem em PDF ainda fala em 10% a 20%.
3. **"Grátis para a mulher"** contra o "destaque patrocinado" pago por ela (modelagem, ideia futura).
4. ~~**Hotéis**~~ **decidido:** divulgar com QR é grátis; hotéis, hostels, escolas e Airbnb contratam as guardiãs para eventos. Plano em `docs/PARCEIROS.md`. No site desde 07/12: link do QR com a faixa e a parte do parceiro na reserva, e a página `/parceiros`. Pedido de evento, cartaz e relatório ficam para depois do Demoday.
5. **Números:** conferir antes de pôr no slide. Ver `docs/HISTORICO.md`.

## Estrutura

```
apps/web                 Site + rotas de API (Next.js). Como rodar: apps/web/README.md
apps/web/TELAS.md        Todas as telas e o fluxo (fonte mais nova das telas)
apps/web/API.md          Rotas de API, com exemplos
apps/bot                 Guia do back (PASSO_A_PASSO.md) e o prompt do cadastro
database                 schema, seed, traduções e migração do Supabase (ordem em database/README.md)
data/categorias.json     Saberes e "onde" em PT, EN e ES
data/regras.json         Checklist de regularização: fora do escopo, guardado para o futuro
docs                     Roteiro do pitch, mercado e concorrentes, custo e ROI, parceiros, histórico da ideia, PDFs e logo
```

## Equipe PinkCode

| Integrante | Frente |
| --- | --- |
| Victoria Caroline | Back e banco de dados |
| Monique Amorin | Front |
| Giovana Gusmão | Validação com mentores e pitch |
| Vitoria Mascarenhas | Canvas |
| Iasmin Silva | Modelagem de negócio |

## Fora do escopo

Pagamento pela plataforma (o app calcula a taxa e a comissão, mas não cobra), alertas de edital, rede pro bono, rotas
e mobilidade, avaliações. Dos parceiros (`docs/PARCEIROS.md`), o site tem o link do QR e a página `/parceiros`; o pedido
de evento, o relatório do parceiro e o checklist do MEI ainda não estão no site. O que foi abandonado em cada versão da ideia está em `docs/HISTORICO.md`.

## Regras do time

- A história é dela: a IA organiza, mas não inventa nem exagera. Publicar só com autorização.
- Dados fictícios marcados com `exemplo = true`. Nunca fotos de pessoas reais sem autorização.
- A conversa acontece só no app: o telefone dela nunca aparece para a turista.
- Nunca sugerir passeio guiado pela cidade (profissão regulamentada, Lei 8.623/1993).
- Nada de logo, mascote ou nome FIFA no produto (Lei 15.421/2026).
- Chave secreta nunca vai para o GitHub nem para o grupo.
