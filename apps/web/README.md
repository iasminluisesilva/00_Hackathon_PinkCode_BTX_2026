# apps/web · Front (Núcleo Monique)

Next.js mobile-first (390 px), Leaflet + OpenStreetMap, Supabase pela chave pública.

```bash
cd apps/web
npx create-next-app@latest . --ts --tailwind --app --eslint
npm install @supabase/supabase-js leaflet react-leaflet
```

## Telas

### Turista

| # | Tela | Prioridade |
| --- | --- | --- |
| T1 | Início: seletor PT/EN/ES, acessibilidade, botões "Elas vêm até você" e "Vá até elas", chips de tema, link "Sou anfitriã" | P0 |
| T2 | Para o seu hotel: lista de cards com filtros | P0 |
| T3 | Vá até elas: mapa + botão Mapa / Lista, resumo ao tocar no pin, "Como chegar" | P0 |
| T4 | Ficha da experiência: história, duração, preço, idiomas, local, selos, 🔊 Ouvir, botão fixo "Quero essa experiência" | P0 |
| T5 | Chat simulado (plano B): tradução + "ver original", áudio com transcrição | P0 |
| T6 | Catálogo do hotel com QR code | P1 |

### Anfitriã

| # | Tela | Prioridade |
| --- | --- | --- |
| A1 | Entrar: celular (na demo, escolher perfil) | P0 |
| A2 | Questionário: uma pergunta por tela, 🎙 gravar áudio ou digitar, barra de progresso | P0 |
| A3 | Sugestões: 2 ou 3 cards, ajustar preço e duração, Publicar | P0 |
| A4 | Minhas experiências | P0 |
| A5 | Pedidos: conversa traduzida, Aceitar / Recusar | P0 |
| A6 | Documentos: checklist ✔/✘ + "Preciso de ajuda" | P1 |
| A7 | Ganhos e avaliações | P1 |

Se apertar, cortar: T6 → A7 → A6 → A4. A2, A3, T4 e T5 não saem.

## Botão do WhatsApp

```
https://wa.me/${NEXT_PUBLIC_WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hi! I want: ${titulo} (#${codigo})`)}
```

## Acessibilidade base

- Contraste mínimo de 4,5:1, texto de 16 px, botões de 44 px
- `aria-label` em ícones, foco visível, navegação por teclado
- `lang` atualizado ao trocar o idioma; `alt` com `foto_desc_*`
- Lista alternativa ao mapa; VLibras (https://vlibras.gov.br); botão Ouvir com `speechSynthesis`
