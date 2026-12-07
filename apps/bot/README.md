# apps/bot · Guia do back (Victoria Caroline)

DeepL para a tradução + IA (OpenAI) para o cadastro e a transcrição. **Desde 07/12 a conversa acontece só
no app**: o bot do WhatsApp ficou desligado (o código continua em `apps/web`, se um dia voltar).
O código mora em `apps/web` (rotas `app/api`, lógica `lib/`); aqui ficam o guia e o prompt.

- `PASSO_A_PASSO.md`: o que configurar (Supabase, DeepL, OpenAI, Vercel) e como testar cada etapa.
- `prompts/questionario.md`: prompt do cadastro (copiado em `apps/web/lib/ia.ts`; mudou um, mude o outro).

## O que o back faz

1. Cadastro: 5 respostas (texto ou áudio transcrito) → resumo, história e experiência sugerida.
2. Publicar: salva a mulher e a experiência traduzidas (EN, ES) e o áudio da história (bucket `historias`).
3. Pedido: a turista faz o pedido rápido e cai no chat do app (`/conversa`). A primeira mensagem
   (`POST /api/chat`) leva o código **da mulher** (ex.: `012`) e abre o pedido com a experiência publicada dela.
4. Resposta da anfitriã: pelo painel dela (`/guardia/pedidos/<id>`), no mesmo `POST /api/chat`, com o `pedido_id`.
5. Tradução nos dois sentidos, salvando original e traduzido. Áudio gravado no navegador → transcreve →
   traduz (a transcrição vira legenda).
6. Nada sai para o WhatsApp. O webhook `/api/whatsapp` só funciona com as chaves da Meta, que não usamos mais.

## Atenção

- O telefone dela fica em `anfitrias_privado`, que o front não lê. Nem o site nem o chat mostram o número dela.
- A anfitriã não recebe aviso de mensagem nova: ela vê os pedidos e as conversas quando abre o painel.
