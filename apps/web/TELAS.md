# Telas e fluxo de navegação · Conectaê

Hackathon BTX26: Elas em Campo · versão de 06/12, 22h · referência: Airbnb Experiências

**Problema:** a cultura afro-baiana é guardada por mulheres negras que continuam invisíveis, mal remuneradas e que muitas vezes
não se reconhecem como empreendedoras. Sem reconhecimento nem renda, o saber deixa de ser passado adiante.

**Dois lados do app**
- **Turista:** procura experiências (lista ou mapa), filtra (inclusive por acessibilidade), conhece a história da mulher e conversa com ela no app.
- **Guardiã do saber:** conta a história por áudio, recebe a experiência pronta para vender, publica e acompanha pedidos e renda.
  No site ela é chamada de **empreendedora** desde 07/12 ("guardiã" não dizia nada para quem vende); nos documentos
  e no código o nome interno continua guardiã (`/guardia`, `NavGuardia`).

Prioridade: **P0** = demo não existe sem · **P1** = fazer se o P0 estiver pronto · **P2** = só se sobrar tempo.
Congelar funcionalidades segunda às 10h.

---

## Fluxo da turista

```
[T0 Boas-vindas] → [T1 Explorar: lista] ⇄ [T3 Mapa]
                        ↕
                   [T2 Filtros]
                        ↓ toca no card
                   [T4 Experiência] → [T5 Pedido rápido] → [T6 Conversa no app]
Barra inferior: Contratar · Salvas · Conversas (até 07/12, "Explorar"; em inglês, Book; em espanhol, Reservar)
```

### T0 · Boas-vindas (P2)
Só na primeira vez.
- Logo Conectaê + frase: "Descubra a Bahia por quem faz a Bahia"
- Idioma: PT / EN / ES (troca o `lang` da página)
- Dois botões: **Quero viver uma experiência** → T1 · **Sou empreendedora** → E0 (antes, "Sou guardiã de um saber": não dizia nada para ela)

### T1 · Explorar (lista) (P0)
**Topo (desde 07/12, feedback da mentoria: "bater o olho e saber o que o site vende"):** a home diz o que se compra.
- Título: **"Reserve experiências com as mulheres de Salvador."** (antes: "Salvador contada pelas mulheres.")
- Texto: **"Descubra a Bahia por quem faz a Bahia."** (o slogan fica) + "Aula de cozinha baiana, roda de samba, capoeira,
  tranças e turbantes, com as mulheres negras que guardam esses saberes."
- Lista: **"A partir de R$ 60 por pessoa"** (menor preço da vitrine) · "Ela vai até o seu hotel ou Airbnb, ou recebe no
  espaço dela" · "Conversa traduzida: cada uma escreve na sua língua" · "Sem criar conta. 100% do preço vai para ela"
- Botão: **Ver experiências e preços** (desce para a lista)
- Lista com o subtítulo "Preço por pessoa, duração e onde acontece. Toque numa experiência para ouvir a história dela e
  reservar."
- "Como funciona" com os passos da compra: **Escolha · Converse e reserve · Viva a experiência** (antes: Ela conta ·
  Você escuta · Vocês conversam)
- No menu e na barra inferior, **Contratar** no lugar de "Explorar" (em inglês, Book; em espanhol, Reservar)

O que ela vê na lista:
- Topo: busca "O que você quer viver?", seletor de idioma
- Chips de saber, com rolagem lateral: Todos · Culinária · Samba de roda · Capoeira · Tranças e turbantes · Artesanato · Histórias
- Linha de ações: botão **Filtros** (com número de filtros ativos) · alternador **Lista / Mapa**
- Atalho de acessibilidade logo abaixo: chip "♿ Acessível" (liga o filtro de acessibilidade mais usado)
- Cards (um por experiência):
  - Foto ou ilustração (com `alt`) + ♡ salvar
  - Título da experiência
  - Nome dela · bairro
  - Duração · até X pessoas
  - **R$ X por pessoa**
  - Selos: "Vai até você" ou "No espaço dela" + ícones de acessibilidade (com texto, não só ícone)
  - Botão pequeno ▶ "Ouvir a história" (toca um trecho)
- Estado vazio: "Nenhuma experiência com esses filtros. Limpar filtros"
- Quem chegou pelo QR de um hotel, hostel ou Airbnb parceiro (`/?p=hostel-ladeira`): faixa no topo, "Hostel Ladeira indicou o
  Conectaê para você…" (`HOTEIS_B2B.md`)

O que ela pode fazer: buscar, filtrar, trocar para o mapa, salvar, ouvir um trecho, abrir a experiência.

### T2 · Filtros (P0, painel que sobe de baixo)
- **Onde:** Vai até você (hotel, hostel, Airbnb) · No espaço dela · Tanto faz
- **Saber:** os mesmos chips da T1
- **Acessibilidade** (marcar quantos quiser):
  - Acesso sem degraus (cadeirante)
  - Banheiro adaptado
  - Atendimento para surdos (por texto ou Libras)
  - Descrição em áudio (cegos e baixa visão)
  - Ambiente calmo e grupo pequeno (autismo, TDAH, sensibilidade a barulho)
- **Preço por pessoa:** até R$ 50 · R$ 50 a 100 · acima de R$ 100
- **Duração:** até 1h · 1h a 3h · mais de 3h
- **Tamanho do grupo:** número de pessoas (só mostra experiências que comportam)
- Rodapé fixo: **Limpar** · **Mostrar X experiências**

### T3 · Mapa (P1)
- Mesmos chips de saber e botão Filtros da T1
- Pins por saber (cor + ícone, e o nome do saber no card: nunca só cor)
- Tocar no pin → card resumido embaixo (foto, título, preço, selos) → tocar abre T4
- Aviso fixo: "X experiências vão até você e não aparecem no mapa · Ver lista"
- Botão **Lista** para voltar (a lista é a alternativa acessível ao mapa)
- Só aparecem no mapa as experiências "No espaço dela" (usam `lat` e `lng`)

### T4 · Experiência (P0) · a tela mais importante
De cima para baixo:
1. Foto ou ilustração grande, ← voltar, ♡ salvar, compartilhar
2. Título · saber · bairro
3. Linha de resumo: duração · até X pessoas · "Vai até você" ou "No espaço dela"
4. **Conheça [nome]**: foto dela, "Empreendedora: ensina a moqueca e o vatapá das cozinheiras do Curuzu" (em inglês, "Your host"; em espanhol, "Tu anfitriona"), e o **player da história na voz dela**
   - Legenda no idioma da turista, embaixo do player, sempre visível
   - Botão "Ver transcrição completa"
5. **O que você vai viver:** 3 ou 4 passos curtos
6. **Onde:** mapa pequeno com o bairro (no espaço dela) ou "Ela vai até você: hotel, hostel ou Airbnb em Salvador"
7. **Acessibilidade:** lista com ✓ do que a experiência oferece e "Fale com ela se precisar de outra adaptação"
8. **Idiomas:** "Ela fala português. As mensagens com ela são traduzidas aqui no app. Para o encontro, você pode reservar uma intérprete."
9. **Bom saber:** o que levar, como cancelar (combinar com ela)
10. Barra fixa embaixo: **R$ X por pessoa** + botão **Quero viver essa experiência**
- Botão 🔊 **Ouvir** no topo: lê a página em voz alta

### T5 · Pedido rápido (P1, painel que sobe de baixo)
Antes de abrir a conversa:
- Seu nome
- Data que você prefere
- Quantas pessoas
- Alguma necessidade de acessibilidade? (texto livre, opcional)
- Botão **Continuar para a conversa** → abre a T6 com a mensagem pronta:
  `Hi! I want: Moqueca and vatapá cooking class, with lunch (#012) · 4 people · Dec 12 · wheelchair user`
- Desde 07/12 a conversa fica só no app (antes, o botão abria o WhatsApp da plataforma)
- Desde 07/12 também: se querem intérprete no encontro (sem intérprete ou intérprete; as mensagens o app sempre traduz) e o **valor** (`RESERVA_E_INTERPRETES.md`, R2 e R3):
  experiência + intérprete + **taxa de serviço (15%)**; "ela recebe 100% do preço dela"; "quando ela confirmar, você paga só a
  taxa, que garante a reserva; o resto, direto a ela no dia". Se a turista veio pelo QR de um parceiro: "R$ 8 desta taxa vão
  para quem indicou o Conectaê" (`HOTEIS_B2B.md`)

### T6 · Conversas · chat no app (P0)
- Lista de conversas (na demo, uma)
- Mensagens no idioma da turista; tocar em "ver original" mostra o português
- Áudio com a transcrição embaixo (legenda)
- Campo de texto + botão de gravar
- A turista vê só o lado dela; a anfitriã lê em português e responde pelo painel (E6)
- **Modo pitch (`/pitch`):** a conversa do app vista pelos dois lados, em dois celulares,
  para a apresentação. `/pitch?codigo=012` começa do zero; "Frases prontas" embaixo de cada celular
  põem a frase no campo (quem apresenta só toca em enviar)

### T7 · Salvas (P2)
- Cards salvos com ♡ (guardados no próprio navegador, sem login)

---

## Fluxo da guardiã do saber

```
[E0 Entrar] → [E1 Boas-vindas + autorização] → [E2 Conte sua história] → [E3 Sua experiência] → [E4 Publicada!]
                                                                                                      ↓
                                                  [E5 Meu painel] ⇄ [E6 Pedidos e conversa] · [E7 Minhas experiências] · [E8 Perfil]
Barra inferior (depois de publicar): Início · Pedidos · Experiências · Perfil
```

Regras para todas as telas dela: letra grande, uma ação por tela, tudo também por áudio, pergunta lida em voz alta (🔊), linguagem simples.

### E0 · Entrar (P1)
- Número do WhatsApp → código (na demo: escolher o perfil "Dona Cida" ou "Primeira vez aqui?")
- No menu e no rodapé, o link para cá é **Sou empreendedora** ("Ganhe com o que você sabe fazer: pedidos e renda")

### E1 · Boas-vindas (P0)
- Título: **"O que você sabe fazer tem valor. É um negócio."**
- Como funciona, em 3 passos com ícone: Você conta sua história → A gente monta sua experiência → Turistas do mundo todo te encontram
- Autorização (obrigatória para seguir):
  "Autorizo publicar a minha voz e a minha história na minha página. Posso apagar quando quiser."
- Botão **Começar**

### E2 · Conte sua história (P0)
Uma pergunta por tela, barra de progresso (1 de 6):
1. Qual é o seu nome e de onde você é?
2. O que você sabe fazer que veio da sua família, da sua comunidade ou da sua fé?
3. **Conte a história desse saber:** com quem você aprendeu e o que ele significa para você. (vai para a sua página)
4. Você prefere receber as pessoas no seu espaço ou ir até elas?
5. Quanto tempo leva e quantas pessoas você consegue receber?
6. Você se considera empreendedora? Sim · Mais ou menos · Ainda não (botões; serve para medir o impacto)

Em cada tela: botão grande 🎙 **Gravar** (vira ⏹ Parar), ▶ ouvir de novo, 🔁 regravar, ou ⌨ digitar. Botões Voltar e Próxima.
Depois da 6: tela de espera "Estamos montando a sua experiência..." (chama `/api/cadastro`).

### E3 · Sua experiência (P0)
- Topo: **"Isso que você sabe fazer é um negócio"**
- Prévia do card como a turista vai ver
- Campos editáveis: título · descrição · onde (vai até você / no meu espaço) · duração · máximo de pessoas
- **Preço por pessoa** com explicação em uma linha:
  "Sugestão: R$ 120. Ingredientes (R$ 30) + seu tempo de 3h (R$ 75) + reserva (R$ 15)."
  e embaixo: "Você recebe 100% desse preço. A taxa do Conectaê (15%) é paga por quem reserva, nunca por você."
- Se for no espaço dela: bairro ou ponto de encontro (vira o pin do mapa)
- **Acessibilidade do seu espaço:** os mesmos 5 itens do filtro da turista (marcar o que tem)
- Foto (opcional) e ▶ ouvir a sua história como vai ficar
- Prévia das traduções (EN e ES), recolhida
- Botão **Publicar** (chama `/api/publicar`)

### E4 · Publicada! (P1)
- "Sua história está no ar, [nome]!"
- Botão **Ver minha página** (abre a T4 dela) · **Compartilhar no WhatsApp** · **Ir para o meu painel**

### E5 · Meu painel (P1)
- "Olá, [nome]"
- 3 números grandes: **renda do mês** · **pedidos novos** · **experiências no ar**
- Últimos pedidos (nome da turista, data, pessoas, status)
- Atalho: Ver minha página

### E6 · Pedidos e conversa (P1)
- Lista de pedidos por status: Novos · Aceitos · Realizados
- Abrir pedido: dados (data, pessoas, necessidades de acessibilidade) + conversa **já em português**; áudio com transcrição
- Botões **Aceitar** / **Recusar** e, depois, **Marcar como realizada** (com o valor recebido, que entra na renda e no impacto)

### E7 · Minhas experiências (P2)
- Lista com editar, pausar e **+ Nova experiência** (refaz as perguntas 2 a 5)

### E8 · Perfil (P2)
- Foto, nome, bairro · **regravar minha história** · ver minha página · apagar minha história
- Depois da primeira experiência realizada: repete a pergunta "Você se considera empreendedora?"

### P1 · Impacto (P1, tela pública para a banca)
- Renda gerada para as mulheres · histórias registradas · mulheres ativas · % que passaram a se ver como empreendedoras

### P2 · Parceiros (`/parceiros`, desde 07/12, só em português)
- Para hotel, hostel e anfitrião de Airbnb; link no rodapé: **Tenho hotel, hostel ou Airbnb**
- "15% de quem compra, 5% para quem indicou, 100% para ela" · **Divulgar é grátis** (QR, 5% das reservas) · **Contratar gera
  renda que se repete** (evento no espaço dele, paga os 15%) · tabela "Quem recebe o quê" · exemplo com a Neide · as regras
- Botão **Abrir como hóspede do Hostel Ladeira** (parceiro de exemplo). Regras em `docs/PARCEIROS.md`; site em `HOTEIS_B2B.md`

---

## Ordem de construção (até segunda, 10h)

1. **P0:** T1 + T2 (com acessibilidade) → T4 → E1 → E2 → E3 → T6
2. **P1:** T3 Mapa → T5 → E4 → E5 → E6 → Impacto
3. **P2:** T0, T7, E7, E8

Se apertar: o mapa (T3) e o painel (E5, E6) saem. T1, T2, T4, E2, E3 e T6 não saem.

## Componentes

`CardExperiencia` · `ChipsSaber` · `PainelFiltros` · `SeloAcessibilidade` (ícone + texto) · `PlayerHistoria` (áudio + legenda) ·
`BotaoGravar` · `BarraProgresso` · `BarraReserva` (preço + botão fixo) · `BarraInferior` · `SeletorIdioma` · `BotaoOuvir`

## Acessibilidade base (todas as telas)

Contraste 4,5:1 · texto 16 px · alvos de 44 px · `alt` nos 3 idiomas · `lang` atualizado · foco visível e teclado ·
ícone sempre com texto · legenda em todo áudio · lista como alternativa ao mapa · respeitar "reduzir movimento" · VLibras (P1)

## Para o back (campos novos)

Rodar no SQL Editor depois do `schema.sql` atual:

```sql
alter table experiencias add column if not exists lat double precision;
alter table experiencias add column if not exists lng double precision;
alter table experiencias add column if not exists acessibilidade text[] not null default '{}';
  -- valores: sem_degraus | banheiro_adaptado | surdos | audiodescricao | ambiente_calmo
alter table experiencias add column if not exists passos_pt text[];
alter table pedidos add column if not exists data_desejada date;
alter table pedidos add column if not exists necessidades text;
alter table anfitrias add column if not exists se_ve_empreendedora text;  -- sim | mais_ou_menos | ainda_nao

create or replace view vitrine with (security_invoker = true) as
select
  a.id as anfitria_id, a.codigo, a.nome, a.bairro, a.saber,
  a.foto_url, a.foto_desc_pt, a.foto_desc_en, a.foto_desc_es,
  a.historia_audio_url, a.historia_pt, a.historia_en, a.historia_es,
  a.resumo_pt, a.resumo_en, a.resumo_es,
  e.id as experiencia_id, e.onde,
  e.titulo_pt, e.titulo_en, e.titulo_es,
  e.descricao_pt, e.descricao_en, e.descricao_es,
  e.duracao_min, e.preco_pessoa, e.max_pessoas, e.local_desc,
  e.lat, e.lng, e.acessibilidade, e.passos_pt
from anfitrias a
join experiencias e on e.anfitria_id = a.id
where a.autorizou_publicacao and e.publicada;
```

Filtro de acessibilidade no front: `.contains("acessibilidade", ["sem_degraus"])` na view `vitrine`.
