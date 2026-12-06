# PinkCode · Hackathon BTX26: Elas em Campo

Experiências culturais com mulheres baianas: o saber delas vira renda.

**Desafio 4:** Economia Criativa, Turismo Comunitário, Afroturismo, Qualificação e Empreendedorismo Feminino.

## O produto

Uma plataforma para viver Salvador pelas mãos das mulheres que guardam a cultura afro-baiana. Duas portas:

| Porta | Para quem | O que encontra |
| --- | --- | --- |
| **Elas vêm até você** | Hóspedes de hotel, hostel e Airbnb, grupos de torcedoras | Aula de comida baiana, roda de samba, oficina de trança, capoeira, história afro-baiana |
| **Vá até elas** | Quem quer sair e conhecer a cidade | Mapa com baianas de acarajé, vendedoras, ateliês, rodas e oficinas em local fixo |

- **Anfitriã:** responde a um questionário (por áudio ou texto), recebe sugestões do que pode oferecer, publica a experiência, recebe pedidos já traduzidos e um checklist de documentos com apoio de voluntárias pro bono. Tem o próprio app e também pode usar só o WhatsApp.
- **Turista:** encontra a experiência no idioma dela (PT, EN, ES) e conversa pelo WhatsApp com tradução e transcrição de áudio. Pode pedir uma intérprete.
- **Copa 2027:** público, data e tema. A categoria **Futebol** reúne experiências com mulheres do futebol baiano.
- **Acessível desde a base:** leitor de tela, lista alternativa ao mapa, botão Ouvir, legendas e Libras (VLibras).

## Estrutura

```
apps/web               Front (Next.js, mobile-first): app da turista e app da anfitriã
apps/bot               Bot do WhatsApp (Meta Cloud API): questionário, tradução, transcrição
apps/bot/prompts       Prompt do questionário com IA
database               schema.sql e seed.sql para o Supabase (Postgres)
data/categorias.json   Temas e categorias de experiência
data/regras.json       Documentos por categoria e mensagens do checklist
```

## Equipe

| Integrante | Frente |
| --- | --- |
| Victoria Caroline | Back e bot (`apps/bot`, `database`) |
| Monique Amorin | Front (`apps/web`) |
| Giovana Gusmão | Validação, regras de documentos (`data/regras.json`) e pitch |
| Vitoria Mascarenhas | A definir |
| Iasmin Silva | A definir |

## Como começar

1. Crie um projeto no [Supabase](https://supabase.com) e rode `database/schema.sql` e depois `database/seed.sql` no SQL Editor.
2. Copie `.env.example` para `.env` e preencha as chaves.
3. Front: `apps/web/README.md`. Bot: `apps/bot/README.md`.

## Prioridades

- **P0 (domingo, 19h):** questionário + sugestões, lista e mapa com as duas portas, ficha da experiência trilíngue, app da anfitriã (experiências e pedidos), WhatsApp traduzido, plano B (chat simulado).
- **P1:** checklist de documentos + pro bono, intérprete, catálogo para hotéis, ganhos e avaliações.
- **P2:** compartilhar localização, Ligue 180 e Sala Lilás, alertas de edital.
- **Congelamento:** segunda, 10h.

## Regras do time

- Nada de logo, mascote ou nome FIFA no produto (Lei 15.421/2026).
- Dados de anfitriãs são fictícios (`exemplo = true`). Fotos: ilustrações ou banco de imagens com licença, nunca pessoas reais sem autorização.
- O botão do WhatsApp abre sempre o número da plataforma, nunca o da anfitriã.
- Mensagens de documentos terminam com "Confira sempre a fonte oficial." + link.
- Passeio guiado é profissão regulamentada (Cadastur): o app oferece experiências e oficinas.
