# Back · passo a passo (Victoria Caroline)

Arquitetura mais simples para o tempo que temos: **tudo dentro do mesmo projeto Next.js da Monique** (`apps/web`),
usando as rotas de API do Next (`app/api/...`). Um só deploy na Vercel, uma só URL, sem servidor separado.

```
apps/web/app/api/
  transcrever/route.ts      POST  áudio do navegador → texto
  cadastro/route.ts         POST  5 respostas → resumo, história e experiência sugerida (IA)
  publicar/route.ts         POST  salva anfitriã + experiência traduzidas (EN, ES) e o áudio da história
  whatsapp/route.ts         GET   verificação da Meta · POST mensagens recebidas
  chat/route.ts             POST  chat simulado (plano B)
apps/web/lib/
  supabase.ts  ia.ts  whatsapp.ts  conversa.ts
```

Combine com a Monique: ela cria o projeto Next.js; você trabalha só em `app/api` e `lib`.

---

## Passo 1 · Supabase (14h20–14h40)

1. supabase.com → New project (região São Paulo).
2. SQL Editor → cole e rode `database/schema.sql`, depois `database/seed.sql`.
3. Project Settings → API: copie **URL**, **anon key** e **service_role key**.
4. Mande para a Monique só a URL e a anon key. A service_role fica só no back (nunca no front).
5. `.env.local` em `apps/web`:

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
OPENAI_API_KEY=...
WHATSAPP_TOKEN=...
WHATSAPP_PHONE_NUMBER_ID=...
WHATSAPP_VERIFY_TOKEN=pinkcode-btx26
NEXT_PUBLIC_WHATSAPP_NUMBER=...
GRAPH_VERSION=v21.0
```

`lib/supabase.ts`:

```ts
import { createClient } from "@supabase/supabase-js";
export const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // só no servidor
);
```

6. Storage → criar o bucket público **`historias`** (áudios das histórias).

✅ **Teste:** no Supabase, Table Editor → `experiencias` mostra 3 linhas.

---

## Passo 2 · IA: cadastro, transcrição e tradução (até 17h30)

`npm install openai`

`lib/ia.ts`:

```ts
import OpenAI from "openai";
import fs from "node:fs";
import path from "node:path";
const ai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const MODELO = "gpt-4o-mini"; // confira o modelo disponível na conta

const PROMPT_QUESTIONARIO = fs.readFileSync(
  path.join(process.cwd(), "../bot/prompts/questionario.md"), "utf8"
); // ou copie o system prompt direto para uma constante

export async function sugerirExperiencias(respostas: string) {
  const r = await ai.chat.completions.create({
    model: MODELO,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: PROMPT_QUESTIONARIO },
      { role: "user", content: respostas },
    ],
  });
  return JSON.parse(r.choices[0].message.content!);
}

export async function traduzir(texto: string, para: "pt" | "en" | "es") {
  const r = await ai.chat.completions.create({
    model: MODELO,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content:
        `Detecte o idioma do texto e traduza para "${para}" de forma natural e calorosa. ` +
        `Responda só JSON: {"idioma_original":"pt|en|es|outro","traducao":"..."}` },
      { role: "user", content: texto },
    ],
  });
  return JSON.parse(r.choices[0].message.content!) as { idioma_original: string; traducao: string };
}

export async function transcrever(audio: Blob, nome = "audio.ogg") {
  const file = new File([audio], nome);
  const r = await ai.audio.transcriptions.create({ model: "whisper-1", file });
  return r.text;
}
```

`app/api/cadastro/route.ts`:

```ts
import { sugerirExperiencias } from "@/lib/ia";
export async function POST(req: Request) {
  const { respostas } = await req.json(); // string com as 5 respostas (já transcritas)
  return Response.json(await sugerirExperiencias(respostas)); // resumo, história, experiência
}
```

`app/api/transcrever/route.ts` (áudio gravado no navegador pela Monique, enviado como FormData):

```ts
import { transcrever } from "@/lib/ia";
export async function POST(req: Request) {
  const form = await req.formData();
  const audio = form.get("audio") as Blob;
  return Response.json({ texto: await transcrever(audio, "audio.webm") });
}
```

`app/api/publicar/route.ts`: recebe o JSON confirmado pela mulher + o áudio da pergunta 3 (FormData).
1. Sobe o áudio no bucket `historias` do Storage e guarda a URL pública em `historia_audio_url`.
2. Traduz `resumo`, `historia`, `titulo` e `descricao` para EN e ES com `traduzir()`.
3. Faz `insert` em `anfitrias` (com `autorizou_publicacao = true`) e em `experiencias`.

✅ **Teste:** `curl -X POST localhost:3000/api/cadastro -H "Content-Type: application/json" -d '{"respostas":"Sou a Cida, do Curuzu. Sei cozinhar moqueca e vatapá. Aprendi com minha avó, que vendia quitute para criar os filhos. Posso ir na casa das pessoas. Umas 3 horas, até 10 pessoas."}'`
→ volta JSON com resumo, história e experiência.

---

## Passo 3 · WhatsApp na Meta (18h–18h40)

1. developers.facebook.com → **Criar app** → tipo **Empresa (Business)**.
2. Adicionar o produto **WhatsApp** → **Configuração da API**.
3. Anote o **Phone number ID** do número de teste e gere o **token**.
   ⚠️ O token temporário expira em **24h**: na segunda de manhã, gere outro (ou crie um token de usuário do sistema).
4. Em **Para**, cadastre até 5 números que vão receber mensagens: o celular da "turista" e o da "anfitriã" da demo.
5. Faça o deploy na Vercel com as variáveis de ambiente (o webhook precisa de URL pública com https).
6. WhatsApp → **Configuração** → Webhook:
   - URL de callback: `https://SEU-APP.vercel.app/api/whatsapp`
   - Token de verificação: `pinkcode-btx26`
   - Assine o campo **messages**.

`lib/whatsapp.ts`:

```ts
const GRAPH = `https://graph.facebook.com/${process.env.GRAPH_VERSION}`;
const auth = { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}` };

export async function enviarTexto(para: string, texto: string): Promise<string> {
  const r = await fetch(`${GRAPH}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
    method: "POST",
    headers: { ...auth, "Content-Type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", to: para, type: "text", text: { body: texto } }),
  });
  const j = await r.json();
  return j.messages?.[0]?.id; // wa_message_id, guardar para mapear a resposta
}

export async function baixarMidia(mediaId: string): Promise<Blob> {
  const meta = await (await fetch(`${GRAPH}/${mediaId}`, { headers: auth })).json();
  return await (await fetch(meta.url, { headers: auth })).blob();
}
```

`app/api/whatsapp/route.ts` (primeiro só o eco):

```ts
import { enviarTexto } from "@/lib/whatsapp";

export async function GET(req: Request) {
  const p = new URL(req.url).searchParams;
  if (p.get("hub.mode") === "subscribe" && p.get("hub.verify_token") === process.env.WHATSAPP_VERIFY_TOKEN)
    return new Response(p.get("hub.challenge"));
  return new Response("forbidden", { status: 403 });
}

export async function POST(req: Request) {
  const body = await req.json();
  const msg = body.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
  if (msg?.type === "text") await enviarTexto(msg.from, `Eco: ${msg.text.body}`);
  return new Response("ok"); // responder 200 rápido, senão a Meta reenvia
}
```

✅ **Teste:** mande "oi" do celular cadastrado para o número de teste → recebe "Eco: oi".

---

## Passo 4 · Conversa traduzida (noite de domingo)

Troque o eco pela lógica em `lib/conversa.ts`, usada pelo webhook **e** pelo chat simulado:

```ts
// origem: telefone de quem mandou · conteudo: { texto?, audioId?, contextId? }
export async function processarMensagem(origem, conteudo, enviar = enviarTexto) {
  // 1. Se for áudio: baixarMidia(audioId) → transcrever() → texto (guardar como transcricao)
  // 2. É uma anfitriã? (telefone está em anfitrias)
  //    SIM → achar o pedido:
  //          a) contextId (ela marcou a mensagem) → mensagens.wa_message_id → pedido
  //          b) senão, o pedido mais recente dela com status novo/aceito
  //        traduzir(texto, pedido.idioma_turista) → enviar(pedido.turista_tel, traducao)
  //    NÃO → é turista:
  //          a) texto tem "#codigo"? → achar a experiência/anfitriã → criar pedido
  //             (idioma_turista = idioma detectado)
  //          b) senão, usar o pedido aberto mais recente dessa turista
  //        traduzir(texto, "pt") → enviar(anfitria.telefone,
  //          `Pedido de ${nome} para "${titulo}":\n${traducao}\n\n(Responda marcando esta mensagem)`)
  //        guardar o id retornado em mensagens.wa_message_id
  // 3. Salvar tudo em mensagens (original, traduzido, transcricao, direcao)
}
```

No webhook: `contextId = msg.context?.id`, `audioId = msg.audio?.id`.

⚠️ **Janela de 24h:** a Meta só deixa a plataforma mandar texto livre para quem falou com ela nas últimas 24h.
Antes da demo, os dois celulares (turista e anfitriã) mandam "oi" para o número.

✅ **Teste:** turista manda "Hola! Quiero la clase #012 para 6 personas" → a anfitriã recebe em português →
ela responde por áudio marcando a mensagem → a turista recebe o texto em espanhol.

---

## Passo 5 · Plano B: chat simulado (noite de domingo)

`app/api/chat/route.ts` chama `processarMensagem` com uma função `enviar` que **só grava no banco**
(em vez de mandar pelo WhatsApp). A tela T5 da Monique lê a tabela `mensagens` daquele pedido.
Mesma lógica, sem depender da Meta.

---

## Checkpoints

| Hora | Pronto |
| --- | --- |
| 16h30 | Supabase com dados + bucket `historias` + chaves com a Monique |
| 17h30 | `/api/transcrever` e `/api/cadastro` respondendo |
| 18h | `/api/publicar` salvando história e experiência traduzidas |
| 18h40 | Eco no WhatsApp funcionando |
| Noite | Conversa traduzida com áudio + plano B (chat simulado) |
| Seg, 9h | Gerar token novo da Meta + mandar "oi" dos dois celulares |
