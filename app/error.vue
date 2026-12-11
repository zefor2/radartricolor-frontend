<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const notFound = computed(() => props.error.statusCode === 404)
useSeoMeta({ title: () => (notFound.value ? 'Página não encontrada' : 'Erro') })
</script>

<template>
  <AppHeader />
  <main class="container page">
    <h1 class="display h-section">{{ notFound ? 'Página não encontrada' : 'Algo deu errado' }}</h1>
    <p>{{ notFound ? 'O endereço não existe ou mudou.' : 'Tente de novo em alguns minutos.' }}</p>
    <button type="button" class="btn btn-outline" @click="clearError({ redirect: '/' })">Ir para a página inicial</button>
  </main>
  <AppFooter />
</template>

<style scoped>
.page { padding-top: 48px; min-height: 50vh; display: flex; flex-direction: column; gap: 16px; align-items: flex-start; }
</style>
