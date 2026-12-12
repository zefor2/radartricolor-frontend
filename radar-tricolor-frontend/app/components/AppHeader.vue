<script setup lang="ts">
const route = useRoute()
const q = ref(typeof route.query.q === 'string' ? route.query.q : '')

function search() {
  const term = q.value.trim()
  if (term) navigateTo({ path: '/busca', query: { q: term } })
}
</script>

<template>
  <header class="header">
    <div class="container bar">
      <NuxtLink to="/" class="brand" aria-label="Radar Tricolor, página inicial">
        <span class="flag" aria-hidden="true"><span /><span /><span /></span>
        <span class="display wordmark">Radar <span>Tricolor</span></span>
      </NuxtLink>
      <nav aria-label="Seções" class="nav">
        <NuxtLink to="/#feed">Notícias</NuxtLink>
        <NuxtLink to="/#videos">Vídeos</NuxtLink>
        <NuxtLink to="/#influenciadores">Influenciadores</NuxtLink>
        <NuxtLink to="/#comentarios">Comentários</NuxtLink>
      </nav>
      <form role="search" class="search" @submit.prevent="search">
        <label for="busca" class="sr-only">Buscar</label>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#BDBDBD" stroke-width="2" aria-hidden="true">
          <circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" />
        </svg>
        <input id="busca" v-model="q" type="search" name="q" placeholder="Buscar notícias, vídeos, canais" autocomplete="off">
      </form>
    </div>
    <div class="stripes" aria-hidden="true"><span /><span /><span /></div>
  </header>
</template>

<style scoped>
.header { background: var(--black); color: var(--white); position: sticky; top: 0; z-index: 10; }
.bar { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; padding-top: 12px; padding-bottom: 12px; }
.brand { display: flex; align-items: center; gap: 10px; color: var(--white); }
.brand:hover { color: var(--white); }
.flag { display: flex; flex-direction: column; width: 26px; height: 30px; border-radius: 3px; overflow: hidden; }
.flag span { flex: 1; }
.flag span:nth-child(1) { background: var(--red); }
.flag span:nth-child(2) { background: var(--white); }
.flag span:nth-child(3) { background: #3a3a3a; }
.wordmark { font-size: 28px; letter-spacing: 0.5px; }
.wordmark span { color: var(--red-on-dark); }
.nav { display: flex; flex-wrap: wrap; gap: 4px; flex: 1 1 auto; }
.nav a { color: var(--white); padding: 10px 12px; font-size: 14px; font-weight: 600; border-radius: 8px; }
.nav a:hover { background: #262626; color: var(--white); }
.search { display: flex; align-items: center; gap: 8px; background: #262626; border-radius: 8px; padding: 0 12px; height: 44px; min-width: 220px; flex: 0 1 300px; }
.search input { background: transparent; border: 0; outline: none; color: var(--white); font-size: 14px; width: 100%; }
.search:focus-within { outline: 3px solid var(--red); }
@media (max-width: 720px) {
  .nav { order: 3; width: 100%; overflow-x: auto; flex-wrap: nowrap; }
  .search { flex: 1 1 100%; order: 2; }
  .header { position: static; }
}
</style>
