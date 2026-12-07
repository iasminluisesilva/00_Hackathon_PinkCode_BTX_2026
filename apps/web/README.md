# apps/web · Site e API do Conectaê

Next.js 16 (App Router) + Tailwind 4 + Supabase, mobile-first. As rotas de API (`app/api`) também moram aqui:
não existe um servidor separado.

No ar: https://pinkcode-btx26.vercel.app (Vercel, pasta raiz `apps/web`).

## Rodar no seu computador

```bash
cd apps/web
npm install
cp .env.example .env.local
npm run dev
```

Abre em http://localhost:3000. Com o `.env.local` vazio o site já funciona com as 3 mulheres de exemplo
(`lib/demo.ts`). As chaves de verdade ficam com a Victoria Caroline: nunca mande chave no grupo nem suba no GitHub.

## Páginas

| Endereço | Tela (`TELAS.md`) | Quem usa |
| --- | --- | --- |
| `/` | T1 Contratar: topo que diz o que se vende, lista, T2 filtros, T3 mapa | turista |
| `/ela/012` | T4 página da experiência + T5 pedido rápido | turista |
| `/conversa` e `/conversas` | T6 conversa traduzida, no app | turista |
| `/salvas` | T7 experiências salvas no aparelho | turista |
| `/conte` | E1 a E4: conte sua história → sua experiência → publicada | guardiã |
| `/guardia` | E0 entrar (na demo: escolher o perfil) | guardiã |
| `/guardia/painel` | E5 meu painel | guardiã |
| `/guardia/pedidos` | E6 pedidos e conversa | guardiã |
| `/guardia/experiencias` | E7 minhas experiências | guardiã |
| `/guardia/perfil` | E8 perfil | guardiã |
| `/impacto` | Números de impacto (para a banca) | todos |
| `/parceiros` | Para hotel, hostel e Airbnb: QR grátis com 5%, eventos, quem recebe o quê (`HOTEIS_B2B.md`) | parceiros |
| `/?p=hostel-ladeira` | A vitrine aberta pelo QR de um parceiro de exemplo: faixa no topo e a parte dele na reserva | turista |
| `/pitch` | A mesma conversa em dois celulares lado a lado, para apresentar | pitch |

## Onde fica o quê

```
app/             páginas (uma pasta por endereço) e app/api (rotas do back)
components/      peças de cada tela: explorar/, cadastro/, conversa/, guardia/, experiencia/, salvas/
lib/             lógica: supabase, vitrine, ia (OpenAI), traducao (DeepL), whatsapp (desligado), textos e i18n (PT/EN/ES)
TELAS.md         todas as telas e o fluxo de navegação
API.md           as rotas de API, com exemplos
```

## Chaves (`.env.local` e Vercel)

| Variável | Sem ela |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | O site mostra só as 3 mulheres de exemplo e nada é salvo |
| `DEEPL_API_KEY` | Tradução pela OpenAI; sem nenhuma das duas, o texto fica em português |
| `OPENAI_API_KEY` | O cadastro devolve sempre a Dona Cida de exemplo e o áudio não vira texto |
| `WHATSAPP_*` | Nada muda: desde 07/12 a conversa é só no app e o webhook `/api/whatsapp` fica desligado |

Chave nova na Vercel só vale depois de um **Redeploy**. Passo a passo completo: `apps/bot/PASSO_A_PASSO.md`.

## Visual

Títulos em Permanent Marker, texto em Bricolage Grotesque, texturas em SVG (`components/Padroes.tsx`) e blocos
de cor sólida (urucum, mata, âmbar) sobre fundo areia. Texto nunca abaixo de 16 px. Reaproveite `.cartao`,
`.botao-*` e os padrões antes de criar estilo novo.
