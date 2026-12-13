# Banco de dados · Conectaê (Supabase)

Modelo focado no problema: **a história delas, na voz delas**, e a conversa traduzida com a turista.

## Como rodar

Supabase → **SQL Editor** → cole o arquivo inteiro → **Run**, nesta ordem:

| # | Arquivo | O que faz | Rodado no Supabase? |
| --- | --- | --- | --- |
| 1 | `schema.sql` | Tabelas, views, permissões e o bucket `historias` | sim |
| 2 | `seed.sql` | As 3 mulheres de exemplo e a conversa da Sofía | sim |
| 3 | `traducoes_exemplo.sql` | Inglês e espanhol das 3 mulheres de exemplo | sim |
| 4 | `migracao_telas.sql` | Mapa, acessibilidade, passos, pedido rápido e pergunta 6 (telas de 06/12, 22h) | sim (07/12, 6h50) |
| 5 | `povoamento.sql` | Mais 7 mulheres fictícias, 16 pedidos realizados e 3 conversas (documento "Povoamento do banco") | sim (07/12, pela API) |
| 6 | `migracao_interpretes.sql` | Intérpretes (Júlia e Rita de exemplo), vagas e valor dividido no pedido (`apps/web/RESERVA_E_INTERPRETES.md`). Testado num Postgres local, duas vezes seguidas | sim (07/12) |
| 7 | `migracao_parceiros.sql` | Parceiro que indicou (link `?p=` do QR) e a comissão dele (5%) no pedido (`docs/PARCEIROS.md`). Não depende do 6. Testado num Postgres local, duas vezes seguidas | sim (07/12) |
| 8 | `ajuste_entregas.sql` | Pedido da mentoria: o que cada uma das 10 entrega (título, descrição e passos) e história ancestral no lugar da avó. Depende do 5, não do 6 nem do 7 | sim (07/12, pela API) |
| 9 | `audios_exemplo.sql` | Áudio da história de 8 das 10 mulheres, todas menos Tia Bete e Rosinha (bucket `historias`, pasta `exemplo/`) e a legenda igual ao que o áudio fala. Depende do 8 | sim (07/12, pela API) |
| 10 | `vagas_exemplo.sql` | 11 vagas de intérprete para o mural, a agenda e os ganhos da Júlia e da Rita, com os mesmos ids da demonstração (`vagasDemo` em `apps/web/lib/interpretes.ts`). Os trabalhos já realizados usam pedidos realizados do 5, então o Impacto não muda. Depende do 5 e do 6 | sim (07/12) |

Depois confira em **Table Editor**: `anfitrias` com 10 linhas e `experiencias` com 10. Em **Storage**
aparece o bucket `historias`.

Todos **podem rodar de novo** sem apagar nada: só criam o que falta. Sem o 4, o site funciona completando
as 3 mulheres com os dados de `apps/web/lib/demo.ts`, mas filtros de acessibilidade, pin no mapa e a % de
empreendedoras só valem para elas.

## Diagrama

```mermaid
erDiagram
    anfitrias ||--o| anfitrias_privado : "telefone (privado)"
    anfitrias ||--o{ experiencias : oferece
    experiencias ||--o{ pedidos : recebe
    pedidos ||--o{ mensagens : conversa

    anfitrias { uuid id PK
      text codigo UK "vai na mensagem do pedido"
      text nome
      text saber
      text historia_audio_url
      text historia_pt_en_es
      text resumo_pt_en_es
      bool autorizou_publicacao }
    anfitrias_privado { uuid anfitria_id PK
      text telefone UK
      jsonb respostas_cadastro }
    experiencias { uuid id PK
      uuid anfitria_id FK
      text onde "vai_ate_voce | no_espaco_dela"
      text titulo_pt_en_es
      numeric preco_pessoa
      bool publicada }
    pedidos { uuid id PK
      uuid experiencia_id FK
      text turista_nome
      text turista_tel "telefone ou demo-..."
      text idioma_turista
      text status }
    mensagens { uuid id PK
      uuid pedido_id FK
      text direcao
      text texto_original
      text texto_traduzido
      text transcricao
      text wa_message_id
      text wa_id_recebida UK }
```

## Tabelas

| Tabela | Para quê | Telas |
| --- | --- | --- |
| `anfitrias` | Perfil público: nome, bairro, saber, foto, **áudio e texto da história** em PT/EN/ES | T1, T4 |
| `anfitrias_privado` | Telefone dela (opcional, contato da equipe) e respostas brutas do cadastro. Só o back lê | nenhuma (só o back) |
| `experiencias` | O que a turista contrata: título, descrição, onde, duração, preço, acessibilidade | T1–T4, E3, E7 |
| `pedidos` | Uma turista pedindo uma experiência. `turista_tel = demo-...`: a turista do chat do app, sem telefone. Com o 6: valor dela (100%), da intérprete e a taxa de 15%; com o 7: o parceiro que indicou e os 5% dele | T5, T6, E6 |
| `mensagens` | Conversa: original, tradução, transcrição do áudio (as colunas `wa_*` são do WhatsApp, desligado) | T6, E6 |
| `vitrine` (view) | Mulher + experiência publicada, numa linha só | T1–T4 |
| `impacto` (view) | Histórias registradas, mulheres ativas, renda gerada (+ % de empreendedoras depois da migração) | `/impacto` |

Saberes e `onde` válidos: `data/categorias.json` (no código: `SABERES` e `ONDE` em `apps/web/lib/tipos.ts`).

## Decisões

- **Código na mulher** (`#012`). A primeira mensagem do chat leva o código dela; o back abre o pedido
  para a experiência publicada mais recente. Uma experiência publicada por mulher (publicar de novo troca).
- **Telefone fora da tabela pública.** O front lê `anfitrias` com a chave pública, então o telefone fica
  em `anfitrias_privado`, sem política de leitura. O site e o chat nunca mostram o número dela.
- **Traduções salvas** (`_pt`, `_en`, `_es`) na publicação, não geradas na hora: a página abre rápido no 4G.
- **Conversa só no app (07/12).** A turista conversa em `/conversa` e ganha `turista_tel = demo-...`
  (sem telefone); a anfitriã responde pelo painel. Nada sai para o WhatsApp.
- **Colunas do WhatsApp, guardadas para um dia.** O webhook `/api/whatsapp` continua no código, desligado.
  Se voltar: `wa_id_recebida` é único (mensagem repetida da Meta é ignorada) e `wa_message_id` liga a
  resposta marcada da anfitriã (`context.id`) ao pedido. Telefone de verdade em `turista_tel` = WhatsApp.

## Quem pode ler o quê (RLS)

| Quem | Lê | Escreve |
| --- | --- | --- |
| Front (`NEXT_PUBLIC_SUPABASE_ANON_KEY`) | `vitrine`, `impacto`, `anfitrias` que autorizaram, `experiencias` publicadas | nada |
| Back (`SUPABASE_SERVICE_ROLE_KEY`, só no servidor) | tudo | tudo |

Telefones, pedidos e mensagens só passam pelas rotas de API (`apps/web/API.md`).
O bucket `historias` é público: o áudio toca na página dela. Quem grava nele é só o back.

## Exemplos

Front (chave pública):

```ts
supabasePublico().from("vitrine").select("*");                            // T1
supabasePublico().from("vitrine").select("*").eq("saber", "capoeira");    // T1 com filtro
supabasePublico().from("vitrine").select("*").eq("codigo", "012").single(); // T4
supabasePublico().from("impacto").select("*").single();                   // impacto
```

Texto no idioma escolhido: `item[\`historia_${lang}\`] ?? item.historia_pt`.

Back (service role), em `apps/web/lib/conversa.ts`:

```ts
// Quem mandou é anfitriã?
db().from("anfitrias_privado").select("anfitria_id").in("telefone", variantesTelefone(from)).maybeSingle();

// Turista mandou "#012": a experiência publicada dela
db().from("anfitrias").select("id").eq("codigo", "012").maybeSingle();
db().from("experiencias").select("id").eq("anfitria_id", id).eq("publicada", true)
  .order("criado_em", { ascending: false }).limit(1).maybeSingle();
```

## Dados da demo (seed)

- 10 mulheres fictícias, todas com `exemplo = true`, história em primeira pessoa, PT/EN/ES e uma
  experiência cada. As 3 do `seed.sql`: Dona Cida #012, Mestra Dandara #021, Neide #030. As 7 do
  `povoamento.sql`: Tia Bete #039 (samba, Plataforma), Dona Nalva #048 (samba, Engenho Velho da
  Federação), Rosinha #057 (artesanato, Ribeira), Dona Lia #066 (artesanato, Itapuã), Dona Detinha #075
  (histórias, Santo Antônio), Dona Iraci #084 (histórias, Lapinha) e Dona Nice #093 (culinária, Brotas).
  Códigos 0xx são de exemplo; as mulheres reais ganham de 100 a 999 em `/api/publicar`.
- 16 pedidos `realizado` simulados (`turista_tel = demo-<nome>-<código>`), de outubro a 5 de dezembro:
  somam R$ 5.620 no Impacto. A pergunta 6 das 10 dá 50% de empreendedoras. Na apresentação, digam que
  são números simulados. Três desses pedidos têm conversa traduzida (Emma com a Mestra Dandara, Martina
  com a Dona Nalva, Olivia com a Dona Iraci), que aparece no pedido, no painel dela.
- Os passos das 7 novas estão só em português (`passos_pt`): nas páginas em inglês e espanhol eles
  aparecem em português, como acontece com quem se cadastra de verdade.
- Pedido da mentoria (07/12, `ajuste_entregas.sql`), que vale para as 10: "só história não vende".
  O título diz o formato e o que a pessoa faz, come ou leva (ex.: "Aula de moqueca e vatapá, com
  almoço", "Oficina de fuxico: faça e leve a sua peça"). A descrição diz o que está incluído e o que
  é servido. Resumo e história falam do saber ancestral da comunidade, e não da avó. A mesma regra
  está no prompt do cadastro (`apps/web/lib/ia.ts`), para as mulheres reais.
- Telefone fictício da Dona Cida em `anfitrias_privado` (não aparece no site; a conversa é só no app).
- Conversa de exemplo da Sofía (Argentina, espanhol, 6 pessoas) com a Dona Cida: uma mensagem e uma
  resposta em áudio já traduzidas. A T6 abre com ela (`GET /api/chat?turista=demo-sofia`).
- Áudio da história (07/12, `audios_exemplo.sql`): Dona Cida, Mestra Dandara, Neide, Dona Nalva, Dona
  Lia, Dona Detinha, Dona Iraci e Dona Nice têm gravação de 14 a 21 s, com voz gerada pela equipe
  (fish.audio), em `historias/exemplo/<nome>.mp3`. A história dessas 8 (`historia_pt/en/es`) é o texto
  que o áudio fala, porque vira a legenda do player: se trocar um áudio, troque o texto junto. Tia Bete
  e Rosinha ainda estão sem áudio (a página mostra só o texto).
- Intérpretes (07/12, `migracao_interpretes.sql` e `vagas_exemplo.sql`): Júlia (inglês e espanhol,
  `...0001`) e Rita (Libras, `...0002`). No mural, 3 vagas abertas a partir de 12/12: Sarah e Tomás para
  a Júlia, Patrícia para a Rita. Já aceitas: Valeria em 15/12 (Júlia) e Marina em 17/12 (Rita). Seis
  pedidos realizados do `povoamento.sql` ganharam intérprete: a Júlia recebeu R$ 360 e a Rita R$ 300.
  O que a guardiã recebeu (`valor_total`) não mudou. As telas abrem com
  `/interprete/vagas?interprete=7d1e5a10-0000-4000-8000-000000000001` (troque o final por `002` para a Rita).
