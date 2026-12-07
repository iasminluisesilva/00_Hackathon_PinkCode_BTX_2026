# API do back · Conectaê

Rotas em `app/api`, lógica em `lib/`. Todas respondem JSON. Em caso de erro: `{ "erro": "mensagem" }`.

O que a turista só **lê** (vitrine, página dela, impacto) o front busca direto no Supabase com a chave
pública (`lib/supabase-publico.ts`). Tudo que **grava** ou é privado (telefones, pedidos, mensagens)
passa por estas rotas.

| Tela | Rota | Para quê |
| --- | --- | --- |
| E2 | `POST /api/transcrever` | Áudio gravado no navegador → texto |
| E2 → E3 | `POST /api/cadastro` | 5 respostas → nome, bairro, saber, resumo, história e experiência sugerida (com passos) |
| E3 | `POST /api/traduzir` | Prévia em EN e ES do resumo, história, título e descrição, antes de publicar |
| E3 → E4 | `POST /api/publicar` | Salva tudo traduzido (EN, ES) + o áudio da história + a foto |
| T5/T6 | `POST /api/chat` | Chat do app: mandar mensagem (texto ou áudio); a 1ª leva o pedido rápido |
| T6/E6 | `GET /api/chat?pedido_id=...` ou `?turista=demo-sofia` | Conversa do chat do app |
| E6 | `PATCH /api/pedidos/[id]` | Aceitar, recusar ou marcar como realizado |
| E7 | `PATCH /api/experiencias/[id]` | Pausar ou voltar a experiência ao ar |
| E8 | `PATCH /api/guardia/[codigo]` | Pergunta 6 (se vê empreendedora) ou tirar a página do ar |
| — | `GET/POST /api/whatsapp` | Webhook da Meta (desligado: desde 07/12 a conversa é só no app) |

As telas (T0–T7, E0–E8) estão descritas em `TELAS.md`. Campos novos (passos, acessibilidade, mapa, data e
necessidades do pedido, pergunta 6) precisam de `database/migracao_telas.sql` rodado no Supabase. Antes disso as
rotas continuam funcionando sem eles e devolvem um `aviso`.

Tradução: DeepL (`DEEPL_API_KEY`); sem ele, a OpenAI. Cadastro e transcrição: OpenAI (`OPENAI_API_KEY`).
Sem chave da OpenAI, `/api/cadastro` devolve a Dona Cida de exemplo (`exemplo: true`); sem nenhuma chave de
tradução, as traduções repetem o português. Dá para montar as telas antes de ter as chaves.

## E2 · Perguntas e áudio

As 5 perguntas que vão para a IA estão em `lib/cadastro.ts` (`PERGUNTAS`), que pode ser importado no front.
A pergunta 3 (`PERGUNTA_HISTORIA`) é a história: guarde o `Blob` dela, ele vai na publicação.
A 6ª (`PERGUNTA_EMPREENDEDORA`, opções em `OPCOES_EMPREENDEDORA`) não vai para a IA: só mede o impacto e vai no
Publicar como `se_ve_empreendedora`. `TOTAL_PERGUNTAS` = 6.

```ts
import { PERGUNTAS, PERGUNTA_HISTORIA } from "@/lib/cadastro";

const form = new FormData();
form.append("audio", blob, "resposta.webm"); // blob do MediaRecorder
const { texto } = await fetch("/api/transcrever", { method: "POST", body: form }).then((r) => r.json());
```

## E2 → E3 · Sugestão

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
//     experiencia: { titulo, descricao, onde, duracao_min, max_pessoas, preco_sugerido_pessoa,
//                    passos },   // passos: 3 a 4 frases de O que você vai viver
//     exemplo? }
```

`respostas` também pode ser um texto só. Esta rota **não grava nada**: na E3 ela confere e ajusta.
O preço sugerido nunca fica abaixo de R$ 25 por hora do tempo dela mais a reserva (`precoMinimo` e `sugestaoPara`
em `lib/cadastro.ts`).
Valores possíveis: `saber` em `SABERES` e `onde` em `ONDE` (`lib/tipos.ts`):
`vai_ate_voce` (ela vai até a turista) ou `no_espaco_dela`.

## E3 · Prévia em EN e ES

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

## E3 → E4 · Publicar

```ts
const form = new FormData();
form.append("dados", JSON.stringify({
  ...sugestao,                 // o que veio de /api/cadastro, com os ajustes dela
  autorizou: true,             // checkbox de autorização da E1 (obrigatório)
  telefone: "71999990000",     // opcional: contato dela com a equipe (fica em tabela privada)
  acessibilidade: ["sem_degraus", "surdos"], // opcional: checklist da E3 (ACESSIBILIDADE em lib/tipos.ts)
  local_desc: "Curuzu, perto da igreja",     // opcional, só no_espaco_dela; vazio = o bairro (vira o pin do mapa)
  se_ve_empreendedora: "sim",                // opcional: pergunta 6 ("sim" | "mais_ou_menos" | "ainda_nao")
  // experiencia.passos: ["...", ...]        // opcional: até 4 (vão só em português)
  respostas,                   // opcional: as 5 respostas brutas
  traducoes,                   // opcional: { fonte, en, es } da prévia (/api/traduzir)
}));
form.append("audio", blobDaPergunta3, "historia.webm"); // opcional, mas é o coração da página
form.append("foto", arquivo);                            // opcional: JPG, PNG ou WebP até 5 MB (sem foto: ilustração)

const r = await fetch("/api/publicar", { method: "POST", body: form }).then((r) => r.json());
// → 201 { anfitria: { id, codigo, nome }, experiencia: {...}, historia_audio_url, foto_url,
//         mensagem: "Sua história e sua experiência estão no ar em português, inglês e espanhol!",
//         aviso? }   // aviso: o áudio ou a foto não subiu, ou o banco ainda não tem as colunas novas
```

- Também aceita JSON puro (sem áudio) com os mesmos campos de `dados`.
- Mesmo telefone publicado de novo **atualiza** a mulher (bom para ensaiar a demo) e troca a experiência.
- `anfitria.codigo` (ex.: `"347"`) é o que vai na mensagem do pedido e no painel (`/guardia/painel?codigo=347`).
- Foto que não é imagem (ou SVG): `400`. Acima de 5 MB: `413`. Nada é gravado nesses casos.

## T1–T4 · Vitrine e página dela (direto no Supabase)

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
// → { historias_registradas, mulheres_ativas, renda_gerada, empreendedoras_pct }
//   empreendedoras_pct só existe depois da migração; null enquanto ninguém respondeu a pergunta 6
```

Texto no idioma escolhido: `item[\`titulo_${lang}\`] ?? item.titulo_pt` (vale para `resumo`, `historia`,
`descricao`, `foto_desc`, `passos`).

Depois da migração a vitrine também traz `lat`, `lng`, `acessibilidade` e `passos_pt/en/es`. Antes dela,
`lib/vitrine.ts` completa as 3 mulheres do seed com os dados de `lib/demo.ts`, e o mapa usa o bairro
(`coordenadas()` em `lib/lugares.ts`). O pin só aparece para quem recebe no espaço dela.

## T4 → T5 · Botão "Quero viver essa experiência"

O botão abre a folha do pedido rápido (T5: nome, data, pessoas, necessidades, intérprete) e leva para
`/conversa?codigo=...`, o chat do app. Os dados passam pelo `sessionStorage`, nunca pela URL. A mensagem
pronta leva o `#codigo` **da mulher** (`#012`):

```ts
const texto = `Hi! I want: ${item[`titulo_${lang}`] ?? item.titulo_pt} (#${item.codigo})`;
```

Desde 07/12 a conversa fica só no app: o botão não abre mais o WhatsApp.

## T6 · Chat do app

```ts
// turista começa a conversa
const r = await fetch("/api/chat", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ papel: "turista", codigo: "012", nome: "Sofía", texto: "¡Hola! ¿Podés el sábado? Somos 6" }),
}).then((r) => r.json());
// opcionais na 1ª mensagem (pedido rápido da T5): pessoas: 4, data_desejada: "2026-12-12",
// necessidades: "uso cadeira de rodas"   (data e necessidades só são salvas depois da migração)
// interprete: "en" | "es" | "libras"     (valor calculado no servidor: lib/precos.ts, migracao_interpretes.sql)
// parceiro: "hostel-ladeira"             (link ?p= do QR, lib/parceiros.ts; slug desconhecido é ignorado)
//   → grava pedidos.parceiro e pedidos.comissao_parceiro = 5% de experiência + intérprete (migracao_parceiros.sql).
//     O site manda sozinho: useConversa lê o parceiro guardado no aparelho (30 dias).
// → { status: "ok", pedido, mensagem, novoPedido: true }
//   pedido: { id, turista_nome, idioma_turista, pessoas, status, canal: "simulado" (= chat do app),
//             experiencia: { titulo_pt, ... }, anfitria: { codigo, nome } }   (sem telefone)

// continuar (turista ou anfitriã)
await post("/api/chat", { papel: "anfitria", pedido_id: r.pedido.id, texto: "Posso sim! Sábado às 10h" });

// áudio: FormData com "audio" (Blob) + os mesmos campos (papel, pedido_id, ...)

// carregar a conversa
const { pedido, mensagens } = await fetch(`/api/chat?pedido_id=${id}`).then((r) => r.json());
// mensagem: { direcao, tipo: "texto"|"audio", idioma_original, texto_original, texto_traduzido, transcricao, criado_em }
```

- Nada do chat sai para o WhatsApp. A anfitriã responde pelo painel (E6), com o mesmo `POST /api/chat`.
- Status `422` com `{ status: "sem_pedido" | "sem_conteudo", motivo }` quando não deu para entregar
  (ex.: código que não existe).
- **Tempo real:** `pedidos` e `mensagens` não são públicos, então não dá para assinar pelo Supabase.
  Chame `GET /api/chat?pedido_id=...` a cada 2 s enquanto a tela estiver aberta.
- Bolhas: quem escreveu vê `texto_original`; quem recebe vê `texto_traduzido`, com "ver original".
  Áudio: `transcricao` como legenda.
- Tela pronta em `/conversa` (`app/conversa/page.tsx`): sem parâmetro abre a conversa da Sofía; `?codigo=012`
  começa uma conversa nova (é para onde o pedido rápido da T5 leva); `?pedido=<id>` abre uma conversa já aberta.
  `/conversas` lista as conversas guardadas neste aparelho.
- Demo pronta: o seed tem a conversa da Sofía com a Dona Cida. Para abrir a T6 com ela:
  `GET /api/chat?turista=demo-sofia` (só funciona com ids `demo-...`).

## E6–E8 · Painel da guardiã

Sem login (demo): as telas `/guardia/*` recebem `?codigo=` ou leem `localStorage["guardia"]`, gravado ao publicar.
O que é privado (pedidos, mensagens) é lido no servidor (`lib/painel.ts`), sem o telefone da turista.

```ts
// E6: aceitar, recusar, marcar como realizado
await fetch(`/api/pedidos/${id}`, { method: "PATCH", headers, body: JSON.stringify({ status: "aceito" }) });
await fetch(`/api/pedidos/${id}`, { method: "PATCH", headers, body: JSON.stringify({ status: "realizado", valor_total: 360 }) });
// → { pedido: { id, status, valor_total } }

// E7: pausar ou voltar ao ar
await fetch(`/api/experiencias/${id}`, { method: "PATCH", headers, body: JSON.stringify({ publicada: false }) });
// → { experiencia: { id, publicada } }

// E8: uma mudança por vez
await fetch(`/api/guardia/${codigo}`, { method: "PATCH", headers, body: JSON.stringify({ se_ve_empreendedora: "sim" }) });
await fetch(`/api/guardia/${codigo}`, { method: "PATCH", headers, body: JSON.stringify({ autorizou_publicacao: false }) });
// → { salvo: true }  ·  { salvo: false, aviso } se o banco ainda não tem a coluna
```

- Pedidos: `novo → aceito | recusado` e `aceito → realizado`. Outros caminhos, ou o pedido mudou em outra aba: `409`.
  `valor_total` só vai com `realizado` (número ≥ 0); sem ele, vale preço × pessoas.
- `autorizou_publicacao: false` tira a página do ar sem apagar nada. Perfil de exemplo (`exemplo = true`): `403`.
- Só aceitam os campos listados; qualquer outro devolve `400`.
