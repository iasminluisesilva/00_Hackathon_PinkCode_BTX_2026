# Como a ideia chegou até aqui

A ideia mudou seis vezes entre 03/12 e 07/12 (e ganhou ajustes em 07/12, abaixo). Este arquivo existe para ninguém se perder: **só a última fase vale**.
O resto é histórico. Os PDFs das fases antigas ficam fora do repositório, na pasta `_arquivo` do computador da equipe.

| Fase | Quando | Ideia | O que aconteceu |
| --- | --- | --- | --- |
| 0 | 03/12 | Tema 3 (saúde no futebol feminino de base) e Tema 1 (criança perdida na Fonte Nova) | Descartadas |
| 1 | 03/12 | **Da Fonte Nova ao Rolê**: rotas acessíveis para torcedoras até o estádio e os bares, com reserva de mesa | Virou a fase 2 |
| 2 | 04/12 | **+ Vitrine Delas**: negócios de mulheres no caminho, cardápio em 3 idiomas, WhatsApp traduzido | Bares e reservas saíram |
| 3 | 06/12, manhã | **PinkCode, regularização assistida**: roteiros, mapa, checklist de MEI e licença, alertas de edital, selo, pedidos coletivos | Saíram rotas; o checklist ficou em `data/regras.json` |
| 4 | 06/12, 12h | **Experiências culturais**: o saber dela vira experiência paga ("elas vêm até você" ou "vá até elas") | Escopo grande demais |
| 5 | 06/12, 16h | **"A história delas, na voz delas"** (depois dos mentores): ela conta, a turista escuta, elas conversam | Base do produto atual |
| **6** | **06/12, noite → hoje** | **Conectaê**: a fase 5 com o mapa e o painel da guardiã de volta (`apps/web/TELAS.md`, 22h), Canvas e modelagem de negócio | **Versão atual** |

## O que foi abandonado (não volta para o pitch)

- Rotas, metrô, ônibus, bares, reservas de mesa
- Cardápio trilíngue e leitura de cardápio por foto
- Regularização: perguntas de MEI e licença, checklist, alertas de edital, selo "Credenciada"
- Pedidos coletivos e rede de cooperação entre empreendedoras
- Rede pro bono, categoria Futebol
- Selo Mulheres Seguras, Ligue 180, compartilhar localização
- Questionário de 7 perguntas com 2 ou 3 experiências sugeridas
- Persona antiga: Dona Cida baiana de acarajé no Rio Vermelho. **Hoje ela é cozinheira do Curuzu.**

Intérpretes e hotéis com QR code chegaram a sair e **voltaram em 07/12**, com regras novas: ver
`apps/web/RESERVA_E_INTERPRETES.md` e `docs/PARCEIROS.md`.

## O que mudou da fase 5 para a 6

| Assunto | Fase 5 (Requisitos e Fundamentação em `docs/`) | Fase 6 (o que está no site) |
| --- | --- | --- |
| Nome | PinkCode | Conectaê (PinkCode é a equipe) |
| Mapa | Fora do escopo | Dentro (P1), só para quem recebe no espaço dela |
| Perguntas do cadastro | 5 | 6 (a 6ª, "você se considera empreendedora?", mede o impacto) |
| Telas | A1, A2, T1, T2, T3 | T0 a T7 e E0 a E8 |
| Guardiã | Só cadastro | Cadastro + painel, pedidos, experiências e perfil |
| Acessibilidade | Do site | Do site + filtro de experiências acessíveis |
| Conversa | Pelo WhatsApp da plataforma (chat simulado só como plano B) | Só no app, desde 07/12: a turista em `/conversa`, a guardiã responde pelo painel |
| Dinheiro | Comissão sobre a experiência, de 10% a 20%, descontada do que a mulher recebe | Ela recebe 100% do preço dela; quem compra paga 15% de taxa, que é o sinal da reserva (07/12) |
| Hotéis, hostels e Airbnb | "Catálogo para hotéis" fora do escopo; na modelagem, mensalidade ou comissão a definir | Divulgar com QR é grátis e rende 5% das reservas (saem dos 15%); contratar um evento paga os 15%. No site: link `?p=` e `/parceiros` (07/12) |
| Intérpretes | Fora do escopo | Dentro: inglês, espanhol e Libras, 100% da hora para ela |

## 07/12: a conversa ficou só no app

A turista faz o pedido e conversa dentro do Conectaê; a guardiã lê e responde pelo painel. A tradução continua
igual (texto e áudio). O WhatsApp da plataforma saiu: o código ficou guardado, desligado.

Os PDFs que ainda falam de WhatsApp estão em "O que ajustar à mão nos PDFs", abaixo.

**Para o pitch:**

- A turista não precisa de conta nem de número: pede e já conversa.
- A guardiã vê pedidos e conversas no mesmo painel, com a resposta traduzida para o idioma da turista.
- Sem custo por mensagem da Meta e sem a janela de 24h do WhatsApp.
- O que perdemos (se a banca perguntar): ela ainda não recebe aviso de mensagem nova; vê quando abre o painel.

**O WhatsApp continua em outros lugares** (não é a conversa): login da guardiã com código pelo número, botão
"Compartilhar no WhatsApp", aviso de trabalho para intérpretes e o check-in dos hotéis em `PARCEIROS.md`.

## 07/12: a regra do dinheiro e os parceiros

**15% de quem compra, 5% para o hotel que indicou, 100% para ela.** A guardiã (e a intérprete) recebem 100% do
preço. Quem compra, turista ou empresa, paga 15% de taxa sobre experiência + intérprete; a taxa é o sinal, pago
quando ela confirma, e o resto vai direto para ela no dia. Se a turista veio pelo QR de um hotel, hostel ou Airbnb
parceiro, 5% saem da taxa para ele (a plataforma fica com 10%). Divulgar é grátis; quem contrata evento é cliente.
Regras completas em `docs/PARCEIROS.md`; o que já está no site em `apps/web/HOTEIS_B2B.md`.

Saiu: o link `?hotel=`, o painel do hotel e a assinatura mensal do hotel (versão das 8h do `HOTEIS_B2B.md`).

## 07/12: a home vende e "guardiã" virou "empreendedora"

Feedback da mentora: a home parecia um site educativo, não um serviço à venda. Mudou:

- Título e subtítulo dizem o que se compra: experiências com as mulheres de Salvador, com preço "a partir de" e
  um botão só, **Ver experiências**. O "Como funciona" saiu do topo.
- A aba **Explorar** virou **Contratar** (em inglês, Book; em espanhol, Reservar).
- No site, a mulher que vende é **empreendedora**: botão "Sou empreendedora", "Área da empreendedora", "Primeira vez
  aqui?". "Guardiã" não dizia nada para quem vende. Nos documentos e no código o nome interno continua guardiã.

## 07/12: não é só turista, pessoas e empresas compram

Ideia trazida pela mentora: oficinas e rodas culturais são muito procuradas em eventos. Então quem compra pode ser
**pessoa (CPF)**, como a turista ou o morador de Salvador, ou **empresa (CNPJ)**, como hotel, hostel, empresa, escola e
produtora de evento cultural. Os produtos são dois: a **experiência** na vitrine (preço por pessoa) e o **evento** sob
pedido (preço por evento). A regra do dinheiro não muda: 15% de quem compra, 5% para quem indicou, 100% para ela.

Depois, o mentor pediu o pitch em 10 slides + 5 técnicos, com custo, lucro, ODS, ROI, equilíbrio e a agenda da Copa,
e várias portas de entrada em vez de uma só (`docs/PITCH.md` e `docs/FINANCEIRO.md`).

A Copa de 2027 deixa de ser o negócio inteiro e vira o pico; os eventos de empresa, a programação cultural e o calendário
escolar sustentam o ano. Detalhes em `docs/PARCEIROS.md` ("Quem compra"); o pitch em `docs/PITCH.md`; mercado e
concorrentes em `docs/MERCADO.md`.

## O que ajustar à mão nos PDFs

| PDF | Onde | Trocar por |
| --- | --- | --- |
| Business Model Canvas | Custos: "Nuvem, IA e WhatsApp (por uso)" · Canais: "WhatsApp" · Recursos: "App e bot de WhatsApp" | "Nuvem e IA (por uso)" · "Chat do app" · "App com chat traduzido" |
| Business Model Canvas | Segmentos de clientes: "Turistas e torcedoras da Copa 2027", "Hotéis, hostels e Airbnb", "Poder público e patrocinadores" | Acrescentar "Moradores de Salvador" e "Empresas, escolas e eventos culturais (contratam eventos)"; pessoa (CPF) ou empresa (CNPJ) |
| Business Model Canvas | Receita: "Comissão por experiência" | "Taxa de 15% paga por quem compra (5% para o parceiro que indicou)" e "Eventos contratados por hotéis e escolas" |
| Modelagem de Negócio | WhatsApp: pp. 5 a 8, 11, 12, 15 e 18, incluindo o custo de R$ 0,035 por mensagem (p. 6) e a fonte AiSensy (p. 18) | Conversa no app; tirar o custo por mensagem e a fonte |
| Modelagem de Negócio | Comissão: p. 6 ("faixa inicial proposta: 10% a 20%"; hotel com "mensalidade fixa ou comissão"), p. 7 ("a plataforma retém um percentual", "quanto a mulher receberá líquido"), p. 8 ("a mulher recebe o valor líquido"), p. 9 (fórmula da receita) e p. 15 | Ela recebe 100%; taxa de 15% paga por quem compra; 5% para o parceiro que indicou; hotel não paga para divulgar |
| Modelagem de Negócio | p. 6: "intérpretes, catálogo para hotéis" como etapas futuras | Já estão no site (07/12) |
| Fundamentação | WhatsApp: pp. 4 a 7 · Receita: "Comissão por experiência realizada" (p. 6) · p. 8: "Intérpretes, catálogo para hotéis" como futuro | Conversa no app · a regra dos 15%, 5% e 100% · já estão no site |
| Requisitos | pp. 1 a 3 (WhatsApp) e p. 2 ("Intérpretes, catálogo para hotéis" fora do escopo) | Já está desatualizado (as telas valem por `apps/web/TELAS.md`) |

## Números: conferidos em 07/12, 14h

Conferidos com fonte; a lista completa e os links estão em `docs/MERCADO.md`.

| Dado | Onde aparece | Veredito |
| --- | --- | --- |
| 46,5% (renda das mulheres negras sobre a dos homens brancos) | Fundamentação | **Certo:** Ceert, PNAD 2025, via Agência Brasil (05/06/2026). Trocar o link da fonte |
| R$ 2.645,93 (mulheres negras na Bahia) | Fundamentação | **Não usar com esse rótulo:** é só emprego formal em empresas com 100 ou mais funcionários (MTE) |
| R$ 2.090,16 (empreendedoras negras no Brasil) | Modelagem | **Certo:** Agência Sebrae, PNAD 4º tri/2025. É 40,6% do que ganha um empresário branco |
| 79,5% de população negra (Bahia) | Fundamentação | **Trocar por 79,7%** (IBGE, Censo 2022) |
| 82% de população negra (Salvador) | Modelagem | **Trocar por 83,2%** (IBGE, Censo 2022) |
| 79% das donas de negócio da Bahia são negras | Fundamentação | **Certo, se disser "das mulheres donas de negócio"** (Sebrae Bahia, 2026) |
| Jogos em Salvador | Fundamentação e Modelagem | **"7 jogos na Fonte Nova, de 25/06 a 12/07/2027"** (FIFA). Não dizer as datas de cada jogo: o sorteio de 11/12 pode mudar |
| "90% dos viajantes" | Modelagem | Não usar: não confirmado |

## Concorrente que a banca pode citar

A **Diaspora.Black** (afroturismo, mais de 800 fornecedores, já traduz com IA; para empresas, vende treinamento de
diversidade). Comparação completa com Airbnb, GetYourGuide, Viator e outros em `docs/MERCADO.md`. Então o diferencial do Conectaê não é
a tradução: é **a história na voz dela**, o cadastro feito por quem nunca se viu como empreendedora e o preço que
paga o tempo dela.
