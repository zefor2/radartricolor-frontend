// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { cleanSummary, compactNumber, duration, initials, normalizeSearch, relativeTime, updatedLabel } from '~/utils/format'

describe('format', () => {
  it('compacta números como no protótipo', () => {
    expect(compactNumber(860)).toBe('860')
    expect(compactNumber(1_200)).toBe('1,2 mil')
    expect(compactNumber(2_000)).toBe('2 mil')
    expect(compactNumber(84_000)).toBe('84 mil')
  })

  it('tempo relativo', () => {
    const now = new Date('2026-12-11T12:00:00Z')
    expect(relativeTime('2026-12-11T11:59:50Z', now)).toBe('agora')
    expect(relativeTime('2026-12-11T11:45:00Z', now)).toBe('há 15 min')
    expect(relativeTime('2026-12-11T10:00:00Z', now)).toBe('há 2 h')
    expect(relativeTime('2026-12-10T10:00:00Z', now)).toBe('ontem')
    expect(relativeTime('2026-12-08T10:00:00Z', now)).toBe('há 3 dias')
  })

  it('mostra a coleta no horário de Brasília', () => {
    const now = new Date('2026-12-11T15:00:00Z') // 12:00 em Brasília
    expect(updatedLabel('2026-12-11T09:00:00Z', now)).toBe('hoje, sexta-feira 11 de dezembro, às 06:00')
    expect(updatedLabel('2026-12-10T09:00:00Z', now)).toBe('ontem, quinta-feira 10 de dezembro, às 06:00')
  })

  it('usa o dia de Brasília, não o de UTC', () => {
    // 01:00 UTC do dia 12 ainda é dia 11 em Brasília.
    const now = new Date('2026-12-12T01:00:00Z')
    expect(updatedLabel('2026-12-11T09:00:00Z', now)).toMatch(/^hoje, /)
  })

  it('duração e iniciais', () => {
    expect(duration(18 * 60 + 42)).toBe('18:42')
    expect(duration(3600 + 2 * 60 + 17)).toBe('1:02:17')
    expect(initials('Arquibancada Tricolor')).toBe('AT')
    expect(initials('LOKO SÃOPAULINO')).toBe('LS')
    expect(normalizeSearch('  São Paulo ')).toBe('sao paulo')
  })
})

describe('cleanSummary', () => {
  it('decodifica entidades e troca "[…]" final por reticências sem repetir o ponto', () => {
    expect(cleanSummary('neste pleito.&#160; [&#8230;]')).toBe('neste pleito…')
    expect(cleanSummary('A &amp; B &quot;c&quot;')).toBe('A & B "c"')
    expect(cleanSummary(null)).toBe('')
  })
})
