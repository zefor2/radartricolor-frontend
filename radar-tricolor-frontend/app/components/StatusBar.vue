<script setup lang="ts">
import type { StatusResponse } from '~/types/api'

const props = defineProps<{ status: StatusResponse | null; sample: boolean }>()

const label = computed(() => {
  const at = props.status?.updatedAt
  if (!at) return 'Ainda não houve coleta'
  return `Atualizado ${updatedLabel(at)} (Brasília)`
})
const partial = computed(() => props.status?.lastRunStatus === 'PARTIAL')
</script>

<template>
  <div class="status" role="status">
    <span class="when"><span class="dot" :class="{ warn: partial || !status?.updatedAt }" aria-hidden="true" />{{ label }}</span>
    <span v-if="partial">Algumas fontes não responderam na última coleta</span>
    <span>Próxima coleta: amanhã às 06:00</span>
    <span v-if="sample" class="sample">Dados de exemplo</span>
  </div>
</template>

<style scoped>
.status { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 24px; font-size: 13px; color: var(--muted); }
.when { display: inline-flex; align-items: center; gap: 8px; }
.dot { width: 8px; height: 8px; border-radius: 50%; background: var(--ok); }
.dot.warn { background: #c77700; }
.sample { margin-left: auto; font-weight: 600; color: var(--red-deep); }
</style>
