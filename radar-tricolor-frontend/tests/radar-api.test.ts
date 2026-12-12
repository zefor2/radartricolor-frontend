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

  it('com apiBase chama o /status real e mantém o resto em exemplo', async () => {
    const fetcher = vi.fn().mockResolvedValue({ lastRunId: 7, lastRunStatus: 'SUCCESS', updatedAt: '2026-12-11T09:03:00Z' })
    const api = createRadarApi('https://api.exemplo', fetcher, () => NOW)
    expect((await api.status()).lastRunId).toBe(7)
    expect(fetcher).toHaveBeenCalledWith('/api/v1/status')
    await api.home()
    expect(fetcher).toHaveBeenCalledTimes(1)
    expect(api.usesMocks('status')).toBe(false)
    expect(api.usesMocks('status', 'feed')).toBe(true)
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
