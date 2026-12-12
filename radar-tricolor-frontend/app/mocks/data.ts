// Dados de exemplo no formato da API. Os horários são relativos à última coleta (06:00 de
// Brasília), então a página parece "de hoje" sempre que é aberta.
import type {
  CommentView,
  FeedItem,
  HomeSummary,
  InfluencerCard,
  SourceRef,
  StatusResponse,
  VideoDetail,
} from '~/types/api'

const BRT_OFFSET_H = -3

/** Última coleta: hoje às 06:00 de Brasília se já passou, senão ontem. */
export function lastCollectionAt(now: Date = new Date()): Date {
  const run = new Date(now)
  run.setUTCHours(6 - BRT_OFFSET_H, 0, 0, 0)
  if (run > now) run.setUTCDate(run.getUTCDate() - 1)
  return run
}

const hoursBefore = (base: Date, h: number) => new Date(base.getTime() - h * 3600_000).toISOString()

const S = {
  ge: { code: 'rss:ge', name: 'ge' },
  uol: { code: 'rss:uol', name: 'UOL Esporte' },
  espn: { code: 'rss:espn', name: 'ESPN' },
  lance: { code: 'rss:lance', name: 'Lance!' },
  gazeta: { code: 'rss:gazeta', name: 'Gazeta Esportiva' },
  arena: { code: 'rss:arena-spfc', name: 'Arena SPFC' },
  yt: { code: 'youtube', name: 'YouTube' },
} satisfies Record<string, SourceRef>

export function mockStatus(now = new Date()): StatusResponse {
  return { lastRunId: 42, lastRunStatus: 'SUCCESS', updatedAt: lastCollectionAt(now).toISOString() }
}

export function mockFeed(now = new Date()): FeedItem[] {
  const base = lastCollectionAt(now)
  const rows: (Omit<FeedItem, 'publishedAt'> & { h: number })[] = [
    {
      id: 1001, h: 2, type: 'NEWS', url: 'https://ge.globo.com/futebol/times/sao-paulo/',
      title: 'Tricolor encerra preparação e viaja com elenco completo',
      summary: 'Treino fechado no CT da Barra Funda definiu a equipe. Departamento médico liberou os dois jogadores que eram dúvida.',
      author: null, imageUrl: null, source: S.ge, influencer: null, metrics: {},
      alsoIn: [S.uol, S.espn, S.lance, S.gazeta, S.arena],
    },
    {
      id: 1002, h: 3, type: 'VIDEO', url: 'https://www.youtube.com/',
      title: 'ESCALAÇÃO CONFIRMADA? Análise completa antes da decisão',
      summary: 'Análise tática da provável escalação e dos pontos fracos do adversário.',
      author: 'Arquibancada Tricolor', imageUrl: null, source: S.yt,
      influencer: { slug: 'arquibancada-tricolor', name: 'Arquibancada Tricolor' },
      metrics: { views: 84_000, comments: 2_100 }, alsoIn: [],
    },
    {
      id: 1003, h: 4, type: 'NEWS', url: 'https://www.uol.com.br/esporte/futebol/times/sao-paulo/',
      title: 'Diretoria avança em renovação de contrato de titular da zaga',
      summary: 'Conversas entram na reta final e o anúncio pode sair ainda nesta semana, segundo a reportagem.',
      author: null, imageUrl: null, source: S.uol, influencer: null, metrics: {}, alsoIn: [S.gazeta, S.arena],
    },
    {
      id: 1004, h: 5, type: 'VIDEO', url: 'https://www.youtube.com/',
      title: 'Reagindo aos bastidores da semana no Morumbis',
      summary: 'Live com a torcida comentando as notícias do dia e o clima para o jogo.',
      author: 'LOKO SÃOPAULINO', imageUrl: null, source: S.yt,
      influencer: { slug: 'loko-saopaulino', name: 'LOKO SÃOPAULINO' },
      metrics: { views: 41_000, comments: 1_500 }, alsoIn: [],
    },
    {
      id: 1005, h: 6, type: 'NEWS', url: 'https://www.espn.com.br/futebol/time/_/id/2026/sao-paulo',
      title: 'Base de Cotia: três garotos treinam entre os profissionais',
      summary: 'Jovens da categoria sub-20 foram integrados ao elenco principal durante a semana.',
      author: null, imageUrl: null, source: S.espn, influencer: null, metrics: {}, alsoIn: [S.ge, S.lance],
    },
    {
      id: 1006, h: 8, type: 'VIDEO', url: 'https://www.youtube.com/',
      title: 'Os gols mais bonitos do Tricolor na temporada',
      summary: 'Compilação com os gols da temporada e comentários do canal.',
      author: 'BAROLO VÍDEOS', imageUrl: null, source: S.yt,
      influencer: { slug: 'barolo-videos', name: 'BAROLO VÍDEOS' },
      metrics: { views: 52_000, comments: 980 }, alsoIn: [],
    },
    {
      id: 1007, h: 10, type: 'POST', url: 'https://www.youtube.com/',
      title: 'Enquete: quem deve começar no meio-campo?',
      summary: 'Post da comunidade com 12 mil votos da torcida.',
      author: 'Arquibancada Tricolor', imageUrl: null, source: S.yt,
      influencer: { slug: 'arquibancada-tricolor', name: 'Arquibancada Tricolor' },
      metrics: { votes: 12_000 }, alsoIn: [],
    },
    {
      id: 1008, h: 12, type: 'NEWS', url: 'https://www.lance.com.br/sao-paulo',
      title: 'Ingressos para o próximo jogo no Morumbis esgotam em poucas horas',
      summary: 'Sócios-torcedores compraram a maior parte da carga; restam poucos lugares para visitantes.',
      author: null, imageUrl: null, source: S.lance, influencer: null, metrics: {}, alsoIn: [S.ge],
    },
    {
      id: 1009, h: 14, type: 'NEWS', url: 'https://www.gazetaesportiva.com/times/sao-paulo/',
      title: 'Mercado: clube monitora volante sul-americano para a próxima janela',
      summary: 'Departamento de análise de desempenho acompanha o jogador há duas temporadas.',
      author: null, imageUrl: null, source: S.gazeta, influencer: null, metrics: {}, alsoIn: [],
    },
    {
      id: 1010, h: 16, type: 'VIDEO', url: 'https://www.youtube.com/',
      title: 'Coletiva completa do técnico antes da viagem',
      summary: 'Íntegra da entrevista coletiva no CT da Barra Funda.',
      author: '[CANAL]', imageUrl: null, source: S.yt, influencer: null,
      metrics: { views: 30_000, comments: 640 }, alsoIn: [],
    },
  ]
  return rows.map(({ h, ...i }) => ({
    ...i,
    publishedAt: hoursBefore(base, h),
  }))
}

export function mockHome(now = new Date()): HomeSummary {
  const base = lastCollectionAt(now)
  return {
    headline: {
      title: 'Tricolor encerra preparação e viaja com elenco completo para a decisão',
      summary: 'Técnico deve repetir a escalação do último jogo. Departamento médico liberou os dois jogadores que eram dúvida.',
      url: 'https://ge.globo.com/futebol/times/sao-paulo/',
      sourceCount: 5,
      itemCount: 9,
      sources: [S.ge, S.uol, S.espn, S.gazeta, S.lance],
      publishedAt: hoursBefore(base, 2),
    },
    last24h: { news: 47, videos: 18, comments: 1_200 },
    trendingTopics: ['Escalação', 'Renovação', 'Cotia', 'Morumbis', 'Ingressos', 'Mercado'],
    nextMatch: null,
  }
}

export function mockInfluencers(): InfluencerCard[] {
  return [
    { slug: 'arquibancada-tricolor', name: 'Arquibancada Tricolor', avatarUrl: null, channelUrl: 'https://www.youtube.com/', last24h: { videos: 3, lives: 0, posts: 1 } },
    { slug: 'loko-saopaulino', name: 'LOKO SÃOPAULINO', avatarUrl: null, channelUrl: 'https://www.youtube.com/', last24h: { videos: 2, lives: 1, posts: 0 } },
    { slug: 'barolo-videos', name: 'BAROLO VÍDEOS', avatarUrl: null, channelUrl: 'https://www.youtube.com/@barolovideos', last24h: { videos: 1, lives: 0, posts: 0 } },
    { slug: 'canal-4', name: '[CANAL 4]', avatarUrl: null, channelUrl: 'https://www.youtube.com/', last24h: { videos: 0, lives: 0, posts: 0 } },
    { slug: 'canal-5', name: '[CANAL 5]', avatarUrl: null, channelUrl: 'https://www.youtube.com/', last24h: { videos: 0, lives: 0, posts: 0 } },
  ]
}

export function mockTopComments(now = new Date()): CommentView[] {
  const base = lastCollectionAt(now)
  return [
    { id: 1, author: '@tricolor_de_coracao', text: 'Se repetir o time do último jogo, eu confio. Meio-campo encaixou demais.', likeCount: 1_400, publishedAt: hoursBefore(base, 3), where: 'Arquibancada Tricolor', contentItemId: 1002 },
    { id: 2, author: '@morumbisemfim', text: 'Renovação da zaga é a melhor notícia da semana, não pode sair de graça.', likeCount: 860, publishedAt: hoursBefore(base, 4), where: 'BAROLO VÍDEOS', contentItemId: 1006 },
    { id: 3, author: '@spfc_raiz', text: 'Bom ver a molecada de Cotia subindo. A base sempre salva a gente.', likeCount: 620, publishedAt: hoursBefore(base, 6), where: 'LOKO SÃOPAULINO', contentItemId: 1004 },
  ]
}

export function mockVideos(now = new Date()): VideoDetail[] {
  const base = lastCollectionAt(now)
  const c = (id: number, author: string, text: string, likeCount: number, where: string, item: number): CommentView => ({
    id, author, text, likeCount, where, contentItemId: item, publishedAt: hoursBefore(base, 5),
  })
  return [
    {
      id: 1002, youtubeId: 'exemplo1', url: 'https://www.youtube.com/', title: 'ESCALAÇÃO CONFIRMADA? Análise completa antes da decisão',
      channel: 'Arquibancada Tricolor', thumbnailUrl: null, durationSeconds: 18 * 60 + 42, views: 84_000, likes: 7_900, commentCount: 2_100,
      publishedAt: hoursBefore(base, 3),
      summary: 'O canal analisa a provável escalação, compara com os últimos três jogos e aponta onde o adversário costuma sofrer gols. Resumo gerado a partir da descrição e das legendas do vídeo.',
      topComments: [
        c(11, '@ana.tricolor', 'Melhor análise do YouTube, sempre certeiro.', 1_100, 'Arquibancada Tricolor', 1002),
        c(12, '@paulo_spfc', 'Concordo com o meio, discordo da lateral.', 540, 'Arquibancada Tricolor', 1002),
        c(13, '@morumbisemfim', 'Vamos com tudo, Tricolor!', 310, 'Arquibancada Tricolor', 1002),
      ],
    },
    {
      id: 1006, youtubeId: 'exemplo2', url: 'https://www.youtube.com/@barolovideos', title: 'Os gols mais bonitos do Tricolor na temporada',
      channel: 'BAROLO VÍDEOS', thumbnailUrl: null, durationSeconds: 12 * 60 + 5, views: 52_000, likes: 5_200, commentCount: 980,
      publishedAt: hoursBefore(base, 8),
      summary: 'Compilação dos gols da temporada com narração do canal e votação do gol mais bonito.',
      topComments: [
        c(21, '@spfc_raiz', 'O terceiro gol é obra de arte.', 720, 'BAROLO VÍDEOS', 1006),
        c(22, '@leo.tricolor', 'Faltou o gol de falta!', 410, 'BAROLO VÍDEOS', 1006),
      ],
    },
    {
      id: 1004, youtubeId: 'exemplo3', url: 'https://www.youtube.com/', title: 'Reagindo aos bastidores da semana no Morumbis',
      channel: 'LOKO SÃOPAULINO', thumbnailUrl: null, durationSeconds: 3600 + 2 * 60 + 17, views: 41_000, likes: 3_800, commentCount: 1_500,
      publishedAt: hoursBefore(base, 5),
      summary: 'Live de reação com a torcida comentando as notícias do dia, a renovação na zaga e a expectativa para o jogo.',
      topComments: [c(31, '@tricolor_de_coracao', 'Live boa demais, parabéns!', 290, 'LOKO SÃOPAULINO', 1004)],
    },
    {
      id: 1010, youtubeId: 'exemplo4', url: 'https://www.youtube.com/', title: 'Coletiva completa do técnico antes da viagem',
      channel: '[CANAL]', thumbnailUrl: null, durationSeconds: 24 * 60 + 10, views: 30_000, likes: 0, commentCount: 640,
      publishedAt: hoursBefore(base, 16), summary: null, topComments: [],
    },
  ]
}
