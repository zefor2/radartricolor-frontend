// Formatação em pt-BR, sempre no horário de Brasília (as datas da API vêm em UTC).

export const TIME_ZONE = 'America/Sao_Paulo'

/** "1,2 mil", "84 mil", "860". */
export function compactNumber(n: number): string {
  if (n < 1000) return String(n)
  const v = n / 1000
  const txt = v < 10 && n % 1000 !== 0 ? v.toFixed(1).replace('.', ',') : String(Math.round(v))
  return `${txt.replace(/,0$/, '')} mil`
}

/** "há 2 h", "há 15 min", "ontem", "há 3 dias". */
export function relativeTime(iso: string, now: Date = new Date()): string {
  const diffMin = Math.max(0, Math.round((now.getTime() - new Date(iso).getTime()) / 60_000))
  if (diffMin < 1) return 'agora'
  if (diffMin < 60) return `há ${diffMin} min`
  const h = Math.floor(diffMin / 60)
  if (h < 24) return `há ${h} h`
  const d = Math.floor(h / 24)
  return d === 1 ? 'ontem' : `há ${d} dias`
}

function parts(date: Date) {
  const p = new Intl.DateTimeFormat('pt-BR', {
    timeZone: TIME_ZONE, weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit',
    year: 'numeric',
  }).formatToParts(date)
  const get = (t: string) => p.find((x) => x.type === t)?.value ?? ''
  return { weekday: get('weekday'), day: get('day'), month: get('month'), hour: get('hour'), minute: get('minute'), year: get('year') }
}

function dayKey(date: Date): string {
  const { day, month, year } = parts(date)
  return `${year}-${month}-${day}`
}

/** "hoje, sexta-feira 11 de dezembro, às 06:00" (ou "ontem, ..." / "quinta-feira 10 de dezembro, ..."). */
export function updatedLabel(iso: string, now: Date = new Date()): string {
  const d = new Date(iso)
  const p = parts(d)
  const yesterday = new Date(now.getTime() - 24 * 3600_000)
  const prefix = dayKey(d) === dayKey(now) ? 'hoje, ' : dayKey(d) === dayKey(yesterday) ? 'ontem, ' : ''
  return `${prefix}${p.weekday} ${p.day} de ${p.month}, às ${p.hour}:${p.minute}`
}

/** "18:42" ou "1:02:17". */
export function duration(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`
}

/** Iniciais para o avatar: "Arquibancada Tricolor" -> "AT". */
export function initials(name: string): string {
  return name
    .replace(/[^\p{L}\p{N} ]/gu, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('')
}

/** Minúsculas e sem acento, para a busca local dos dados de exemplo. */
export function normalizeSearch(s: string): string {
  return s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
}

const NAMED_ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }

/** Resumos de RSS chegam com entidades HTML ("&#160;", "&amp;") e "[…]" no fim; devolve texto limpo. */
export function cleanSummary(text: string | null | undefined): string {
  if (!text) return ''
  return text
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(Number.parseInt(h, 16)))
    .replace(/&([a-z]+);/gi, (m, name) => NAMED_ENTITIES[name.toLowerCase()] ?? m)
    .replace(/ /g, ' ')
    .replace(/\.?\s*\[…\]\s*$/, '…')
    .replace(/\s+/g, ' ')
    .trim()
}
