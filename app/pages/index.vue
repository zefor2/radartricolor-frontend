<script setup lang="ts">
const api = useRadarApi()

// Tudo em paralelo; no SSR a página já sai completa (bom para SEO e para o primeiro paint).
const { data, error } = await useAsyncData('home', async () => {
  const [status, home, feed, influencers, comments, videos] = await Promise.all([
    api.status().catch(() => null),
    api.home(),
    api.feed({ filter: 'ALL' }),
    api.influencers(),
    api.topComments(),
    api.topVideos(),
  ])
  return { status, home, feed, influencers, comments, videos }
})

const sample = api.usesMocks('status', 'home', 'feed', 'influencers', 'comments', 'videos')

const topInfluencers = computed(() =>
  [...(data.value?.influencers ?? [])]
    .sort((a, b) => {
      const n = (i: typeof a) => i.last24h.videos + i.last24h.lives + i.last24h.posts
      return n(b) - n(a)
    })
    .slice(0, 5),
)

const site = useRuntimeConfig().public.siteUrl
useSeoMeta({
  ogTitle: 'Radar Tricolor: tudo sobre o São Paulo FC hoje',
  ogDescription: () =>
    data.value?.home.headline?.title ?? 'Notícias, vídeos e influenciadores do São Paulo FC num lugar só.',
  ogType: 'website',
  ogUrl: site,
  ogLocale: 'pt_BR',
  twitterCard: 'summary_large_image',
})
useHead({ link: [{ rel: 'canonical', href: site }] })
</script>

<template>
  <main id="topo" class="container page">
    <p v-if="error || !data" class="fail" role="alert">
      Não conseguimos carregar as notícias agora. Tente de novo em alguns minutos.
    </p>
    <template v-else>
      <StatusBar :status="data.status" :sample="sample" />

      <section aria-label="Destaques" class="highlights">
        <HeadlineCard v-if="data.home.headline" :headline="data.home.headline" />
        <DaySummary :summary="data.home" />
      </section>

      <div class="columns">
        <FeedSection :initial="data.feed" class="main-col" />
        <aside class="side-col" aria-label="Influenciadores e comentários">
          <InfluencersPanel :influencers="topInfluencers" :total="data.influencers.length" />
          <CommentsPanel :comments="data.comments" />
        </aside>
      </div>

      <VideosSection :videos="data.videos" />
    </template>
  </main>
</template>

<style scoped>
.page { display: flex; flex-direction: column; gap: 32px; padding-top: 24px; }
.highlights { display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 20px; }
.columns { display: flex; flex-wrap: wrap; gap: 28px; align-items: flex-start; }
.main-col { flex: 999 1 560px; }
.side-col { flex: 1 1 320px; min-width: 0; display: flex; flex-direction: column; gap: 20px; }
.fail { background: var(--white); border-radius: var(--radius); padding: 24px; margin: 0; }
@media (max-width: 760px) {
  .highlights { grid-template-columns: 1fr; }
}
</style>
