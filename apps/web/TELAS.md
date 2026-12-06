# Telas do app · Monique Amorin

PinkCode · Hackathon BTX26: Elas em Campo · versão de 06/12, 14h

O app tem dois lados: **turista** e **anfitriã**. A ordem abaixo segue a demo do pitch:
a Dona Cida responde ao questionário → recebe sugestões → a turista acha a experiência → as duas conversam.

## Prazos

| Horário | Entrega |
| --- | --- |
| Dom, 14h20 | Rascunho no Figma de T1, T2, T4, A2, A3 e A5 + componentes |
| Dom, 14h30 | Projeto Next.js publicado na Vercel (link no grupo) |
| Dom, 17h | T1 a T4 e A1 a A3 funcionando com dados falsos |
| Dom, 19h | A4, A5 e T5 + dados do Supabase + botão do WhatsApp |
| Seg, 10h | Telas P1, polimento e teste de acessibilidade. Depois disso, nada novo |

**Se apertar, cortar nesta ordem:** T6 → A7 → A6 → A4. **A2, A3, T4 e T5 não saem.**

---

## Lado da turista

### T1 · Início (P0)

- Topo: logo PinkCode, seletor **PT / EN / ES**, botão de acessibilidade (tamanho de fonte, alto contraste, VLibras).
- Frase de abertura, por exemplo: "Viva Salvador pelas mãos das mulheres que guardam a cultura afro-baiana".
- **Dois botões grandes:** "Elas vêm até você" (→ T2) e "Vá até elas" (→ T3).
- Chips de tema: Culinária, Samba e dança, Capoeira, Tranças e beleza, Artesanato, História afro, **Futebol**.
- Faixa com 3 experiências em destaque.
- Rodapé: link "Sou anfitriã" (→ A1).

### T2 · Elas vêm até você: lista (P0)

- Título + filtros por tema (chips) e por idioma.
- **Card de experiência:** foto (com texto alternativo), título, nome da anfitriã, duração, preço por pessoa, idiomas, selos (Verificada, Mulheres Seguras, Acessível).
- Tocar no card → T4.
- Estado vazio: "Nenhuma experiência com esse filtro. Tente outro tema."

### T3 · Vá até elas: mapa (P0)

- Mapa (Leaflet + OpenStreetMap) com pins por tema.
- Botão **Mapa / Lista** no topo. A lista é obrigatória para quem usa leitor de tela.
- Ao tocar num pin: cartão de resumo (foto, título, anfitriã, horário, preço) com os botões "Ver experiência" (→ T4) e **"Como chegar"** (abre o Google Maps).
- Nenhum pin colado na Arena Fonte Nova.

### T4 · Ficha da experiência (P0)

- Foto grande + título.
- **Anfitriã:** foto pequena, nome, bairro e história curta (2 ou 3 linhas).
- O que acontece na experiência (descrição).
- Informações: duração, preço por pessoa, mínimo e máximo de pessoas, idiomas, dias e horários.
- Onde acontece: "Ela vai até você" ou "No local dela" (com mini mapa).
- Selos e ícones de acessibilidade (verificado / a confirmar).
- Botão **🔊 Ouvir**, que lê a ficha no idioma escolhido.
- *(P1)* Opção **"Com intérprete"**.
- **Botão fixo embaixo: "Quero essa experiência"** → abre o WhatsApp da plataforma (nunca o número da anfitriã):
  `https://wa.me/<NUMERO_PLATAFORMA>?text=Hi! I want: <titulo> (#<codigo>)`

### T5 · Chat simulado: plano B (P0)

- Parecido com o WhatsApp: bolhas da turista e da anfitriã.
- Cada mensagem mostra a **tradução**, com o link "ver original".
- Mensagem de áudio: ícone de play + **transcrição embaixo** (legenda).
- Usado na demo se o WhatsApp real falhar.

### T6 · Catálogo do hotel (P1)

- Página com as experiências "Elas vêm até você", com o nome do hotel no topo.
- **QR code** grande para imprimir e deixar na recepção.

### Extras (P2)

- No pedido confirmado: botões **"Compartilhar minha localização"** e **"Ligue 180"** + informação da Sala Lilás.

---

## Lado da anfitriã

### A1 · Entrar (P0)

- "Sou anfitriã" + campo de celular.
- **Na demo:** escolher o perfil numa lista (sem código por SMS).
- Link "Quero me cadastrar" → A2.

### A2 · Questionário (P0)

- **Uma pergunta por tela**, com barra de progresso (1 de 7).
- Botão grande **🎙 Gravar áudio** + opção "Prefiro escrever".
- Perguntas:
  1. O que você sabe fazer bem? Pode falar à vontade.
  2. Onde você aprendeu isso?
  3. Você já vende ou faz isso para outras pessoas? Tem um ponto fixo?
  4. Você pode receber gente no seu espaço, prefere ir até o cliente ou as duas coisas?
  5. Quantas pessoas você consegue atender de uma vez?
  6. Fala alguma outra língua, mesmo que pouco?
  7. Em quais dias e horários você pode?
- Tela final: "Estamos pensando nas suas experiências..." (carregando).

### A3 · Sugestões (P0) · momento uau da demo

- Frase de resumo: "Você cozinha comida baiana desde menina e pode ir até o cliente."
- **2 ou 3 cards de sugestão:** tema, título, porta (vai até o cliente / no seu local), duração, nº de pessoas, preço sugerido.
- Ao escolher: ajustar preço, duração e dias → botão **Publicar**.
- Confirmação: "Sua experiência está no ar em português, inglês e espanhol!"

### A4 · Minhas experiências (P0)

- Lista das experiências dela, com status (publicada / pausada) e o botão **Editar**.
- Botão "Nova experiência" → A2 ou formulário simples.

### A5 · Pedidos (P0)

- Lista de pedidos: nome da turista, experiência, data, nº de pessoas, idioma, status (novo / aceito / recusado).
- Ao abrir: dados do pedido + **conversa já traduzida para o português**, com áudios transcritos.
- Botões **Aceitar** / **Recusar** e campo para responder (texto ou 🎙 áudio).

### A6 · Documentos (P1)

- Checklist da categoria dela com ✔ / ✘ em cada item e link oficial.
- Em cada item pendente, botão **"Preciso de ajuda"** → lista de voluntárias pro bono (contadora ou advogada).
- Rodapé fixo: "Confira sempre a fonte oficial."

### A7 · Ganhos e avaliações (P1)

- Total recebido no mês e número de experiências feitas.
- Comentários e notas das turistas.

### Navegação da anfitriã

Barra inferior com 4 abas: **Experiências (A4) · Pedidos (A5) · Documentos (A6) · Ganhos (A7)**.

---

## Componentes (fazer uma vez e reutilizar)

- Botão principal, botão secundário e botão fixo inferior
- Chip de tema (selecionado / não selecionado)
- Card de experiência
- Selo (Verificada, Mulheres Seguras, Acessível, Futebol)
- Painel que sobe de baixo (resumo do pin)
- Bolha de chat (texto, tradução, áudio com transcrição)
- Barra de progresso do questionário
- Barra de abas inferior

## Regras para todas as telas

- **Mobile primeiro**, 390 px de largura. A jurada vai abrir no celular.
- Rosa da PinkCode com **contraste mínimo de 4,5:1** contra o fundo. Texto com no mínimo 16 px. Botões com no mínimo 44 × 44 px.
- Todo ícone com rótulo (`aria-label`), foco visível, navegação por teclado.
- Toda foto com texto alternativo (campo `foto_desc_pt/en/es`).
- Atributo `lang` atualizado ao trocar o idioma.
- Fotos: ilustrações ou banco de imagens com licença, nunca pessoas reais sem autorização.
- **Nada de logo, mascote ou nome da FIFA.**
