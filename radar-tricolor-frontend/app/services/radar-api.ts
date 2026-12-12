// Acesso à API do Radar Tricolor. Cada endpoint tem uma versão real (api-app) e uma de exemplo.
// Um endpoint usa a API real quando apiBase está configurado E ele já existe no backend
// (LIVE_ENDPOINTS). Quando a V3 publicar as views, basta incluir o nome aqui.
import type {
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
import { normalizeSearch } from '~/utils/format'

export type Endpoint = 'status' | 'home' | 'feed' | 'influencers' | 'comments' | 'videos'

/** Endpoints que já existem no api-app. */
export const LIVE_ENDPOINTS: ReadonlySet<Endpoint> = new Set<Endpoint>(['status'])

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

export function createRadarApi(apiBase: string, fetcher: Fetcher, now: () => Date = () => new Date()): RadarApi {
  const live = (e: Endpoint) => Boolean(apiBase) && LIVE_ENDPOINTS.has(e)

  return {
    status: () => (live('status') ? fetcher<StatusResponse>('/api/v1/status') : Promise.resolve(mockStatus(now()))),

    home: () => (live('home') ? fetcher<HomeSummary>('/api/v1/home') : Promise.resolve(mockHome(now()))),

    feed: (query = {}) =>
      live('feed')
        ? fetcher<FeedPage>('/api/v1/feed', {
            filter: query.filter ?? 'ALL',
            cursor: query.cursor ?? undefined,
            limit: query.limit ?? DEFAULT_FEED_LIMIT,
            q: query.q || undefined,
          })
        : Promise.resolve(mockFeedPage(mockFeed(now()), query)),

    influencers: () =>
      live('influencers') ? fetcher<InfluencerCard[]>('/api/v1/influencers') : Promise.resolve(mockInfluencers()),

    topComments: () =>
      live('comments') ? fetcher<CommentView[]>('/api/v1/comments/top') : Promise.resolve(mockTopComments(now())),

    topVideos: () =>
      live('videos') ? fetcher<VideoCard[]>('/api/v1/videos/top') : Promise.resolve(mockVideos(now()).map(toCard)),

    video: (id) =>
      live('videos')
        ? fetcher<VideoDetail>(`/api/v1/videos/${id}`)
        : Promise.resolve(mockVideos(now()).find((v) => v.id === id) ?? null),

    usesMocks: (...endpoints) => endpoints.some((e) => !live(e)),
  }
}
