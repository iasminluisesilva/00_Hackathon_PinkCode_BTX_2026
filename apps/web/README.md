# apps/web · Front (Monique Amorin)

Next.js mobile-first (390 px), Supabase pela chave pública. Telas detalhadas em `TELAS.md`.

```bash
cd apps/web
npx create-next-app@latest . --ts --tailwind --app --eslint
npm install @supabase/supabase-js
```

## Telas

| # | Tela | Prioridade |
| --- | --- | --- |
| A1 | Conte sua história: 5 perguntas, uma por tela, 🎙 gravar áudio ou digitar, autorização antes da pergunta 3 | P0 |
| A2 | Sugestão e publicação: resumo, história, experiência sugerida, ajustes, prévia das traduções | P0 |
| T1 | Vitrine: seletor PT/EN/ES, cards das mulheres, filtro por saber | P0 |
| T2 | Página dela: história na voz dela com legenda, 🔊 Ouvir, experiência, botão fixo "Quero viver essa experiência" | P0 |
| T3 | Chat simulado (plano B): tradução + "ver original", áudio com transcrição | P0 |
| P1 | Impacto: renda gerada, histórias registradas, mulheres ativas | P1 |

Se apertar, cortar P1. A1, A2, T2 e T3 não saem.

## Botão do WhatsApp

```
https://wa.me/${NEXT_PUBLIC_WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hi! I want: ${titulo} (#${codigo})`)}
```

## Acessibilidade base

- Contraste mínimo de 4,5:1, texto de 16 px, botões de 44 px
- `aria-label` em ícones, foco visível, navegação por teclado
- `lang` atualizado ao trocar o idioma; `alt` com `foto_desc_*`
- Legenda da história (`historia_*`) junto do player; botão Ouvir com `speechSynthesis`; VLibras (https://vlibras.gov.br)
