# API do back · PinkCode

Rotas em `app/api`, lógica em `lib/`. Todas respondem JSON. Em caso de erro: `{ "erro": "mensagem" }`.
O que a turista só **lê** (vitrine, temas, anfitriãs) o front busca direto no Supabase com a chave pública
(`lib/supabase-publico.ts`, exemplos em `database/README.md`). Tudo que **grava** ou é privado passa por aqui.

| Tela | Rota | Para quê |
| --- | --- | --- |
| A2 | `POST /api/transcrever` | Áudio gravado no navegador → texto |
| A2 → A3 | `POST /api/questionario` | Respostas → 2 ou 3 sugestões |
| A3 | `POST /api/experiencias` | Publicar a sugestão escolhida (traduz para EN e ES) |
| A4 | `GET /api/experiencias?anfitria_codigo=012` | Experiências dela, inclusive pausadas |
| A4 | `PATCH /api/experiencias/:id` | Pausar, publicar ou editar |
| A5 | `GET /api/pedidos?anfitria_codigo=012` | Lista de pedidos |
| A5 | `GET /api/pedidos/:id` | Pedido + conversa traduzida |
| A5 | `PATCH /api/pedidos/:id` | Aceitar / Recusar (a turista é avisada no idioma dela) |
| A5, T5 | `POST /api/chat` | Mandar mensagem (texto ou áudio) |
| T5 | `GET /api/chat?pedido_id=...` | Conversa do chat simulado |
| — | `GET/POST /api/whatsapp` | Webhook da Meta |

## A2 · Transcrever áudio

```ts
const form = new FormData();
form.append("audio", blob, "resposta.webm"); // blob do MediaRecorder
const { texto } = await fetch("/api/transcrever", { method: "POST", body: form }).then((r) => r.json());
```

## A2 → A3 · Questionário

```ts
const r = await fetch("/api/questionario", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    respostas: [{ pergunta: 1, texto: "Cozinho moqueca desde menina..." }, { pergunta: 4, texto: "Posso ir na casa das pessoas" }],
    nome: "Dona Cida",        // opcional (cadastro novo)
    telefone: "71999990000",  // opcional
  }),
}).then((r) => r.json());
// → { questionario_id, resumo, sugerir_interprete, sugestoes: [{ tema, categoria_doc, porta, titulo, descricao,
//      duracao_min, pessoas, min_pessoas, max_pessoas, preco_sugerido_pessoa }], exemplo? }
```

As 7 perguntas estão em `lib/questionario.ts` (`PERGUNTAS`). Sem `OPENAI_API_KEY`, volta um exemplo fixo
com `exemplo: true` (dá para montar a tela antes de ter a chave).

## A3 · Publicar

```ts
await fetch("/api/experiencias", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    questionario_id,
    anfitria_id,               // se ela já existe (login da demo)
    // ou, cadastro novo: anfitria: { nome, telefone, bairro, historia, consentimento: true },
    sugestao,                  // o card escolhido, como veio do questionário
    ajustes: { preco_pessoa: 110, duracao_min: 180, dias_horarios: "Sábados e domingos" },
  }),
}).then((r) => r.json());
// → 201 { experiencia: { codigo: "104", ... }, mensagem: "Sua experiência está no ar em português, inglês e espanhol!" }
```

"Vá até elas" precisa de `ajustes.lat` e `ajustes.lng`. Sem pin, "ambas" vira "Elas vêm até você".

## A4 · Editar

```ts
await fetch(`/api/experiencias/${id}`, { method: "PATCH", headers, body: JSON.stringify({ publicada: false }) });
await fetch(`/api/experiencias/${id}`, { method: "PATCH", headers, body: JSON.stringify({ preco_pessoa: 130, titulo_pt: "Novo título" }) });
```

## A5 · Pedidos

```ts
const { pedidos } = await fetch("/api/pedidos?anfitria_codigo=012").then((r) => r.json());
// pedido: { id, turista_nome, idioma_turista, pessoas, data_desejada, status, valor_total, criado_em,
//           experiencia: { codigo, titulo_pt, ... }, anfitria: { nome } }   (o telefone da turista não sai)

const { pedido, mensagens } = await fetch(`/api/pedidos/${id}`).then((r) => r.json());
// mensagem: { direcao, tipo: "texto"|"audio", texto_original, texto_traduzido, transcricao, audio_url, criado_em }
// Na A5 mostre texto_traduzido quando direcao = "turista_para_anfitria" (já está em português).

await fetch(`/api/pedidos/${id}`, { method: "PATCH", headers, body: JSON.stringify({ status: "aceito" }) });
```

## A5 e T5 · Mandar mensagem

```ts
// T5: turista começa a conversa (chat simulado)
const r = await post("/api/chat", { papel: "turista", codigo: "101", nome: "Sofía", texto: "¡Hola! ¿Podés el sábado?" });
// → { status: "ok", pedido, mensagem, novoPedido: true, de: "demo-1a2b3c4d" }

// continuar (turista ou anfitriã)
await post("/api/chat", { papel: "anfitria", pedido_id: r.pedido.id, texto: "Posso sim!" });

// áudio: FormData com "audio" + os mesmos campos (papel, pedido_id...)
```

- Pedido simulado não sai para o WhatsApp. Pedido real (que veio do WhatsApp) respondido pela A5 **sai**
  para o WhatsApp da turista, traduzido.
- Tempo real na T5: assine `mensagens` no Supabase (exemplo em `database/README.md`) ou chame
  `GET /api/chat?pedido_id=...` a cada 2 s.
- Na T5, a bolha da turista mostra `texto_original`; a da anfitriã mostra `texto_traduzido` com o link
  "ver original" (`texto_original`). Áudio: `audio_url` + `transcricao` como legenda.

## Botão "Quero essa experiência" (T4)

```ts
const texto = `Hi! I want: ${titulo} (#${exp.codigo})`;
const href = `https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}?text=${encodeURIComponent(texto)}`;
```

O `#codigo` é da **experiência** (`#101`), não da anfitriã.
