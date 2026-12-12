<script setup lang="ts">
import type { HomeSummary } from '~/types/api'

const props = defineProps<{ summary: HomeSummary }>()

const kickoff = computed(() => {
  const m = props.summary.nextMatch
  if (!m) return null
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: TIME_ZONE, weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
  }).format(new Date(m.kickoffAt))
})
</script>

<template>
  <aside aria-labelledby="resumo-titulo" class="panel">
    <h2 id="resumo-titulo" class="display h-panel">Resumo das últimas 24 h</h2>
    <dl class="stats">
      <div><dt>notícias</dt><dd class="display">{{ compactNumber(summary.last24h.news) }}</dd></div>
      <div><dt>vídeos novos</dt><dd class="display">{{ compactNumber(summary.last24h.videos) }}</dd></div>
      <div><dt>comentários</dt><dd class="display">{{ compactNumber(summary.last24h.comments) }}</dd></div>
    </dl>
    <div class="block">
      <span class="eyebrow">Próximo jogo</span>
      <template v-if="summary.nextMatch">
        <span class="display match">São Paulo × {{ summary.nextMatch.opponent }}</span>
        <span class="small">{{ kickoff }} · {{ summary.nextMatch.venue }} · {{ summary.nextMatch.competition }}</span>
      </template>
      <span v-else class="small">Calendário ainda não carregado.</span>
    </div>
    <div v-if="summary.trendingTopics.length" class="block">
      <span class="eyebrow">Assuntos em alta</span>
      <ul class="topics">
        <li v-for="t in summary.trendingTopics" :key="t">
          <NuxtLink :to="{ path: '/busca', query: { q: t } }">#{{ t }}</NuxtLink>
        </li>
      </ul>
    </div>
  </aside>
</template>

<style scoped>
.panel { background: var(--white); border-radius: var(--radius); padding: 24px; display: flex; flex-direction: column; gap: 18px; }
.stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin: 0; }
.stats div { background: var(--paper); border-radius: 10px; padding: 12px; display: flex; flex-direction: column-reverse; }
.stats dd { margin: 0; font-size: 34px; color: var(--red-dark); line-height: 1.1; }
.stats dt { font-size: 12px; color: var(--muted); }
.block { border-top: 1px solid var(--line); padding-top: 16px; display: flex; flex-direction: column; gap: 6px; }
.match { font-size: 28px; font-weight: 700; }
.small { font-size: 14px; color: var(--muted); }
.topics { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 8px; }
.topics a { display: inline-block; font-size: 13px; font-weight: 600; padding: 6px 10px; border-radius: 999px; background: var(--red-soft); color: var(--red-deep); }
.topics a:hover { background: var(--red-deep); color: var(--white); }
</style>
