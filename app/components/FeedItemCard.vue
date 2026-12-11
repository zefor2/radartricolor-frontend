<script setup lang="ts">
import type { FeedItem } from '~/types/api'

const props = defineProps<{ item: FeedItem }>()

const BADGES = {
  NEWS: { label: 'Notícia', cls: 'news' },
  VIDEO: { label: 'Vídeo', cls: 'video' },
  POST: { label: 'Post', cls: 'post' },
} as const

const badge = computed(() =>
  props.item.influencer && props.item.type !== 'VIDEO' ? { label: 'Influenciador', cls: 'post' } : BADGES[props.item.type],
)
const sourceName = computed(() => props.item.influencer?.name ?? props.item.author ?? props.item.source.name)
const thumbLabel = computed(() => props.item.source.name.replace(/ .*/, '').slice(0, 5))

const meta = computed(() => {
  const i = props.item
  if (i.alsoIn.length) {
    const names = i.alsoIn.slice(0, 3).map((s) => s.name).join(', ')
    const rest = i.alsoIn.length - 3
    return `Também em: ${names}${rest > 0 ? ` (+${rest})` : ''}`
  }
  const m = i.metrics
  const parts: string[] = []
  if (m.views) parts.push(`${compactNumber(m.views)} visualizações`)
  if (m.comments) parts.push(`${compactNumber(m.comments)} comentários`)
  if (m.votes) parts.push(`${compactNumber(m.votes)} votos`)
  return parts.join(' · ')
})
</script>

<template>
  <article class="item card">
    <div class="thumb" :class="{ dark: item.type !== 'NEWS' }" aria-hidden="true">
      <img v-if="item.imageUrl" :src="item.imageUrl" alt="" loading="lazy">
      <svg v-else-if="item.type !== 'NEWS'" width="34" height="34" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="11" fill="#D2101E" /><path d="M10 8l6 4-6 4z" fill="#FFFFFF" />
      </svg>
      <span v-else class="display src">{{ thumbLabel }}</span>
    </div>
    <div class="content">
      <div class="top">
        <span class="badge" :class="badge.cls">{{ badge.label }}</span>
        <span class="source">{{ sourceName }}</span>
        <span>· <time :datetime="item.publishedAt">{{ relativeTime(item.publishedAt) }}</time></span>
      </div>
      <h3 class="title">
        <a :href="item.url" target="_blank" rel="noopener" class="stretched">{{ item.title }}</a>
      </h3>
      <p v-if="item.summary" class="summary">{{ item.summary }}</p>
      <span v-if="meta" class="meta">{{ meta }}</span>
    </div>
  </article>
</template>

<style scoped>
.item { position: relative; display: flex; gap: 16px; background: var(--white); border-radius: 12px; padding: 14px; }
.thumb { flex: 0 0 168px; height: 104px; border-radius: 8px; display: flex; align-items: center; justify-content: center; background: var(--red-deep); overflow: hidden; }
.thumb.dark { background: #1b1b1b; }
.thumb img { width: 100%; height: 100%; object-fit: cover; }
.src { font-size: 22px; color: var(--white); }
.content { display: flex; flex-direction: column; gap: 6px; min-width: 0; flex: 1; }
.top { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; font-size: 12px; color: var(--muted-2); }
.badge { font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; font-size: 11px; padding: 3px 8px; border-radius: 4px; }
.badge.news { background: #e8e6e3; color: var(--ink); }
.badge.video { background: var(--red); color: var(--white); }
.badge.post { background: var(--black); color: var(--white); }
.source { font-weight: 600; color: var(--ink); }
.title { margin: 0; font-size: 18px; line-height: 1.3; font-weight: 700; }
/* O card inteiro é clicável, mas só o título é o link (bom para leitores de tela). */
.stretched::after { content: ''; position: absolute; inset: 0; border-radius: 12px; }
.summary { margin: 0; font-size: 14px; line-height: 1.5; color: var(--muted); }
.meta { font-size: 12px; color: var(--muted-2); }
@media (max-width: 560px) {
  .item { gap: 12px; padding: 12px; }
  .thumb { flex-basis: 72px; height: 72px; }
  .src { font-size: 16px; }
  .title { font-size: 16px; }
}
</style>
