# apps/bot · Bot do WhatsApp e API (Victoria Caroline)

WhatsApp Cloud API (Meta) + DeepL para a tradução + IA (OpenAI) para o cadastro e a transcrição.
O código mora em `apps/web` (rotas `app/api`, lógica `lib/`); aqui ficam o guia e o prompt.

- `PASSO_A_PASSO.md`: o que configurar (Supabase, OpenAI, Meta, Vercel) e como testar cada etapa.
- `prompts/questionario.md`: prompt do cadastro (copiado em `apps/web/lib/ia.ts`; mudou um, mude o outro).

## O que o back faz

1. Cadastro: 5 respostas (texto ou áudio transcrito) → resumo, história e experiência sugerida.
2. Publicar: salva a mulher e a experiência traduzidas (EN, ES) e o áudio da história (bucket `historias`).
3. Pedido: a primeira mensagem da turista traz `#codigo` **da mulher** (ex.: `#012`) → abre o pedido com a
   experiência publicada dela. Ao encaminhar, guarda `mensagens.wa_message_id`.
4. Resposta da anfitriã: a mensagem marcada (`context.id`) indica o pedido; sem marcação, o pedido aberto
   mais recente dela.
5. Tradução nos dois sentidos, salvando original e traduzido. Áudio: baixa da Meta → transcreve → traduz →
   envia texto (a transcrição vira legenda).
6. Plano B: `/api/chat`, mesma lógica, sem WhatsApp.

## Atenção

- Mensagem iniciada pela empresa fora da janela de 24h exige template aprovado.
  Na demo, os dois celulares precisam ter mandado mensagem no mesmo dia.
- O botão do site abre sempre o número da plataforma. O telefone dela fica em `anfitrias_privado`,
  que o front não lê.
