# PinkCode · Hackathon BTX26: Elas em Campo

**Desafio 4:** Economia Criativa, Turismo Comunitário, Afroturismo, Qualificação e Empreendedorismo Feminino.

## O problema

A cultura afro-baiana é guardada e transmitida por mulheres negras que continuam invisíveis e mal remuneradas.
Quando esse saber não gera reconhecimento nem renda, ele deixa de ser passado adiante, e a história morre com elas.
A Copa do Mundo Feminina de 2027 vai trazer o mundo para Salvador: a cultura delas vira cartão-postal, mas o dinheiro e o reconhecimento não chegam até elas.

## A solução

Mulheres negras registram, **na própria voz**, a história do saber que carregam, e esse saber vira uma **experiência paga** para turistas, sem barreira de idioma.

1. **Ela conta:** cadastro por áudio com 5 perguntas. A IA transcreve, traduz e sugere a experiência. Ela publica.
2. **A turista escuta:** na página de cada mulher, a história na voz dela (com legenda e tradução), a experiência e o botão "Quero viver essa experiência".
3. **Elas conversam:** WhatsApp com tradução e transcrição de áudio.

**Como medimos:** renda gerada para as mulheres e histórias registradas.

## Estrutura

```
apps/web               Front + rotas de API (Next.js, mobile-first)
apps/web/TELAS.md      As 6 telas do MVP
apps/bot               Guia do back e do WhatsApp (PASSO_A_PASSO.md)
apps/bot/prompts       Prompt do cadastro ("Conte sua história")
database               schema.sql e seed.sql (Supabase)
data/categorias.json   Saberes em PT, EN e ES
docs                   Fundamentação e requisitos
```

## Equipe

| Integrante | Frente |
| --- | --- |
| Victoria Caroline | Back e banco de dados |
| Monique Amorin | Front |
| Giovana Gusmão | Validação com mentores e pitch |
| Vitoria Mascarenhas | A definir |
| Iasmin Silva | A definir |

## Acompanhamento até o pitch

Marque com `x` o que for concluído (`- [x]`) e faça commit. Alinhamento rápido às **19h** e **segunda às 9h**.

### Já feito
- [x] Canvas enviado no formulário oficial
- [x] Repositório criado
- [x] Validação com mentores: escopo reduzido e foco no problema
- [x] Problema definido: invisibilidade e falta de renda de mulheres negras guardiãs da cultura afro-baiana

### Banco de dados e back (Victoria Caroline)
- [ ] Criar projeto no Supabase (região São Paulo)
- [ ] Rodar `database/schema.sql` e `database/seed.sql`
- [ ] Conferir o bucket público `historias` no Storage (o `schema.sql` já cria)
- [ ] Passar URL e chave pública (anon) para o front
- [ ] Rota `/api/transcrever` (áudio do navegador → texto)
- [ ] Rota `/api/cadastro` (5 respostas → resumo, história e experiência)
- [ ] Rota `/api/publicar` (salva tudo traduzido + áudio da história)
- [ ] App na Meta + número de teste + destinatários
- [ ] Webhook na Vercel com eco
- [ ] Conversa traduzida (código cria o pedido, resposta marcada volta para a turista)
- [ ] Áudio transcrito e traduzido nos dois sentidos
- [ ] Plano B: `/api/chat`
- [ ] *(P1)* View `impacto` ligada à tela de impacto

### Front (Monique Amorin)
- [ ] Figma: T1, T2, A1, A2
- [ ] Projeto publicado na Vercel
- [ ] A1 Cadastro "Conte sua história" (gravar áudio)
- [ ] A2 Sugestão e publicação
- [ ] T1 Vitrine
- [ ] T2 Página dela (áudio da história com legenda + botão do WhatsApp)
- [ ] T3 Chat simulado (plano B)
- [ ] Ligar ao Supabase e às rotas de API
- [ ] Acessibilidade: legenda, botão Ouvir, contraste, texto alternativo
- [ ] *(P1)* Tela de impacto

### Conteúdo
- [ ] 8 a 10 mulheres fictícias com nome, bairro, saber e **história em primeira pessoa**
- [ ] Uma experiência para cada (título, descrição, duração, preço, "vai até você" ou "no espaço dela")
- [ ] Gravar a história da Dona Cida com a voz de alguém da equipe (marcada como exemplo)
- [ ] Traduções EN e ES revisadas e textos alternativos
- [ ] Ilustrações ou imagens com licença

### Pitch (Giovana Gusmão)
- [ ] Definir quem apresenta
- [ ] Roteiro de 3 minutos com a abertura "Existe uma cultura viva..."
- [ ] Dados: rendimento das mulheres negras, 79% das empreendedoras baianas são negras, Copa em Salvador
- [ ] Estrutura dos slides (no máximo 6)
- [ ] Oficina "Pitch em campo" (segunda, 10h)
- [ ] **Slides enviados até segunda, 16h**
- [ ] Ensaiar pelo menos 5 vezes com cronômetro
- [ ] Respostas para a banca divididas (técnica, negócio, impacto)

### Demo (segunda de manhã)
- [ ] Gerar token novo da Meta
- [ ] Celulares da turista e da anfitriã mandam "oi" para o número
- [ ] Rodar a demo completa 2 vezes sem erro
- [ ] Gravar vídeo da demo como plano B
- [ ] Funcionalidades congeladas às 10h
- [ ] Camisa oficial no Demoday (17h30)

### Prazos
| Quando | Marco |
| --- | --- |
| Dom, 19h | Cadastro, vitrine e página dela funcionando |
| Dom, noite | Conversa traduzida + plano B |
| Seg, 10h | Congelar funcionalidades |
| **Seg, 16h** | **Slides enviados** |
| Seg, 17h30 | Demoday |

## Fora do escopo

Pro bono, checklist de documentos, intérpretes, catálogo de hotéis, ganhos e avaliações, mapa, alertas de edital e pagamento pela plataforma.
(`data/regras.json` fica guardado para o roadmap.)

## Regras do time

- A história é dela: a IA organiza, mas não inventa nem exagera. Publicar só com autorização.
- Dados fictícios marcados com `exemplo = true`. Nunca fotos de pessoas reais sem autorização.
- O botão do WhatsApp abre sempre o número da plataforma, nunca o dela.
- Nada de logo, mascote ou nome FIFA no produto (Lei 15.421/2026).
