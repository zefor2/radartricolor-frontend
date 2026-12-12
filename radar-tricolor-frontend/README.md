# Radar Tricolor: frontend

Nuxt 4 (Vue 3) com SSR e PWA. Visual do protótipo aprovado em 07/12/2026 (vermelho/branco/preto,
Barlow Condensed + Inter, sem escudo).

## Rodar

Pré-requisito: Node 22.12+.

```bash
npm install
npm run dev                      # http://localhost:3000, só com dados de exemplo
NUXT_PUBLIC_API_BASE=http://localhost:8080 npm run dev   # usa o api-app local onde já houver endpoint
npm test                         # Vitest (utilitários, cliente da API e o feed)
npm run typecheck
npm run build && node .output/server/index.mjs           # produção (servidor Node do Nitro)
npx pwa-assets-generator         # regenera os ícones do PWA a partir de public/favicon.svg
```

Variáveis (veja `.env.example`): `NUXT_PUBLIC_API_BASE` (URL do api-app; vazio = tudo em exemplo)
e `NUXT_PUBLIC_SITE_URL` (URL canônica, usada em SEO).

## Como está montado

| Pasta | O que tem |
|---|---|
| `app/pages` | `index` (home), `busca` (`/busca?q=`), `sobre` (pré-renderizada) |
| `app/components` | Um componente por bloco do protótipo: `HeadlineCard`, `DaySummary`, `FeedSection` + `FeedItemCard`, `InfluencersPanel`, `CommentsPanel`, `VideosSection` + `VideoDetailPanel`, `StatusBar` |
| `app/types/api.ts` | Contrato da API `/api/v1` (o que existe e o que é proposta para a V3) |
| `app/services/radar-api.ts` | Cliente: chama a API real ou devolve os dados de exemplo, por endpoint |
| `app/mocks/data.ts` | Dados de exemplo, com horários relativos à última coleta das 06:00 |
| `server/api/v1/[...path].ts` | Repassa `/api/v1/**` do navegador para o api-app (sem CORS, cacheável pelo service worker) |

- **SSR + cache**: a home sai renderizada do servidor com `swr: 900` (15 min). O conteúdo muda uma
  vez por dia, então quase toda visita é servida do cache.
- **SEO**: título, descrição, Open Graph e `canonical`; a busca é `noindex`.
- **PWA**: `@vite-pwa/nuxt` com `autoUpdate`. Páginas e `/api/v1` em NetworkFirst (abre a edição
  do dia já vista mesmo offline), fontes em CacheFirst, thumbs do YouTube em SWR.
- **Vídeo aberto na URL**: `/?video=1002` abre o detalhe já no SSR e pode ser compartilhado.
- **Horário**: a API manda UTC; tudo é exibido em `America/Sao_Paulo`.

## Dados reais x exemplo

`LIVE_ENDPOINTS` em `app/services/radar-api.ts` lista os endpoints que já existem no backend. Hoje
só `status` (`GET /api/v1/status`). Os demais usam o formato proposto em `app/types/api.ts`:

| Endpoint proposto | View (V3) |
|---|---|
| `GET /api/v1/home` | `mv_home_summary` |
| `GET /api/v1/feed?filter=ALL\|NEWS\|VIDEO\|INFLUENCER&cursor=&limit=&q=` → `{items, nextCursor}` | `mv_feed` |
| `GET /api/v1/influencers` | `mv_influencer_card` |
| `GET /api/v1/comments/top` | `comment` (top por curtidas) |
| `GET /api/v1/videos/top`, `GET /api/v1/videos/{id}` | `mv_video_detail` |

Quando o backend publicar um deles, inclua o nome em `LIVE_ENDPOINTS`. A faixa "Dados de exemplo"
some sozinha quando todos os endpoints da página forem reais.

## Pendências

- Próximo jogo: não há fonte de calendário no backend; o card mostra "Calendário ainda não carregado".
- Imagens: os mocks não têm `imageUrl`/`thumbnailUrl`; com dados reais os cards mostram as fotos.
- Fontes vêm do Google Fonts; dá para auto-hospedar com `@nuxt/fonts` se preferir.
