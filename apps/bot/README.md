# apps/bot · Bot do WhatsApp e API (Victoria Caroline)

WhatsApp Cloud API (Meta) + IA para questionário, tradução e transcrição.

## Tarefas, nesta ordem

1. Banco: rodar `database/schema.sql` + `seed.sql` no Supabase e passar URL e chave pública para o front
2. Meta: app Business + WhatsApp + número de teste + até 5 destinatários. Token permanente (o temporário expira em 24h)
3. Webhook com eco (verificação `hub.verify_token` + receber + responder)
4. Questionário: rota que recebe as respostas (texto ou áudio transcrito) e devolve o JSON de `prompts/questionario.md`
5. Função central `processMessage(origem, conteudo)`, usada pelo webhook e pelo chat simulado (plano B)
6. Pedido: a primeira mensagem da turista traz `#codigo` da experiência (ex.: `#101`) → cria o pedido. Ao encaminhar, salvar `mensagens.wa_id_enviada`.
   A resposta marcada da anfitriã (`context.id`) indica o pedido. Sem marcação, usar o pedido mais recente
7. Tradução nos dois sentidos, salvando original e traduzido
8. Áudio: id da mídia → URL → download com o token → transcrição → tradução → enviar texto (legenda)
9. Checklist de documentos (`data/regras.json`) e "Preciso de ajuda" → `pedidos_ajuda`

## Atalho da demo

Login da anfitriã: escolher o perfil pelo telefone, sem código por SMS (roadmap).

## Atenção

- Mensagem iniciada pela empresa fora da janela de 24h exige template aprovado.
  Na demo, o celular da anfitriã precisa ter mandado mensagem no mesmo dia.
- O botão do site abre sempre o número da plataforma.
