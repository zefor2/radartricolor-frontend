<script setup lang="ts">
import type { FeedFilter, FeedPage } from '~/types/api'

const props = withDefaults(defineProps<{ initial: FeedPage; title?: string; q?: string }>(), {
  title: 'Tudo sobre o Tricolor hoje',
  q: undefined,
})

const api = useRadarApi()

const TABS: { id: FeedFilter; label: string }[] = [
  { id: 'ALL', label: 'Tudo' },
  { id: 'NEWS', label: 'Notícias' },
  { id: 'VIDEO', label: 'Vídeos' },
  { id: 'INFLUENCER', label: 'Influenciadores' },
]

const filter = ref<FeedFilter>('ALL')
const items = ref(props.initial.items)
const nextCursor = ref(props.initial.nextCursor)
const loading = ref(false)
const error = ref<string | null>(null)

watch(
  () => props.initial,
  (p) => {
    filter.value = 'ALL'
    items.value = p.items
    nextCursor.value = p.nextCursor
  },
)

async function load(reset: boolean) {
  loading.value = true
  error.value = null
  try {
    const page = await api.feed({ filter: filter.value, cursor: reset ? null : nextCursor.value, q: props.q })
    items.value = reset ? page.items : [...items.value, ...page.items]
    nextCursor.value = page.nextCursor
  } catch {
    error.value = 'Não foi possível carregar o feed. Tente de novo.'
  } finally {
    loading.value = false
  }
}

function pick(id: FeedFilter) {
  if (id === filter.value) return
  filter.value = id
  load(true)
}

/** Setas esquerda/direita entre as abas (padrão WAI-ARIA de tablist). */
function onKey(e: KeyboardEvent, index: number) {
  const delta = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
  if (!delta) return
  const next = TABS[(index + delta + TABS.length) % TABS.length]!
  pick(next.id)
  nextTick(() => document.getElementById(`tab-${next.id}`)?.focus())
}
</script>

<template>
  <section id="feed" aria-labelledby="feed-titulo" class="feed">
    <div class="head">
      <h2 id="feed-titulo" class="display h-section">{{ title }}</h2>
      <div role="tablist" aria-label="Filtrar feed" class="tabs">
        <button
          v-for="(t, i) in TABS"
          :id="`tab-${t.id}`"
          :key="t.id"
          role="tab"
          type="button"
          :aria-selected="filter === t.id"
          :tabindex="filter === t.id ? 0 : -1"
          aria-controls="feed-lista"
          @click="pick(t.id)"
          @keydown="onKey($event, i)"
        >
          {{ t.label }}
        </button>
      </div>
    </div>
    <div id="feed-lista" role="tabpanel" :aria-labelledby="`tab-${filter}`" :aria-busy="loading" class="list">
      <FeedItemCard v-for="item in items" :key="item.id" :item="item" />
      <p v-if="!items.length && !loading" class="empty">Nada por aqui ainda.</p>
    </div>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <button v-if="nextCursor" type="button" class="btn btn-outline more" :disabled="loading" @click="load(false)">
      {{ loading ? 'Carregando…' : 'Carregar mais' }}
    </button>
  </section>
</template>

<style scoped>
.feed { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
.head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
.tabs { display: flex; flex-wrap: wrap; gap: 6px; background: var(--white); padding: 4px; border-radius: 10px; }
.tabs button { height: 40px; padding: 0 14px; border: 0; border-radius: 8px; font-size: 14px; font-weight: 600; background: transparent; color: var(--ink); }
.tabs button[aria-selected='true'] { background: var(--black); color: var(--white); }
.list { display: flex; flex-direction: column; gap: 12px; }
.list[aria-busy='true'] { opacity: 0.6; }
.more { align-self: center; }
.empty, .error { margin: 0; font-size: 14px; color: var(--muted); }
.error { color: var(--red-deep); }
@media (max-width: 560px) {
  .tabs { flex-wrap: nowrap; overflow-x: auto; max-width: 100%; }
  .tabs button { flex: 0 0 auto; }
}
</style>
