# Back · passo a passo (Victoria Caroline)

Tudo dentro do mesmo projeto Next.js da Monique (`apps/web`), nas rotas de API do Next. Um só deploy na
Vercel, uma só URL, sem servidor separado. **O código já está pronto**; o que falta são as contas e chaves
(Supabase, DeepL, OpenAI, Meta) e testar cada etapa.

```
apps/web/app/api/
  transcrever/route.ts   POST  áudio do navegador → texto
  cadastro/route.ts      POST  5 respostas → resumo, história e experiência sugerida (IA)
  publicar/route.ts      POST  salva mulher + experiência traduzidas (EN, ES) e o áudio da história
  chat/route.ts          GET/POST  chat simulado (plano B)
  whatsapp/route.ts      GET verificação da Meta · POST mensagens recebidas
apps/web/lib/
  supabase.ts   ia.ts   cadastro.ts   conversa.ts   whatsapp.ts   telefone.ts   textos.ts
```

Como a Monique chama cada rota: `apps/web/API.md`. Banco: `database/README.md`.

---

## Passo 1 · Supabase

1. supabase.com → New project (região São Paulo).
2. SQL Editor → cole e rode `database/schema.sql`, depois `database/seed.sql`.
   O schema já cria o bucket público `historias` no Storage.
3. Project Settings → API: copie **Project URL**, **anon public** e **service_role**.
4. Preencha `apps/web/.env.local` (modelo em `apps/web/.env.example`):

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...      # só no servidor: nunca no front, no chat ou no grupo
DEEPL_API_KEY=...                  # tradução (passo 2)
OPENAI_API_KEY=...
```

5. Mande para a Monique só a URL e a anon key.

✅ **Teste:** `npm run dev` em `apps/web` e abra `localhost:3000/api/chat?turista=demo-sofia`
→ volta a conversa da Sofía com a Dona Cida.

---

## Passo 2 · Tradução (DeepL) e IA (cadastro e transcrição)

**Tradução: DeepL** (`lib/traducao.ts`). Plano grátis **Developer**: crédito único de 1 milhão de caracteres (não renova), sobra para o hack
(uma página publicada gasta uns 2 mil; uma mensagem, uns 100).

1. deepl.com/pro-api → aba **API** → plano **Developer** → "Criar uma conta gratuita".
2. No fim do cadastro (ou em Conta → **Chaves de API**), copie a chave para `DEEPL_API_KEY` no `.env.local`
   e na Vercel.

O que ele traduz: a página dela (resumo, história, título, descrição) para inglês americano e espanhol
latino-americano, e o chat nos dois sentidos, detectando o idioma da turista. Se o DeepL falhar (cota, rede),
usa a OpenAI, se tiver chave; no chat, sem nenhuma, a mensagem chega no original.

✅ **Teste:**

```bash
curl -X POST localhost:3000/api/traduzir -H "Content-Type: application/json" -d '{"titulo":"Samba de roda no quintal","historia":"Aprendi a sambar com minha mãe, no terreiro."}'
```

→ `en` e `es` traduzidos e `"exemplo": false`.

**IA: cadastro e transcrição (OpenAI).** O DeepL não faz essas duas.

Já implementado em `lib/ia.ts`, com o prompt de `apps/bot/prompts/questionario.md`.
Modelos padrão: `gpt-4.1-mini` (texto) e `gpt-4o-mini-transcribe` (áudio). Dá para trocar no `.env.local`
com `OPENAI_MODEL` e `OPENAI_TRANSCRIBE_MODEL`. Sem a chave, `/api/cadastro` devolve a Dona Cida de exemplo.

✅ **Teste:**

```bash
curl -X POST localhost:3000/api/cadastro -H "Content-Type: application/json" -d '{"respostas":"Sou a Cida, do Curuzu. Sei cozinhar moqueca e vatapá. Aprendi com minha avó, que vendia quitute para criar os filhos. Posso ir na casa das pessoas. Umas 3 horas, até 10 pessoas."}'
```

→ JSON com nome, bairro, saber, resumo, história e experiência (sem `"exemplo": true`).

✅ **Teste da publicação** (texto, sem áudio):

```bash
curl -X POST localhost:3000/api/publicar -H "Content-Type: application/json" -d '{"autorizou":true,"nome":"Teste","bairro":"Curuzu","saber":"culinaria","resumo":"Teste","historia":"Aprendi com minha avó.","experiencia":{"titulo":"Teste","descricao":"Teste","onde":"vai_ate_voce","duracao_min":60,"max_pessoas":5,"preco_sugerido_pessoa":50}}'
```

→ `201` com o código dela. Confira em `vitrine` no Supabase e depois apague a linha de teste em `anfitrias`.

---

## Passo 3 · WhatsApp na Meta

1. developers.facebook.com → **Criar app** → tipo **Empresa (Business)**.
2. Adicionar o produto **WhatsApp** → **Configuração da API**.
3. Anote o **Phone number ID** do número de teste e gere o **token**.
   ⚠️ O token temporário expira em **24h**: na segunda de manhã, gere outro (ou crie um token de usuário do sistema).
4. Em **Para**, cadastre até 5 números que vão receber mensagens: o celular da "turista" e o da "anfitriã" da demo.
5. No Supabase, coloque o celular da "anfitriã" na Dona Cida (só dígitos, com 55 e DDD):

```sql
update anfitrias_privado set telefone = '5571XXXXXXXXX'
where anfitria_id = (select id from anfitrias where codigo = '012');
```

6. Deploy na Vercel com as variáveis do `.env.example` (o webhook precisa de URL pública com https):
   `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_VERIFY_TOKEN=pinkcode-btx26`,
   `WHATSAPP_APP_SECRET` (Configurações do app → Básico; confere que a mensagem veio da Meta),
   `GRAPH_VERSION=v23.0`, `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_SITE_URL`.
7. WhatsApp → **Configuração** → Webhook:
   - URL de callback: `https://SEU-APP.vercel.app/api/whatsapp`
   - Token de verificação: `pinkcode-btx26`
   - Assine o campo **messages**.

✅ **Teste:** ao salvar o webhook, a Meta mostra "verificado". Do celular da turista, mande "oi" para o
número de teste → volta a mensagem de boas-vindas em PT, EN e ES pedindo para abrir a página dela.

---

## Passo 4 · Conversa traduzida

Já implementada em `lib/conversa.ts` (`processarMensagem`), usada pelo webhook **e** pelo chat simulado:

1. Áudio → baixa da Meta → transcreve → segue como texto (guarda a transcrição como legenda).
2. Quem mandou é anfitriã? (telefone em `anfitrias_privado`)
   - **Sim:** acha o pedido pela mensagem marcada (`context.id` → `mensagens.wa_message_id`) ou o
     pedido aberto mais recente dela → traduz para o idioma da turista → manda para a turista.
   - **Não, é turista:** `#012` no texto abre o pedido com a experiência publicada da mulher; sem código,
     usa a conversa aberta dela → traduz para português → manda para a anfitriã com
     "toque e segure esta mensagem e escolha Responder".
3. Salva em `mensagens` (original, tradução, transcrição, ids do WhatsApp). Mensagem repetida pela
   Meta é ignorada.

⚠️ **Janela de 24h:** a Meta só deixa a plataforma mandar texto livre para quem falou com ela nas
últimas 24h. Antes da demo, os dois celulares mandam "oi" para o número.

✅ **Teste:** turista manda "Hola! Quiero la clase de cocina para 6 personas (#012)" → a anfitriã recebe
em português → ela responde por áudio marcando a mensagem → a turista recebe o texto em espanhol.

---

## Passo 5 · Plano B: chat simulado

`/api/chat` chama a mesma `processarMensagem`, com a turista identificada como `demo-...`: nada sai
para o WhatsApp, tudo fica no banco. A T3 da Monique lê com `GET /api/chat`.

✅ **Teste:**

```bash
curl -X POST localhost:3000/api/chat -H "Content-Type: application/json" -d '{"papel":"turista","codigo":"012","nome":"Emily","texto":"Hi! Can you cook with us on Sunday? We are 4"}'
```

→ `status: "ok"`, `novoPedido: true` e a mensagem traduzida para português.

---

## Checkpoints

| Hora | Pronto |
| --- | --- |
| 16h30 | Supabase com dados + chaves no `.env.local` + URL e anon key com a Monique |
| 17h30 | `/api/cadastro` e `/api/transcrever` respondendo com a IA de verdade |
| 18h | `/api/publicar` salvando história e experiência traduzidas |
| 18h40 | Webhook verificado na Meta |
| Noite | Conversa traduzida com áudio + plano B testado |
| Seg, 9h | Gerar token novo da Meta + mandar "oi" dos dois celulares |
