<script setup lang="ts">
import type { VideoCard } from '~/types/api'

const props = defineProps<{ videos: VideoCard[] }>()

// O vídeo aberto fica na URL (?video=1002): o link pode ser compartilhado e o detalhe sai no SSR.
const route = useRoute()
const router = useRouter()
const api = useRadarApi()

const selectedId = computed(() => {
  const v = Number(route.query.video)
  return Number.isInteger(v) && props.videos.some((x) => x.id === v) ? v : null
})

const { data: detail, status } = await useAsyncData(
  'video-detail',
  () => (selectedId.value ? api.video(selectedId.value) : Promise.resolve(null)),
  { watch: [selectedId] },
)

function open(id: number) {
  router.replace({ query: { ...route.query, video: String(id) }, hash: '#video-detalhe' })
}
function close() {
  const { video: _v, ...rest } = route.query
  router.replace({ query: rest, hash: '#videos' })
}
</script>

<template>
  <section id="videos" aria-labelledby="videos-titulo" class="videos">
    <div class="head">
      <h2 id="videos-titulo" class="display h-section">Vídeos mais vistos de ontem</h2>
      <span class="hint">Escolha um vídeo para ver o resumo e os comentários</span>
    </div>
    <div class="grid">
      <button
        v-for="v in videos"
        :key="v.id"
        type="button"
        class="vcard card"
        :class="{ on: selectedId === v.id }"
        :aria-pressed="selectedId === v.id"
        @click="open(v.id)"
      >
        <span class="thumb">
          <img v-if="v.thumbnailUrl" :src="v.thumbnailUrl" alt="" loading="lazy">
          <svg width="44" height="44" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="11" fill="#D2101E" /><path d="M10 8l6 4-6 4z" fill="#FFFFFF" />
          </svg>
          <span v-if="v.durationSeconds" class="dur">{{ duration(v.durationSeconds) }}</span>
        </span>
        <span class="vtitle">{{ v.title }}</span>
        <span class="vmeta">{{ v.channel }} · {{ compactNumber(v.views) }} visualizações</span>
      </button>
    </div>
    <VideoDetailPanel v-if="detail" id="video-detalhe" :video="detail" :loading="status === 'pending'" @close="close" />
  </section>
</template>

<style scoped>
.videos { display: flex; flex-direction: column; gap: 16px; scroll-margin-top: 90px; }
.head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.hint { font-size: 13px; color: var(--muted); }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px; }
.vcard { text-align: left; border: 0; background: var(--white); border-radius: 12px; padding: 10px; display: flex; flex-direction: column; gap: 8px; color: var(--ink); }
.vcard.on { outline: 3px solid var(--red); }
.thumb { position: relative; aspect-ratio: 16 / 9; background: #1b1b1b; border-radius: 10px; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.thumb img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.thumb svg { position: relative; }
.dur { position: absolute; right: 8px; bottom: 8px; background: rgb(0 0 0 / 80%); color: var(--white); font-size: 12px; font-weight: 600; padding: 2px 6px; border-radius: 4px; }
.vtitle { font-weight: 700; font-size: 15px; line-height: 1.35; }
.vmeta { font-size: 12px; color: var(--muted-2); }
</style>
