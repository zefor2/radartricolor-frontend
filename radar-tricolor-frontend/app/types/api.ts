// Contrato da API pública /api/v1 (api-app). Datas são ISO-8601 em UTC (java.time.Instant);
// o front converte para o horário de Brasília na exibição.
//
// Só GET /api/v1/status existe no backend hoje. Os demais tipos são a PROPOSTA de formato para as
// views materializadas da V3 (mv_feed, mv_home_summary, mv_video_detail, mv_influencer_card),
// derivados das colunas de content_item, influencer e comment da V1.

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
