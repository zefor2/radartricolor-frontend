// Contrato da API pública /api/v1 (api-app). Datas são ISO-8601 em UTC (java.time.Instant);
// o front converte para o horário de Brasília na exibição.
//
// Estes são os tipos que a interface usa. A API real (api-app) responde em outro formato; o
// cliente em app/services/radar-api.ts converte (tipos Api* abaixo descrevem a resposta bruta).

/** GET /api/v1/status (StatusController.StatusResponse). */
export interface StatusResponse {
  lastRunId: number | null
  lastRunStatus: 'SUCCESS' | 'PARTIAL' | null
  updatedAt: string | null
}

/** content_item.type */
export type ContentType = 'NEWS' | 'VIDEO' | 'POST'

export interface SourceRef {
  code: string
  name: string
}

export interface InfluencerRef {
  slug: string
  name: string
}

/** Uma linha de mv_feed. */
export interface FeedItem {
  id: number
  type: ContentType
  url: string
  title: string
  summary: string | null
  author: string | null
  imageUrl: string | null
  publishedAt: string
  source: SourceRef
  influencer: InfluencerRef | null
  /** content_item.metrics: views, likes, comments (vídeos e posts). */
  metrics: { views?: number; likes?: number; comments?: number; votes?: number }
  /** Outros veículos que deram a mesma notícia (mesmo story_cluster_id). */
  alsoIn: SourceRef[]
}

/** Filtro do feed. 'INFLUENCER' = itens com influencer_id preenchido, de qualquer tipo. */
export type FeedFilter = 'ALL' | 'NEWS' | 'VIDEO' | 'INFLUENCER'

/** GET /api/v1/feed?filter=&cursor=&limit=&q= (paginação por cursor: published_at + id). */
export interface FeedPage {
  items: FeedItem[]
  nextCursor: string | null
}

export interface Headline {
  title: string
  summary: string
  url: string
  sourceCount: number
  itemCount: number
  sources: SourceRef[]
  publishedAt: string
}

export interface NextMatch {
  opponent: string
  kickoffAt: string
  venue: string
  competition: string
}

/** GET /api/v1/home (uma linha de mv_home_summary). */
export interface HomeSummary {
  headline: Headline | null
  last24h: { news: number; videos: number; comments: number }
  trendingTopics: string[]
  nextMatch: NextMatch | null
}

/** GET /api/v1/influencers (mv_influencer_card). */
export interface InfluencerCard {
  slug: string
  name: string
  avatarUrl: string | null
  channelUrl: string
  last24h: { videos: number; lives: number; posts: number }
}

export interface CommentView {
  id: number
  author: string
  text: string
  likeCount: number
  publishedAt: string
  /** Onde foi feito (canal ou veículo). */
  where: string
  contentItemId: number
}

/** GET /api/v1/videos/top: vídeos mais vistos do dia anterior. */
export interface VideoCard {
  id: number
  youtubeId: string
  url: string
  title: string
  channel: string
  thumbnailUrl: string | null
  durationSeconds: number
  views: number
  publishedAt: string
}

/** GET /api/v1/videos/{id} (mv_video_detail). */
export interface VideoDetail extends VideoCard {
  likes: number
  commentCount: number
  summary: string | null
  topComments: CommentView[]
}

// ---- Respostas brutas do api-app (Swagger: /swagger-ui.html) ----

export interface ApiCard {
  id: number
  type: ContentType
  title: string
  summary: string | null
  url: string
  imageUrl: string | null
  author: string | null
  publishedAt: string
  sourceCode: string
  sourceName: string
  influencerSlug: string | null
  influencerName: string | null
  storyClusterId: string | null
  metrics: Record<string, number>
}

/** GET /api/v1/feed e /api/v1/search; `page` começa em 0. */
export interface ApiPage<T> {
  items: T[]
  page: number
  size: number
  total: number
  totalPages: number
  last: boolean
}

/** GET /api/v1/home */
export interface ApiHome {
  headline: { card: ApiCard; itemCount: number; sources: { code: string; name: string }[] } | null
  last24h: { news: number; videos: number; posts: number; comments: number }
  latest: Record<ContentType, ApiCard[]>
}

/** GET /api/v1/content/{id} */
export interface ApiDetail {
  card: ApiCard
  collectedAt: string
  metrics: Record<string, number>
  extra: Record<string, unknown>
}

/** GET /api/v1/content/{id}/comments */
export interface ApiComment {
  id: number
  author: string | null
  text: string
  likeCount: number
  publishedAt: string
}

/** GET /api/v1/comments/top */
export interface ApiTopComment extends ApiComment {
  where: string
  contentItemId: number
}

/** GET /api/v1/influencers */
export interface ApiInfluencer {
  slug: string
  name: string
  bio: string | null
  avatarUrl: string | null
  youtubeChannelId: string | null
  blueskyHandle: string | null
  links: Record<string, string>
  items: number
}
