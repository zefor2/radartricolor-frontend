// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { createRadarApi } from '~/services/radar-api'
import { lastCollectionAt } from '~/mocks/data'

const NOW = new Date('2026-12-11T15:00:00Z')

describe('createRadarApi', () => {
  it('sem apiBase usa só dados de exemplo', async () => {
    const fetcher = vi.fn()
    const api = createRadarApi('', fetcher, () => NOW)
    const status = await api.status()
    expect(fetcher).not.toHaveBeenCalled()
    expect(status.updatedAt).toBe('2026-12-11T09:00:00.000Z')
    expect(api.usesMocks('status')).toBe(true)
  })

  it('com apiBase chama o /status real', async () => {
    const fetcher = vi.fn().mockResolvedValue({ lastRunId: 7, lastRunStatus: 'SUCCESS', updatedAt: '2026-12-11T09:03:00Z' })
    const api = createRadarApi('https://api.exemplo', fetcher, () => NOW)
    expect((await api.status()).lastRunId).toBe(7)
    expect(fetcher).toHaveBeenCalledWith('/api/v1/status')
    expect(api.usesMocks('status', 'feed', 'home')).toBe(false)
  })

  it('converte o feed real e usa a página como cursor', async () => {
    const card = {
      id: 5, type: 'NEWS', title: 'Título', summary: 'Resumo&#160;longo [&#8230;]', url: 'https://x/5', imageUrl: null,
      author: null, publishedAt: '2026-12-11T08:00:00Z', sourceCode: 'ge', sourceName: 'ge', influencerSlug: null,
      influencerName: null, storyClusterId: null, metrics: {},
    }
    const fetcher = vi.fn().mockResolvedValue({ items: [card], page: 0, size: 6, total: 9, totalPages: 2, last: false })
    const api = createRadarApi('https://api.exemplo', fetcher, () => NOW)
    const page = await api.feed({ filter: 'NEWS' })
    expect(fetcher).toHaveBeenCalledWith('/api/v1/feed', expect.objectContaining({ type: 'NEWS', page: 0, size: 6 }))
    expect(page.nextCursor).toBe('1')
    expect(page.items[0]).toMatchObject({ source: { code: 'ge', name: 'ge' }, influencer: null, summary: 'Resumo longo…' })
  })

  it('busca usa /search e filtro de influenciadores usa onlyInfluencers', async () => {
    const empty = { items: [], page: 0, size: 6, total: 0, totalPages: 0, last: true }
    const fetcher = vi.fn().mockResolvedValue(empty)
    const api = createRadarApi('https://api.exemplo', fetcher, () => NOW)
    await api.feed({ q: 'calleri' })
    expect(fetcher).toHaveBeenLastCalledWith('/api/v1/search', expect.objectContaining({ q: 'calleri' }))
    const r = await api.feed({ filter: 'INFLUENCER' })
    expect(fetcher).toHaveBeenLastCalledWith('/api/v1/feed', expect.objectContaining({ onlyInfluencers: true }))
    expect(r.nextCursor).toBeNull()
  })

  it('home real vira HomeSummary', async () => {
    const fetcher = vi.fn().mockResolvedValue({
      headline: {
        card: { id: 1, title: 'Destaque', summary: null, url: 'https://x/1', publishedAt: '2026-12-11T08:00:00Z' },
        itemCount: 3,
        sources: [{ code: 'ge', name: 'ge' }, { code: 'uol', name: 'UOL' }],
      },
      last24h: { news: 12, videos: 2, posts: 0, comments: 40 },
      latest: { NEWS: [], VIDEO: [], POST: [] },
    })
    const home = await createRadarApi('https://api.exemplo', fetcher, () => NOW).home()
    expect(home.headline).toMatchObject({ title: 'Destaque', sourceCount: 2, itemCount: 3 })
    expect(home.last24h).toEqual({ news: 12, videos: 2, comments: 40 })
    expect(home.nextMatch).toBeNull()
  })

  it('vídeo inexistente (404) é null', async () => {
    const fetcher = vi.fn().mockRejectedValue({ statusCode: 404 })
    expect(await createRadarApi('https://api.exemplo', fetcher, () => NOW).video(9)).toBeNull()
  })

  it('pagina o feed por cursor e filtra por tipo', async () => {
    const api = createRadarApi('', vi.fn(), () => NOW)
    const p1 = await api.feed({ limit: 4 })
    expect(p1.items).toHaveLength(4)
    expect(p1.nextCursor).toBe('4')
    const p2 = await api.feed({ limit: 4, cursor: p1.nextCursor })
    expect(p2.items[0]!.id).not.toBe(p1.items[0]!.id)

    const videos = await api.feed({ filter: 'VIDEO', limit: 50 })
    expect(videos.items.every((i) => i.type === 'VIDEO')).toBe(true)
    expect(videos.nextCursor).toBeNull()

    const inf = await api.feed({ filter: 'INFLUENCER', limit: 50 })
    expect(inf.items.every((i) => i.influencer !== null)).toBe(true)
  })

  it('busca ignora acento e caixa', async () => {
    const api = createRadarApi('', vi.fn(), () => NOW)
    const r = await api.feed({ q: 'renovacao', limit: 50 })
    expect(r.items.map((i) => i.id)).toContain(1003)
  })

  it('detalhe de vídeo inexistente é null', async () => {
    const api = createRadarApi('', vi.fn(), () => NOW)
    expect(await api.video(999)).toBeNull()
    expect((await api.video(1002))?.topComments.length).toBeGreaterThan(0)
  })
})

describe('lastCollectionAt', () => {
  it('antes das 06:00 de Brasília aponta para ontem', () => {
    expect(lastCollectionAt(new Date('2026-12-11T08:00:00Z')).toISOString()).toBe('2026-12-10T09:00:00.000Z')
    expect(lastCollectionAt(new Date('2026-12-11T09:30:00Z')).toISOString()).toBe('2026-12-11T09:00:00.000Z')
  })
})
