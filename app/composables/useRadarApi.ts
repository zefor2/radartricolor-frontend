import { createRadarApi, type RadarApi } from '~/services/radar-api'

/**
 * Cliente da API. No servidor (SSR) chama o api-app direto; no navegador chama /api/v1 do próprio
 * site, que o Nitro repassa (server/api/v1/[...path].ts).
 */
export function useRadarApi(): RadarApi {
  const { apiBase } = useRuntimeConfig().public
  const baseURL = import.meta.server ? apiBase : '/'
  return createRadarApi(apiBase, (path, query) => $fetch(path, { baseURL, query, retry: 1, timeout: 8000 }))
}
