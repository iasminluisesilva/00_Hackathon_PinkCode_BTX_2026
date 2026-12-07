# Back · passo a passo (Victoria Caroline)

Tudo dentro do mesmo projeto Next.js da Monique (`apps/web`), nas rotas de API do Next. Um só deploy na
Vercel, uma só URL, sem servidor separado. **O código já está pronto**; o que falta são as contas e chaves
(Supabase, DeepL, OpenAI) e testar cada etapa. Desde 07/12 a conversa é só no app: não precisa configurar
o WhatsApp (Meta).

```
apps/web/app/api/
  transcrever/route.ts   POST  áudio do navegador → texto
  cadastro/route.ts      POST  5 respostas → resumo, história e experiência sugerida (IA)
  publicar/route.ts      POST  salva mulher + experiência traduzidas (EN, ES) e o áudio da história
  chat/route.ts          GET/POST  chat do app (turista e anfitriã)
  whatsapp/route.ts      webhook da Meta (desligado desde 07/12)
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

## Passo 3 · Conversa no app

Desde 07/12 a conversa acontece só no app, sem WhatsApp. Já está implementada em `lib/conversa.ts`
(`processarMensagem`), chamada pelo `/api/chat`:

1. A turista faz o pedido rápido na página dela e cai em `/conversa`. A primeira mensagem leva o código
   da mulher e abre o pedido com a experiência publicada dela. A turista ganha um id `demo-...` (sem telefone).
2. Áudio gravado no navegador → transcreve → segue como texto (guarda a transcrição como legenda).
3. Mensagem da turista → traduz para português. Resposta da anfitriã (pelo painel, `/guardia/pedidos/<id>`)
   → traduz para o idioma da turista.
4. Salva em `mensagens` (original, tradução, transcrição). As duas telas perguntam por novidades a cada 2 s.

✅ **Teste:**

```bash
curl -X POST localhost:3000/api/chat -H "Content-Type: application/json" -d '{"papel":"turista","codigo":"012","nome":"Emily","texto":"Hi! Can you cook with us on Sunday? We are 4"}'
```

→ `status: "ok"`, `novoPedido: true` e a mensagem traduzida para português. Para responder como a anfitriã:
`{"papel":"anfitria","pedido_id":"<id do pedido>","texto":"Posso sim!"}`.

No navegador: `/ela/012` → **Quero viver essa experiência** → conversa. Depois `/guardia` → **Entrar como
Dona Cida** → Pedidos → responda. A resposta aparece traduzida na conversa da turista.

---

## Anexo · WhatsApp (desligado desde 07/12)

Não precisa para a demo. O webhook (`app/api/whatsapp/route.ts` e `lib/whatsapp.ts`) continua no código e
só liga com as chaves da Meta. Se um dia voltar:

1. developers.facebook.com → app **Empresa** → produto **WhatsApp** → anote o **Phone number ID** e gere o
   token (o temporário vale 24h).
2. Na Vercel: `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_VERIFY_TOKEN=pinkcode-btx26`,
   `WHATSAPP_APP_SECRET` e `GRAPH_VERSION=v23.0`.
3. Webhook: `https://SEU-APP.vercel.app/api/whatsapp`, token `pinkcode-btx26`, campo **messages**.
4. Telefone da anfitriã em `anfitrias_privado` (só dígitos, com 55 e DDD).
5. Limites: a Meta só deixa mandar texto livre para quem falou com o número nas últimas 24h (fora disso,
   precisa de template aprovado). E o botão do site teria de voltar a abrir o WhatsApp (saiu em 07/12).

---

## Checkpoints

| Hora | Pronto |
| --- | --- |
| 16h30 | Supabase com dados + chaves no `.env.local` + URL e anon key com a Monique |
| 17h30 | `/api/cadastro` e `/api/transcrever` respondendo com a IA de verdade |
| 18h | `/api/publicar` salvando história e experiência traduzidas |
| Noite | Conversa traduzida no app, com áudio (turista em `/conversa`, anfitriã no painel) |
