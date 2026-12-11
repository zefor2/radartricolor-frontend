<script setup lang="ts">
import type { VideoDetail } from '~/types/api'

defineProps<{ video: VideoDetail; loading?: boolean }>()
defineEmits<{ close: [] }>()
</script>

<template>
  <article aria-labelledby="video-detalhe-titulo" class="detail" :aria-busy="loading">
    <div class="main">
      <span class="eyebrow red">Detalhe do vídeo</span>
      <h3 id="video-detalhe-titulo" class="display title">{{ video.title }}</h3>
      <span class="meta">
        {{ video.channel }} · {{ compactNumber(video.views) }} visualizações · {{ compactNumber(video.likes) }} curtidas ·
        {{ compactNumber(video.commentCount) }} comentários
      </span>
      <p class="summary">{{ video.summary ?? 'Resumo ainda não disponível para este vídeo.' }}</p>
      <div class="actions">
        <a :href="video.url" target="_blank" rel="noopener" class="btn btn-primary">Assistir no YouTube</a>
        <button type="button" class="btn btn-outline" @click="$emit('close')">Fechar</button>
      </div>
    </div>
    <div class="side">
      <span class="eyebrow">Comentários mais curtidos</span>
      <div v-for="c in video.topComments" :key="c.id" class="comment">
        <span class="text">{{ c.text }}</span>
        <span class="by">{{ c.author }} · {{ compactNumber(c.likeCount) }} curtidas</span>
      </div>
      <p v-if="!video.topComments.length" class="by">Nenhum comentário coletado.</p>
    </div>
  </article>
</template>

<style scoped>
.detail { background: var(--white); border-radius: var(--radius); padding: 24px; display: flex; flex-wrap: wrap; gap: 24px; border-top: 6px solid var(--red); scroll-margin-top: 90px; }
.main { flex: 1 1 420px; min-width: 0; display: flex; flex-direction: column; gap: 12px; }
.side { flex: 1 1 320px; min-width: 0; display: flex; flex-direction: column; gap: 10px; }
.red { color: var(--red-deep); }
.title { font-size: 30px; line-height: 1.05; }
.meta { font-size: 14px; color: var(--muted); }
.summary { margin: 0; font-size: 15px; line-height: 1.6; }
.actions { display: flex; flex-wrap: wrap; gap: 10px; }
.comment { background: var(--paper); border-radius: 10px; padding: 12px; display: flex; flex-direction: column; gap: 4px; }
.text { font-size: 14px; line-height: 1.5; }
.by { font-size: 12px; color: var(--muted-2); margin: 0; }
</style>
