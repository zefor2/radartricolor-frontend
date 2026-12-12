<script setup lang="ts">
import type { CommentView } from '~/types/api'

defineProps<{ comments: CommentView[] }>()
</script>

<template>
  <section id="comentarios" aria-labelledby="com-titulo" class="panel">
    <h2 id="com-titulo" class="display h-panel">O que a torcida está dizendo</h2>
    <figure v-for="c in comments" :key="c.id">
      <blockquote>“{{ c.text }}”</blockquote>
      <figcaption>{{ c.author }} · em {{ c.where }} · {{ compactNumber(c.likeCount) }} curtidas</figcaption>
    </figure>
    <p v-if="!comments.length" class="empty">Sem comentários coletados hoje.</p>
  </section>
</template>

<style scoped>
.panel { background: var(--black); color: var(--white); border-radius: var(--radius); padding: 20px; display: flex; flex-direction: column; gap: 14px; }
figure { margin: 0; background: #1f1f1f; border-radius: 10px; padding: 14px; display: flex; flex-direction: column; gap: 8px; }
blockquote { margin: 0; font-size: 14px; line-height: 1.5; }
figcaption, .empty { font-size: 12px; color: #bdbdbd; margin: 0; }
</style>
