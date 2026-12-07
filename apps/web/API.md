# API do back · PinkCode

Rotas em `app/api`, lógica em `lib/`. Todas respondem JSON. Em caso de erro: `{ "erro": "mensagem" }`.

O que a turista só **lê** (vitrine, página dela, impacto) o front busca direto no Supabase com a chave
pública (`lib/supabase-publico.ts`). Tudo que **grava** ou é privado (telefones, pedidos, mensagens)
passa por estas rotas.

| Tela | Rota | Para quê |
| --- | --- | --- |
| A1 | `POST /api/transcrever` | Áudio gravado no navegador → texto |
| A1 → A2 | `POST /api/cadastro` | 5 respostas → nome, bairro, saber, resumo, história e experiência sugerida |
| A2 | `POST /api/traduzir` | Prévia em EN e ES do resumo, história, título e descrição, antes de publicar |
| A2 | `POST /api/publicar` | Salva tudo traduzido (EN, ES) + o áudio da história |
| T3 | `POST /api/chat` | Chat simulado: mandar mensagem (texto ou áudio) |
| T3 | `GET /api/chat?pedido_id=...` ou `?turista=demo-sofia` | Conversa do chat simulado |
| — | `GET/POST /api/whatsapp` | Webhook da Meta (não é chamada pelo front) |

Tradução: DeepL (`DEEPL_API_KEY`); sem ele, a OpenAI. Cadastro e transcrição: OpenAI (`OPENAI_API_KEY`).
Sem chave da OpenAI, `/api/cadastro` devolve a Dona Cida de exemplo (`exemplo: true`); sem nenhuma chave de
tradução, as traduções repetem o português. Dá para montar as telas antes de ter as chaves.

## A1 · Perguntas e áudio

As 5 perguntas estão em `lib/cadastro.ts` (`PERGUNTAS`), que pode ser importado no front.
A pergunta 3 (`PERGUNTA_HISTORIA`) é a história: guarde o `Blob` dela, ele vai na publicação.

```ts
import { PERGUNTAS, PERGUNTA_HISTORIA } from "@/lib/cadastro";

const form = new FormData();
form.append("audio", blob, "resposta.webm"); // blob do MediaRecorder
const { texto } = await fetch("/api/transcrever", { method: "POST", body: form }).then((r) => r.json());
```

## A1 → A2 · Sugestão

```ts
const sugestao = await fetch("/api/cadastro", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    respostas: [
      { pergunta: 1, texto: "Sou a Cida, do Curuzu" },
      { pergunta: 2, texto: "Cozinho moqueca e vatapá" },
      { pergunta: 3, texto: "Aprendi com minha avó, que vendia quitute..." },
      { pergunta: 4, texto: "Posso ir na casa das pessoas" },
      { pergunta: 5, texto: "Umas 3 horas, até 10 pessoas" },
    ],
  }),
}).then((r) => r.json());
// → { nome, bairro, saber, resumo, historia,
//     experiencia: { titulo, descricao, onde, duracao_min, max_pessoas, preco_sugerido_pessoa },
//     exemplo? }
```

`respostas` também pode ser um texto só. Esta rota **não grava nada**: na A2 ela confere e ajusta.
Valores possíveis: `saber` em `SABERES` e `onde` em `ONDE` (`lib/tipos.ts`):
`vai_ate_voce` (ela vai até a turista) ou `no_espaco_dela`.

## A2 · Prévia em EN e ES

```ts
const previa = await fetch("/api/traduzir", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ resumo, historia, titulo, descricao }), // em português
}).then((r) => r.json());
// → { en: { resumo, historia, titulo, descricao }, es: { ... }, exemplo: boolean }
```

- Sem `DEEPL_API_KEY` nem `OPENAI_API_KEY` (`exemplo: true`), só os textos de exemplo (Dona Cida) vêm traduzidos;
  o resto repete o português.
- `502` se o tradutor falhar (ex.: cota do mês acabou): melhor avisar do que publicar português no lugar do inglês.
- Mande o resultado no Publicar como `traducoes: { fonte, en, es }` (`fonte` = os textos em PT que foram traduzidos).
  Se `fonte` for igual ao que está sendo publicado, a rota usa essa tradução (é a que ela viu); se ela mudou algo
  depois, traduz de novo.

## A2 · Publicar

```ts
const form = new FormData();
form.append("dados", JSON.stringify({
  ...sugestao,                 // o que veio de /api/cadastro, com os ajustes dela
  autorizou: true,             // checkbox de autorização (obrigatório)
  telefone: "71999990000",     // opcional: identifica ela no WhatsApp (fica em tabela privada)
  respostas,                   // opcional: as 5 respostas brutas
  traducoes,                   // opcional: { fonte, en, es } da prévia (/api/traduzir)
}));
form.append("audio", blobDaPergunta3, "historia.webm"); // opcional, mas é o coração da página

const r = await fetch("/api/publicar", { method: "POST", body: form }).then((r) => r.json());
// → 201 { anfitria: { id, codigo, nome }, experiencia: {...}, historia_audio_url,
//         mensagem: "Sua história e sua experiência estão no ar em português, inglês e espanhol!",
//         aviso? }   // aviso: o áudio não subiu e a história foi publicada só em texto
```

- Também aceita JSON puro (sem áudio) com os mesmos campos de `dados`.
- Mesmo telefone publicado de novo **atualiza** a mulher (bom para ensaiar a demo) e troca a experiência.
- `anfitria.codigo` (ex.: `"347"`) é o que vai no link do WhatsApp.

## T1 e T2 · Vitrine e página dela (direto no Supabase)

```ts
import { supabasePublico } from "@/lib/supabase-publico";
import type { ItemVitrine } from "@/lib/tipos";

// T1: cards (filtro por saber opcional)
const { data } = await supabasePublico().from("vitrine").select("*").eq("saber", "culinaria");

// T2: página dela
const { data: ela } = await supabasePublico().from("vitrine").select("*").eq("codigo", "012").single();
// ela.historia_audio_url → <audio>, ela.historia_pt/en/es → legenda

// Impacto (P1)
const { data: impacto } = await supabasePublico().from("impacto").select("*").single();
// → { historias_registradas, mulheres_ativas, renda_gerada }
```

Texto no idioma escolhido: `item[\`titulo_${lang}\`] ?? item.titulo_pt` (vale para `resumo`, `historia`,
`descricao`, `foto_desc`).

## T2 · Botão "Quero viver essa experiência"

```ts
const texto = `Hi! I want: ${item[`titulo_${lang}`] ?? item.titulo_pt} (#${item.codigo})`;
const href = `https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}?text=${encodeURIComponent(texto)}`;
```

O `#codigo` é o **da mulher** (`#012`). O bot abre o pedido para a experiência publicada dela.
O número dela nunca aparece: o botão abre sempre o número da plataforma.

## T3 · Chat simulado (plano B)

```ts
// turista começa a conversa
const r = await fetch("/api/chat", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ papel: "turista", codigo: "012", nome: "Sofía", texto: "¡Hola! ¿Podés el sábado? Somos 6" }),
}).then((r) => r.json());
// → { status: "ok", pedido, mensagem, novoPedido: true }
//   pedido: { id, turista_nome, idioma_turista, pessoas, status, canal: "simulado",
//             experiencia: { titulo_pt, ... }, anfitria: { codigo, nome } }   (sem telefone)

// continuar (turista ou anfitriã)
await post("/api/chat", { papel: "anfitria", pedido_id: r.pedido.id, texto: "Posso sim! Sábado às 10h" });

// áudio: FormData com "audio" (Blob) + os mesmos campos (papel, pedido_id, ...)

// carregar a conversa
const { pedido, mensagens } = await fetch(`/api/chat?pedido_id=${id}`).then((r) => r.json());
// mensagem: { direcao, tipo: "texto"|"audio", idioma_original, texto_original, texto_traduzido, transcricao, criado_em }
```

- Nada do chat simulado sai para o WhatsApp.
- Status `422` com `{ status: "sem_pedido" | "sem_conteudo", motivo }` quando não deu para entregar
  (ex.: código que não existe).
- **Tempo real:** `pedidos` e `mensagens` não são públicos, então não dá para assinar pelo Supabase.
  Chame `GET /api/chat?pedido_id=...` a cada 2 s enquanto a tela estiver aberta.
- Bolhas: quem escreveu vê `texto_original`; quem recebe vê `texto_traduzido`, com "ver original".
  Áudio: `transcricao` como legenda.
- Tela pronta em `/conversa` (`app/conversa/page.tsx`): sem parâmetro abre a conversa da Sofía; `?codigo=012`
  começa uma conversa nova (é para onde o botão da T2 leva quando `NEXT_PUBLIC_WHATSAPP_NUMBER` está vazio);
  `?pedido=<id>` abre uma conversa já aberta.
- Demo pronta: o seed tem a conversa da Sofía com a Dona Cida. Para abrir a T3 com ela:
  `GET /api/chat?turista=demo-sofia` (só funciona com ids `demo-...`).
