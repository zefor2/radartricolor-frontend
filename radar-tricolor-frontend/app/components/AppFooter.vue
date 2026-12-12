<template>
  <footer class="footer">
    <div class="stripes" aria-hidden="true"><span /><span /><span /></div>
    <div class="container inner">
      <span>Radar Tricolor · radartricolor.com.br · Agregador independente de torcedor. Sem vínculo oficial com o clube.</span>
      <span>Fontes: portais esportivos (RSS), Google News, YouTube e Bluesky · Coleta diária às 06:00 (Brasília) · <NuxtLink to="/sobre">Sobre</NuxtLink></span>
    </div>
  </footer>
</template>

<style scoped>
.footer { background: var(--black); color: #bdbdbd; margin-top: 48px; }
.inner { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; padding-top: 24px; padding-bottom: 24px; font-size: 13px; line-height: 1.6; }
.inner a { color: var(--white); text-decoration: underline; }
</style>
