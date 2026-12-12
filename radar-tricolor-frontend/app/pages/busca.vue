<script setup lang="ts">
const route = useRoute()
const api = useRadarApi()
const q = computed(() => (typeof route.query.q === 'string' ? route.query.q.trim() : ''))

const { data } = await useAsyncData('busca', () => api.feed({ filter: 'ALL', q: q.value, limit: 20 }), {
  watch: [q],
})

useSeoMeta({ title: () => (q.value ? `Busca: ${q.value}` : 'Busca'), robots: 'noindex, follow' })
</script>

<template>
  <main class="container page">
    <p class="back"><NuxtLink to="/">← Voltar para a página inicial</NuxtLink></p>
    <p v-if="!q" class="empty">Digite um termo na busca acima.</p>
    <FeedSection v-else-if="data" :key="q" :initial="data" :q="q" :title="`Resultados para “${q}”`" />
  </main>
</template>

<style scoped>
.page { display: flex; flex-direction: column; gap: 16px; padding-top: 24px; }
.back { margin: 0; font-size: 14px; font-weight: 600; }
.empty { color: var(--muted); }
</style>
