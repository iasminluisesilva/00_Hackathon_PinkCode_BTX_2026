# Telas do app · Monique Amorin

PinkCode · Hackathon BTX26: Elas em Campo · versão focada de 06/12, 16h

**Problema:** a cultura afro-baiana é guardada por mulheres negras que continuam invisíveis e mal remuneradas.
Quando o saber não gera reconhecimento nem renda, ele deixa de ser transmitido.

**Solução:** elas registram, na própria voz, a história do saber que carregam, e esse saber vira uma experiência paga para turistas, sem barreira de idioma.

A demo tem 3 momentos: **ela conta** (A1, A2) → **a turista escuta** (T1, T2) → **elas conversam** (WhatsApp / T3).

## Prazos

| Horário | Entrega |
| --- | --- |
| Dom, 16h30 | Figma de T1, T2, A1 e A2 |
| Dom, 17h | Projeto publicado na Vercel |
| Dom, 19h | T1, T2, A1 e A2 funcionando com dados falsos |
| Dom, noite | Ligar ao Supabase e às rotas do back + T3 |
| Seg, 10h | P1 (impacto), polimento e teste de acessibilidade. Depois disso, nada novo |

---

## Lado da mulher

### A1 · Cadastro: "Conte sua história" (P0)

- Uma pergunta por tela, barra de progresso (1 de 5).
- Botão grande **🎙 Gravar** e a opção "Prefiro escrever".
- Perguntas:
  1. Qual é o seu nome e de onde você é?
  2. O que você sabe fazer que veio da sua família, da sua comunidade ou da sua fé?
  3. **Conte a história desse saber: com quem você aprendeu e o que ele significa para você.** (esta gravação vai para a página dela)
  4. Você prefere receber as pessoas no seu espaço ou ir até elas?
  5. Quanto tempo leva e quantas pessoas você consegue receber?
- Antes de gravar a pergunta 3: **autorização** para publicar a voz e a história.
- Tela final: "Estamos preparando a sua página..."

### A2 · Sugestão e publicação (P0) · momento uau da demo

- Frase de resumo gerada pela IA: "Você aprendeu a fazer acarajé com sua avó no Curuzu."
- **Card da experiência sugerida:** título, duração, nº de pessoas, preço sugerido, etiqueta "vai até você" ou "no espaço dela".
- Ela pode ajustar título, preço e duração.
- Prévia da história: transcrição + tradução para inglês e espanhol.
- Botão **Publicar** → "Sua história e sua experiência estão no ar em português, inglês e espanhol!"

---

## Lado da turista

### T1 · Vitrine (P0)

- Topo: logo, seletor **PT / EN / ES**, botão de acessibilidade.
- Frase de abertura: "Conheça Salvador pelas mulheres que guardam a sua cultura."
- **Card de cada mulher:** foto ou ilustração, nome, bairro, o saber (ex.: "Acarajé", "Tranças", "Samba de roda"), uma frase da história dela, preço e etiqueta "vai até você" ou "no espaço dela".
- Filtro simples por saber.
- Tocar no card → T2.

### T2 · Página dela (P0) · o coração do produto

- Foto ou ilustração grande, nome e bairro.
- **"A história dela"**: player de áudio com a **voz dela** + legenda (transcrição) no idioma escolhido.
- Botão **🔊 Ouvir** (leitura da página para quem não enxerga).
- **A experiência:** o que acontece, duração, nº de pessoas, preço, onde (etiqueta).
- **Botão fixo embaixo: "Quero viver essa experiência"** → abre o WhatsApp da plataforma:
  `https://wa.me/<NUMERO_PLATAFORMA>?text=Hi! I want: <titulo> (#<codigo>)`

### T3 · Chat simulado: plano B (P0)

- Parecido com o WhatsApp.
- Cada mensagem mostra a **tradução**, com o link "ver original".
- Áudio com a **transcrição embaixo** (legenda).

### P1 · Impacto

- Três números grandes: **renda gerada para as mulheres**, **histórias registradas**, **mulheres ativas**.
- Lista das últimas histórias publicadas.

---

## Componentes

- Botão principal e botão fixo inferior
- Card da mulher
- Player de áudio com legenda
- Etiqueta ("vai até você", "no espaço dela", saber)
- Barra de progresso do cadastro
- Bolha de chat (texto, tradução, áudio com transcrição)

## Regras para todas as telas

- **Mobile primeiro**, 390 px de largura.
- Contraste mínimo de 4,5:1, texto de 16 px, botões de 44 × 44 px.
- Todo áudio com legenda. Toda foto com texto alternativo. Todo ícone com rótulo.
- Atributo `lang` atualizado ao trocar o idioma.
- Ilustrações ou imagens com licença; nunca fotos de pessoas reais sem autorização.
- Nada de logo, mascote ou nome da FIFA.

**Se apertar:** cortar o P1 (impacto). **A1, A2, T2 e T3 não saem.**
