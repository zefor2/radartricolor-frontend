// Repassa /api/v1/** para o api-app. O navegador fala só com o próprio domínio (sem CORS) e o
// service worker consegue guardar as respostas para uso offline.
export default defineEventHandler((event) => {
  const { apiBase } = useRuntimeConfig(event).public
  if (!apiBase) {
    throw createError({ statusCode: 503, statusMessage: 'NUXT_PUBLIC_API_BASE não configurado' })
  }
  const target = new URL(event.path, apiBase)
  return proxyRequest(event, target.toString())
})
