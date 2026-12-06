# Banco de dados · PinkCode (Supabase)

## Como rodar

1. Supabase → **SQL Editor** → cole `schema.sql` inteiro → **Run**.
2. Na mesma tela, cole `seed.sql` → **Run**.
3. Confira em **Table Editor**: `experiencias` com 3 linhas (#101, #102, #103) e `pedidos` com 2 (demo).

O `schema.sql` **apaga tudo e recria** (bloco 0). Pode rodar de novo sempre que o modelo mudar,
seguido do `seed.sql`. Depois do congelamento (seg, 10h), só `alter table`.

## Diagrama

```mermaid
erDiagram
    temas ||--o{ experiencias : "tema"
    anfitrias ||--|| anfitrias_privado : "telefone (privado)"
    anfitrias ||--o{ experiencias : oferece
    anfitrias ||--o{ questionarios : "respondeu"
    questionarios ||--o{ experiencias : "sugeriu"
    experiencias ||--o{ pedidos : recebe
    parceiros ||--o{ pedidos : "veio do QR"
    interpretes ||--o{ pedidos : acompanha
    pedidos ||--o{ mensagens : conversa
    pedidos ||--o{ avaliacoes : "nota"
    anfitrias ||--o| regularizacao : "sim/não"
    anfitrias ||--o{ pedidos_ajuda : pede
    voluntarias ||--o{ pedidos_ajuda : atende

    anfitrias { uuid id PK
      text codigo UK
      text nome
      text bairro
      text historia_pt_en_es
      text[] tags }
    anfitrias_privado { uuid anfitria_id PK
      text telefone UK
      timestamptz consentimento_em }
    experiencias { uuid id PK
      text codigo UK "vai no link do WhatsApp"
      text tema FK
      text categoria_doc
      text porta
      text titulo_pt_en_es
      numeric preco_pessoa
      float lat_lng
      bool publicada }
    pedidos { uuid id PK
      uuid experiencia_id FK
      uuid anfitria_id FK
      text canal "whatsapp | simulado"
      text idioma_turista
      text status }
    mensagens { uuid id PK
      uuid pedido_id FK
      text direcao
      text texto_original
      text texto_traduzido
      text transcricao
      text wa_id_recebida UK
      text wa_id_enviada }
    questionarios { uuid id PK
      jsonb respostas
      jsonb resultado "sugestões da IA"
      text status }
```

## Tabelas

| Tabela | Para quê | Telas |
| --- | --- | --- |
| `temas` | Lista curada de temas, com nome em PT/EN/ES. A IA só sugere o que está aqui | T1, T2, A3 |
| `anfitrias` | Perfil público: nome, bairro, foto, história, idiomas, selos | T4, A1 |
| `anfitrias_privado` | Telefone (identifica a anfitriã no WhatsApp) e aceite da LGPD. Só o back lê | bot |
| `questionarios` | Respostas do cadastro (texto ou áudio transcrito) + sugestões da IA | A2, A3 |
| `experiencias` | O que a turista contrata. `codigo` vai no link do WhatsApp | T2, T3, T4, A4 |
| `pedidos` | Um pedido da turista para uma experiência. `canal = simulado` é o plano B | A5, T5 |
| `mensagens` | Conversa: original, tradução, transcrição do áudio, ids do WhatsApp | A5, T5 |
| `avaliacoes` | Nota e comentário depois da experiência | A7 |
| `regularizacao` | 4 respostas de sim/não do checklist (regras em `data/regras.json`) | A6 |
| `pedidos_ajuda` | "Preciso de ajuda" → voluntária pro bono | A6 |
| `interpretes`, `voluntarias` | Rede de apoio | T4, A6 |
| `parceiros` | Hotéis e hostels do catálogo com QR code | T6 |
| `eventos` | Editais e calendário (alertas, P2) | — |
| `vitrine` (view) | Experiência publicada + anfitriã + nome do tema, numa linha só | T1–T4 |

## Decisões

- **Código na experiência, não na anfitriã.** Uma mulher pode ter mais de uma experiência; o
  `#101` no link diz ao bot exatamente qual. Experiência nova ganha código sozinha (sequência).
- **Telefone fora da tabela pública.** `anfitrias` é lida pelo front com a chave pública, então o
  telefone fica em `anfitrias_privado`. O botão do WhatsApp nunca expõe o número dela.
- **Traduções salvas** (`_pt`, `_en`, `_es`), não geradas na hora: a ficha abre rápido no 4G (RNF08).
- **`pedidos.anfitria_id`** é preenchido por trigger a partir da experiência, e `valor_total`
  (preço × pessoas) é gravado quando o pedido é aceito. Facilita "pedido aberto mais recente
  dela" no bot e os ganhos da A7.
- **`wa_id_recebida` é único**: se a Meta reenviar a mesma mensagem, o insert falha e o bot ignora.
  **`wa_id_enviada`** é o id da mensagem encaminhada: quando a anfitriã responde marcando a
  mensagem, o `context.id` aponta para ele.
- **Travas no banco:** tema fora da lista, tag inválida, telefone com máscara, experiência no mapa
  sem pin e pin a menos de 300 m da Arena Fonte Nova são recusados.

## Quem pode ler o quê (RLS)

| Quem | Lê | Escreve |
| --- | --- | --- |
| Front (`NEXT_PUBLIC_SUPABASE_ANON_KEY`) | `vitrine`, `temas`, `anfitrias`, `experiencias` publicadas, `parceiros`, `eventos`, avaliações das turistas, **pedidos e mensagens simulados** (T5) | nada |
| Back (`SUPABASE_SERVICE_ROLE_KEY`, só no servidor) | tudo | tudo |

- `interpretes` e `voluntarias`: o front lê só as colunas públicas. Use
  `select('id, nome, idiomas, descricao, preco_hora')`. Com `select('*')` dá erro de permissão
  (é o telefone/contato sendo protegido).
- Pedidos reais (WhatsApp), questionários, telefones e documentos só passam pelas rotas de API.

## Exemplos

Front (chave pública):

```ts
// T2: elas vêm até você, filtrando por tema
supabase.from("vitrine").select("*").in("porta", ["vem_ate_voce", "ambas"]).eq("tema", "culinaria");

// T3: pins do mapa
supabase.from("vitrine").select("*").in("porta", ["va_ate_elas", "ambas"]);

// T4: ficha
supabase.from("vitrine").select("*").eq("codigo", "101").single();

// T5: chat simulado, em tempo real
supabase.channel("chat").on("postgres_changes",
  { event: "INSERT", schema: "public", table: "mensagens", filter: `pedido_id=eq.${pedidoId}` },
  (p) => adicionar(p.new)).subscribe();
```

Texto no idioma escolhido: `exp[\`titulo_${lang}\`] ?? exp.titulo_pt`.

Back (service role):

```ts
// Quem mandou é anfitriã?
db.from("anfitrias_privado").select("anfitria_id").in("telefone", variantes(from)).maybeSingle();

// Turista mandou "#101"
db.from("experiencias").select("id, titulo_pt, anfitria_id").eq("codigo", "101").single();

// Pedido aberto mais recente da anfitriã
db.from("pedidos").select("*").eq("anfitria_id", id).in("status", ["novo", "aceito"])
  .order("criado_em", { ascending: false }).limit(1).maybeSingle();
```

## Dados da demo (seed)

- 3 anfitriãs (Dona Cida #101, Mestra Dandara #102, Neide #103), com tudo em PT/EN/ES.
- Telefones fictícios em `anfitrias_privado`. Para a demo real, troque o da Dona Cida
  (comando no topo do `seed.sql`).
- Pedido simulado da Sofía (Argentina, espanhol) com uma mensagem e uma resposta em áudio já
  traduzidas: a T5 e a A5 abrem com conteúdo.
- Pedido realizado da Emily com avaliação 5 e R$ 480: a A7 abre com conteúdo.
- Storage: bucket `fotos` (público) e `audios` (privado).
