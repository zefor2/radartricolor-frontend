// Radar Tricolor: frontend Nuxt 4 (SSR + PWA).
// A home é renderizada no servidor e cacheada (stale-while-revalidate): o conteúdo só muda
// uma vez por dia, depois da coleta das 06:00 de Brasília.
export default defineNuxtConfig({
  compatibilityDate: '2026-11-30',
  modules: ['@vite-pwa/nuxt'],
  css: ['~/assets/css/main.css'],
  devtools: { enabled: false },

  runtimeConfig: {
    public: {
      // URL do api-app (ex.: https://api.radartricolor.com.br). Vazio = só dados de exemplo.
      // Sobrescreva com NUXT_PUBLIC_API_BASE.
      apiBase: '',
      siteUrl: 'https://radartricolor.com.br',
    },
  },

  routeRules: {
    // 15 min de cache no servidor; a página continua servindo a versão antiga enquanto revalida.
    '/': { swr: 900 },
    '/busca': { swr: 300 },
    '/sobre': { prerender: true },
  },

  app: {
    head: {
      htmlAttrs: { lang: 'pt-BR' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#111111' },
        {
          name: 'description',
          content:
            'Notícias, vídeos e influenciadores do São Paulo FC num lugar só. Atualizado todo dia às 06:00 (Brasília).',
        },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon-180x180.png' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Inter:wght@400;500;600;700&display=swap',
        },
      ],
    },
  },

  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'Radar Tricolor',
      short_name: 'Radar Tricolor',
      description: 'Tudo sobre o São Paulo FC hoje: notícias, vídeos e influenciadores.',
      lang: 'pt-BR',
      theme_color: '#111111',
      background_color: '#F4F2EF',
      display: 'standalone',
      start_url: '/',
      icons: [
        { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
        { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
        { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
        { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    generateSW: {
      // SSR: não há index.html estático para usar como fallback de navegação.
      navigateFallback: null,
      globPatterns: ['**/*.{js,css,svg,png,ico,woff2}'],
      runtimeCaching: [
        {
          // Páginas: rede primeiro, cache se estiver offline (mostra a edição do dia já vista).
          urlPattern: ({ request }) => request.mode === 'navigate',
          handler: 'NetworkFirst',
          options: { cacheName: 'paginas', networkTimeoutSeconds: 4, expiration: { maxEntries: 20, maxAgeSeconds: 2 * 24 * 3600 } },
        },
        {
          urlPattern: ({ url }) => url.pathname.startsWith('/api/v1/'),
          handler: 'NetworkFirst',
          options: { cacheName: 'api', networkTimeoutSeconds: 4, expiration: { maxEntries: 60, maxAgeSeconds: 2 * 24 * 3600 } },
        },
        {
          urlPattern: ({ url }) => url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com',
          handler: 'CacheFirst',
          options: { cacheName: 'fontes', expiration: { maxEntries: 20, maxAgeSeconds: 365 * 24 * 3600 } },
        },
        {
          urlPattern: ({ url }) => url.hostname.endsWith('ytimg.com'),
          handler: 'StaleWhileRevalidate',
          options: { cacheName: 'thumbs', expiration: { maxEntries: 120, maxAgeSeconds: 7 * 24 * 3600 } },
        },
      ],
    },
    client: { installPrompt: true },
    devOptions: { enabled: false },
  },

  typescript: { strict: true },
})
