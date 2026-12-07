# Conectaê · Hackathon BTX26: Elas em Campo

**Descubra a Bahia por quem faz a Bahia.** Produto **Conectaê**, feito pela equipe **PinkCode**.

- Site: https://pinkcode-btx26.vercel.app
- Modo pitch (a conversa traduzida em dois celulares): https://pinkcode-btx26.vercel.app/pitch
- Impacto (para a banca): https://pinkcode-btx26.vercel.app/impacto

**Desafio 4:** Economia Criativa, Turismo Comunitário, Afroturismo, Qualificação e Empreendedorismo Feminino.

## A ideia em uma frase

A mulher conta, a turista escuta, as duas conversam e o saber vira renda.

## O problema

A cultura afro-baiana é guardada e transmitida por mulheres negras que continuam invisíveis, mal remuneradas e que
muitas vezes não se reconhecem como empreendedoras. Quando esse saber não gera reconhecimento nem renda, ele deixa de
ser passado adiante. A Copa do Mundo Feminina de 2027 vai trazer o mundo para Salvador: a cultura delas vira
cartão-postal, mas o dinheiro e o reconhecimento não chegam até elas.

## Como funciona

1. **Ela conta** (`/conte`): 6 perguntas, uma por tela, por áudio ou texto. A IA organiza a história sem inventar,
   sugere a experiência com preço justo e traduz para inglês e espanhol. Ela confere, ajusta e publica.
2. **A turista descobre e escuta** (`/` e `/ela/012`): lista ou mapa, filtros por saber, preço, duração e
   acessibilidade. Na página de cada mulher, a história na voz dela, com legenda no idioma da turista.
3. **Elas conversam** (`/conversa`): o botão "Quero viver essa experiência" abre a conversa pelo número da
   plataforma, traduzida nos dois sentidos, inclusive áudio. Sem WhatsApp configurado, abre o chat simulado.
4. **Ela acompanha** (`/guardia`): painel com renda, pedidos (aceitar, recusar, marcar como realizado),
   experiências e perfil.

**Como medimos:** renda gerada para as mulheres, histórias registradas, mulheres ativas e % que passaram a se ver como
empreendedoras (pergunta 6 do cadastro).

**Modelo de negócio:** grátis para a mulher. Receita por comissão sobre a experiência realizada (proposta inicial
de 10% a 20%, ainda a definir), licença do painel de impacto para o poder público e patrocínio. No MVP o pagamento é
combinado na conversa, com Pix direto para ela. Detalhes em `docs/Modelagem_de_Negocio_PinkCode.pdf`.

## Situação em 07/12, 6h

**Pronto**
- [x] Site no ar com todas as telas da turista e da guardiã (`apps/web/TELAS.md`), impacto e modo pitch
- [x] Supabase com as 3 mulheres de exemplo (Dona Cida, Mestra Dandara, Neide), traduzidas, e a conversa da Sofía
- [x] Rotas de API: cadastro, transcrição, tradução, publicar, chat simulado, pedidos e webhook do WhatsApp
- [x] Tradução pelo DeepL funcionando
- [x] Canvas enviado no formulário oficial e modelagem de negócio escrita

**Falta para o Demoday** (em ordem)
- [x] Rodar `database/migracao_telas.sql` no Supabase: liga filtros de acessibilidade, pin no mapa, passos e a % de empreendedoras (feito 07/12, 6h50)
- [ ] Gravar o áudio da história da Dona Cida (20 a 40 s, voz de alguém da equipe, marcado como exemplo) e subir no bucket `historias`
- [x] Cadastrar mais 5 a 7 mulheres fictícias (documento "Povoamento do banco") e alguns pedidos realizados: 10 mulheres no ar, 16 pedidos simulados, Impacto com R$ 5.620 e 50% (`database/povoamento.sql`, feito 07/12). Na apresentação, dizer que os números são simulados
- [ ] Decidir sobre a chave da OpenAI: sem ela, o cadastro devolve sempre a Dona Cida de exemplo e o áudio não vira texto
- [ ] Juntar a branch `feat/animacoes-e-pitch` na `main`
- [ ] WhatsApp de verdade não está configurado: a demo usa o `/pitch` (plano B), o que já basta

**Pitch**
- [ ] Definir quem apresenta
- [ ] Roteiro de 3 minutos
- [ ] Slides (no máximo 6) enviados até **16h**
- [ ] Gravar vídeo da demo como plano B
- [ ] Ensaiar pelo menos 5 vezes com cronômetro
- [ ] Respostas para a banca divididas (técnica, negócio, impacto)

| Quando (seg, 07/12) | Marco |
| --- | --- |
| 10h | Congelar funcionalidades |
| **16h** | **Slides enviados** |
| 17h30 | Demoday (camisa oficial) |

## Decisões em aberto

Os documentos se contradizem nestes pontos. Vale a equipe bater o martelo antes do pitch:

1. **Nome:** o site e o logo dizem Conectaê; a fundamentação e os requisitos ainda dizem PinkCode. Proposta: Conectaê é o produto, PinkCode é a equipe.
2. **Comissão:** a modelagem fala em 10% a 20% e, em outro trecho, em "a definir". Escolher um número para dizer à banca.
3. **"Grátis para a mulher"** contra o "destaque patrocinado" pago por ela (modelagem, ideia futura).
4. **Hotéis:** estão fora do MVP, mas aparecem na proposta de valor da modelagem.
5. **Números:** conferir antes de pôr no slide. Ver `docs/HISTORICO.md`.

## Estrutura

```
apps/web                 Site + rotas de API (Next.js). Como rodar: apps/web/README.md
apps/web/TELAS.md        Todas as telas e o fluxo (fonte mais nova das telas)
apps/web/API.md          Rotas de API, com exemplos
apps/bot                 Guia do back e do WhatsApp (PASSO_A_PASSO.md) e o prompt do cadastro
database                 schema, seed, traduções e migração do Supabase (ordem em database/README.md)
data/categorias.json     Saberes e "onde" em PT, EN e ES
data/regras.json         Checklist de regularização: fora do escopo, guardado para o futuro
docs                     Fundamentação, requisitos, Canvas, modelagem de negócio, logo e histórico da ideia
```

## Equipe PinkCode

| Integrante | Frente |
| --- | --- |
| Victoria Caroline | Back e banco de dados |
| Monique Amorin | Front |
| Giovana Gusmão | Validação com mentores e pitch |
| Vitoria Mascarenhas | Canvas |
| Iasmin Silva | Modelagem de negócio |

## Fora do escopo

Pagamento pela plataforma, checklist de regularização e alertas de edital, rede pro bono, intérpretes, catálogo de
hotéis, rotas e mobilidade, avaliações. O que foi abandonado em cada versão da ideia está em `docs/HISTORICO.md`.

## Regras do time

- A história é dela: a IA organiza, mas não inventa nem exagera. Publicar só com autorização.
- Dados fictícios marcados com `exemplo = true`. Nunca fotos de pessoas reais sem autorização.
- O botão do WhatsApp abre sempre o número da plataforma, nunca o dela.
- Nunca sugerir passeio guiado pela cidade (profissão regulamentada, Lei 8.623/1993).
- Nada de logo, mascote ou nome FIFA no produto (Lei 15.421/2026).
- Chave secreta nunca vai para o GitHub nem para o grupo.
