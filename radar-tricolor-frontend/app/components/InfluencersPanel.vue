<script setup lang="ts">
import type { InfluencerCard } from '~/types/api'

defineProps<{ influencers: InfluencerCard[]; total: number }>()

const COLORS = ['#D2101E', '#111111', '#8A0C17', '#3A3A3A', '#B0101F']

function activity(i: InfluencerCard): string {
  const parts: string[] = []
  const { videos, lives, posts } = i.last24h
  if (videos) parts.push(`${videos} ${videos === 1 ? 'vídeo' : 'vídeos'}`)
  if (lives) parts.push(`${lives} ${lives === 1 ? 'live' : 'lives'}`)
  if (posts) parts.push(`${posts} ${posts === 1 ? 'post' : 'posts'}`)
  return parts.length ? `${parts.join(' · ')} nas últimas 24 h` : 'Nada novo nas últimas 24 h'
}
const count = (i: InfluencerCard) => i.last24h.videos + i.last24h.lives + i.last24h.posts
</script>

<template>
  <section id="influenciadores" aria-labelledby="inf-titulo" class="panel">
    <div class="head">
      <h2 id="inf-titulo" class="display h-panel">Influenciadores</h2>
      <span class="total">{{ total }} canais acompanhados</span>
    </div>
    <ul class="list">
      <li v-for="(inf, k) in influencers" :key="inf.slug">
        <img v-if="inf.avatarUrl" :src="inf.avatarUrl" alt="" class="avatar" width="40" height="40" loading="lazy">
        <span v-else class="avatar" :style="{ background: COLORS[k % COLORS.length] }" aria-hidden="true">{{ initials(inf.name) }}</span>
        <div class="info">
          <a :href="inf.channelUrl" target="_blank" rel="noopener" class="name">{{ inf.name }}</a>
          <span class="stats">{{ activity(inf) }}</span>
        </div>
        <span class="today" :aria-label="`${count(inf)} publicações novas`">+{{ count(inf) }}</span>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.panel { background: var(--white); border-radius: var(--radius); padding: 20px; display: flex; flex-direction: column; gap: 14px; }
.head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.total { font-size: 13px; font-weight: 600; color: var(--red-dark); }
.list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 12px; }
.list li { display: flex; align-items: center; gap: 12px; }
.avatar { flex: 0 0 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: var(--white); font-weight: 700; font-size: 14px; object-fit: cover; }
.info { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.name { font-weight: 700; font-size: 14px; }
.stats { font-size: 12px; color: var(--muted-2); }
.today { font-size: 12px; font-weight: 700; color: var(--red-deep); background: var(--red-soft); padding: 4px 8px; border-radius: 6px; }
</style>
