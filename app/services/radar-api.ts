// Acesso à API do Radar Tricolor. Cada endpoint tem uma versão real (api-app) e uma de exemplo.
// Um endpoint usa a API real quando apiBase está configurado E ele existe no backend
// (LIVE_ENDPOINTS); sem apiBase tudo vem dos dados de exemplo.
import type {
  ApiComment,
  ApiCard,
  ApiDetail,
  ApiHome,
  ApiInfluencer,
  ApiPage,
  ApiTopComment,
  CommentView,
  FeedFilter,
  FeedItem,
  FeedPage,
  HomeSummary,
  InfluencerCard,
  StatusResponse,
  VideoCard,
  VideoDetail,
} from '~/types/api'
import {
  mockFeed,
  mockHome,
  mockInfluencers,
  mockStatus,
  mockTopComments,
  mockVideos,
} from '~/mocks/data'
import { cleanSummary, normalizeSearch } from '~/utils/format'

export type Endpoint = 'status' | 'home' | 'feed' | 'influencers' | 'comments' | 'videos'

/** Endpoints que existem no api-app. */
export const LIVE_ENDPOINTS: ReadonlySet<Endpoint> = new Set<Endpoint>([
  'status', 'home', 'feed', 'influencers', 'comments', 'videos',
])

export interface FeedQuery {
  filter?: FeedFilter
  cursor?: string | null
  limit?: number
  q?: string
}

export interface RadarApi {
  status(): Promise<StatusResponse>
  home(): Promise<HomeSummary>
  feed(query?: FeedQuery): Promise<FeedPage>
  influencers(): Promise<InfluencerCard[]>
  topComments(): Promise<CommentView[]>
  topVideos(): Promise<VideoCard[]>
  video(id: number): Promise<VideoDetail | null>
  /** true se algum endpoint usado pela página veio de dados de exemplo. */
  usesMocks(...endpoints: Endpoint[]): boolean
}

type Fetcher = <T>(path: string, query?: Record<string, unknown>) => Promise<T>

export const DEFAULT_FEED_LIMIT = 6

export function matchesFilter(item: FeedItem, filter: FeedFilter): boolean {
  switch (filter) {
    case 'ALL':
      return true
    case 'NEWS':
      return item.type === 'NEWS'
    case 'VIDEO':
      return item.type === 'VIDEO'
    case 'INFLUENCER':
      return item.influencer !== null
  }
}

function mockFeedPage(all: FeedItem[], query: FeedQuery): FeedPage {
  const filter = query.filter ?? 'ALL'
  const limit = query.limit ?? DEFAULT_FEED_LIMIT
  const q = query.q ? normalizeSearch(query.q) : ''
  const filtered = all
    .filter((i) => matchesFilter(i, filter))
    .filter((i) => !q || normalizeSearch(`${i.title} ${i.summary ?? ''} ${i.author ?? ''}`).includes(q))
  const offset = query.cursor ? Number.parseInt(query.cursor, 10) || 0 : 0
  const items = filtered.slice(offset, offset + limit)
  const next = offset + limit
  return { items, nextCursor: next < filtered.length ? String(next) : null }
}

function toCard({ likes: _l, commentCount: _c, summary: _s, topComments: _t, ...card }: VideoDetail): VideoCard {
  return card
}


// ---- Conversão da resposta do api-app para os tipos da interface ----

export function toFeedItem(c: ApiCard): FeedItem {
  return {
    id: c.id,
    type: c.type,
    url: c.url,
    title: cleanSummary(c.title),
    summary: c.summary ? cleanSummary(c.summary) : null,
    author: c.author,
    imageUrl: c.imageUrl,
    publishedAt: c.publishedAt,
    source: { code: c.sourceCode, name: c.sourceName },
    influencer: c.influencerSlug ? { slug: c.influencerSlug, name: c.influencerName ?? c.influencerSlug } : null,
    metrics: c.metrics ?? {},
    alsoIn: [],
  }
}

export function youtubeId(url: string): string {
  try {
    const u = new URL(url)
    return u.searchParams.get('v') ?? u.pathname.split('/').filter(Boolean).pop() ?? ''
  } catch {
    return ''
  }
}

export function toVideoCard(c: ApiCard, durationSeconds = 0): VideoCard {
  return {
    id: c.id,
    youtubeId: youtubeId(c.url),
    url: c.url,
    title: cleanSummary(c.title),
    channel: c.influencerName ?? c.author ?? c.sourceName,
    thumbnailUrl: c.imageUrl,
    durationSeconds,
    views: c.metrics?.views ?? 0,
    publishedAt: c.publishedAt,
  }
}

function toComment(c: ApiComment, where: string, contentItemId: number): CommentView {
  return {
    id: c.id,
    author: c.author ?? 'Anônimo',
    text: cleanSummary(c.text),
    likeCount: c.likeCount,
    publishedAt: c.publishedAt,
    where,
    contentItemId,
  }
}

function toHome(h: ApiHome): HomeSummary {
  return {
    headline: h.headline
      ? {
          title: cleanSummary(h.headline.card.title),
          summary: cleanSummary(h.headline.card.summary),
          url: h.headline.card.url,
          sourceCount: h.headline.sources.length,
          itemCount: h.headline.itemCount,
          sources: h.headline.sources,
          publishedAt: h.headline.card.publishedAt,
        }
      : null,
    last24h: { news: h.last24h.news, videos: h.last24h.videos, comments: h.last24h.comments },
    // O backend ainda não calcula assuntos em alta nem tem calendário de jogos.
    trendingTopics: [],
    nextMatch: null,
  }
}

function toInfluencer(i: ApiInfluencer): InfluencerCard {
  return {
    slug: i.slug,
    name: i.name,
    avatarUrl: i.avatarUrl,
    channelUrl: i.youtubeChannelId ? `https://www.youtube.com/channel/${i.youtubeChannelId}` : (i.links?.youtube ?? ''),
    // Contagem das últimas 24 h por influenciador ainda não existe no backend.
    last24h: { videos: 0, lives: 0, posts: 0 },
  }
}

function isNotFound(e: unknown): boolean {
  const err = e as { statusCode?: number; status?: number; response?: { status?: number } }
  return (err?.statusCode ?? err?.status ?? err?.response?.status) === 404
}

/** Parâmetros do feed/busca do api-app; o cursor da interface é o número da página. */
export function feedParams(query: FeedQuery): Record<string, unknown> {
  const filter = query.filter ?? 'ALL'
  const q = query.q?.trim()
  return {
    q: q && q.length >= 2 ? q : undefined,
    type: filter === 'NEWS' || filter === 'VIDEO' ? filter : undefined,
    onlyInfluencers: filter === 'INFLUENCER' && !(q && q.length >= 2) ? true : undefined,
    page: query.cursor ? Number.parseInt(query.cursor, 10) || 0 : 0,
    size: Math.min(query.limit ?? DEFAULT_FEED_LIMIT, 50),
  }
}

export function toFeedPage(p: ApiPage<ApiCard>): FeedPage {
  return { items: p.items.map(toFeedItem), nextCursor: p.last ? null : String(p.page + 1) }
}

export function createRadarApi(apiBase: string, fetcher: Fetcher, now: () => Date = () => new Date()): RadarApi {
  const live = (e: Endpoint) => Boolean(apiBase) && LIVE_ENDPOINTS.has(e)

  return {
    status: () => (live('status') ? fetcher<StatusResponse>('/api/v1/status') : Promise.resolve(mockStatus(now()))),

    home: () =>
      live('home')
        ? fetcher<ApiHome>('/api/v1/home', { perType: 1 }).then(toHome)
        : Promise.resolve(mockHome(now())),

    feed: (query = {}) => {
      if (!live('feed')) return Promise.resolve(mockFeedPage(mockFeed(now()), query))
      const params = feedParams(query)
      return fetcher<ApiPage<ApiCard>>(params.q ? '/api/v1/search' : '/api/v1/feed', params).then(toFeedPage)
    },

    influencers: () =>
      live('influencers')
        ? fetcher<ApiInfluencer[]>('/api/v1/influencers').then((l) => l.map(toInfluencer))
        : Promise.resolve(mockInfluencers()),

    topComments: () =>
      live('comments')
        ? fetcher<ApiTopComment[]>('/api/v1/comments/top', { limit: 5 }).then((l) =>
            l.map((c) => toComment(c, c.where, c.contentItemId)),
          )
        : Promise.resolve(mockTopComments(now())),

    topVideos: () =>
      live('videos')
        ? fetcher<ApiPage<ApiCard>>('/api/v1/feed', { type: 'VIDEO', size: 6 }).then((p) =>
            p.items.map((c) => toVideoCard(c)),
          )
        : Promise.resolve(mockVideos(now()).map(toCard)),

    video: async (id) => {
      if (!live('videos')) return mockVideos(now()).find((v) => v.id === id) ?? null
      try {
        const [d, comments] = await Promise.all([
          fetcher<ApiDetail>(`/api/v1/content/${id}`),
          fetcher<ApiComment[]>(`/api/v1/content/${id}/comments`, { limit: 5 }),
        ])
        if (d.card.type !== 'VIDEO') return null
        const where = d.card.influencerName ?? d.card.sourceName
        return {
          ...toVideoCard(d.card, Number(d.extra?.durationSeconds ?? 0)),
          views: d.metrics?.views ?? 0,
          likes: d.metrics?.likes ?? 0,
          commentCount: d.metrics?.comments ?? comments.length,
          summary: d.card.summary ? cleanSummary(d.card.summary) : null,
          topComments: comments.map((c) => toComment(c, where, id)),
        }
      } catch (e) {
        if (isNotFound(e)) return null
        throw e
      }
    },

    usesMocks: (...endpoints) => endpoints.some((e) => !live(e)),
  }
}
