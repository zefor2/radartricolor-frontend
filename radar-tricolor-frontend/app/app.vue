<script setup lang="ts">
useHead({
  titleTemplate: (t) => (t ? `${t} · Radar Tricolor` : 'Radar Tricolor: tudo sobre o São Paulo FC hoje'),
})
</script>

<template>
  <NuxtPwaManifest />
  <AppHeader />
  <NuxtPage />
  <AppFooter />
</template>
