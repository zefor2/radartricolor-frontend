<script setup lang="ts">
import type { Headline } from '~/types/api'

const props = defineProps<{ headline: Headline }>()
const sources = computed(() => props.headline.sources.map((s) => s.name).join(' · '))
</script>

<template>
  <a :href="headline.url" target="_blank" rel="noopener" class="hero card">
    <div class="bg" aria-hidden="true" />
    <div class="slash" aria-hidden="true" />
    <div class="body">
      <span class="tag">Manchete do dia</span>
      <h1 class="display title">{{ headline.title }}</h1>
      <p class="summary">
        <template v-if="headline.itemCount > 1">
          Reunido a partir de {{ headline.itemCount }} matérias de {{ headline.sourceCount }} veículos.
        </template>
        {{ headline.summary }}
      </p>
      <span class="meta">{{ sources }} · <time :datetime="headline.publishedAt">{{ relativeTime(headline.publishedAt) }}</time></span>
    </div>
  </a>
</template>

<style scoped>
.hero { grid-column: span 2; min-height: 380px; border-radius: var(--radius); overflow: hidden; background: var(--black); color: var(--white); display: flex; flex-direction: column; justify-content: flex-end; position: relative; }
.hero:hover { color: var(--white); }
.bg { position: absolute; inset: 0; background: repeating-linear-gradient(135deg, #1b1b1b 0 22px, #161616 22px 44px); }
.slash { position: absolute; top: 0; right: 0; width: 38%; height: 100%; background: var(--red); clip-path: polygon(30% 0, 100% 0, 100% 100%, 0 100%); }
.body { position: relative; padding: 32px; display: flex; flex-direction: column; gap: 12px; max-width: 640px; }
.tag { align-self: flex-start; background: var(--red); font-size: 12px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; padding: 6px 10px; border-radius: 4px; }
.title { font-size: clamp(34px, 5vw, 52px); line-height: 1; }
.summary { margin: 0; font-size: 16px; line-height: 1.5; color: #e0e0e0; }
.meta { font-size: 13px; color: #bdbdbd; }
@media (max-width: 760px) {
  .hero { grid-column: auto; min-height: 320px; }
  .slash { width: 24%; }
  .body { padding: 24px; }
}
</style>
