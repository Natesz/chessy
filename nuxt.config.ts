export default defineNuxtConfig({
  ssr: false,
  srcDir: 'app/',
  compatibilityDate: '2024-11-01',
  future: {
    compatibilityVersion: 4,
  },
  devtools: { enabled: true },
  modules: ['@nuxtjs/tailwindcss'],
  typescript: {
    strict: true,
  },
  runtimeConfig: {
    // szobatakarítás-kapu: NUXT_NTFY_TOPIC (titkos csatornanév), NUXT_NTFY_TOKEN (nem kötelező)
    ntfyTopic: '',
    ntfyToken: '',
    public: {
      supabaseUrl: process.env.SUPABASE_URL ?? '',
      supabaseAnonKey: process.env.SUPABASE_ANON_KEY ?? '',
    },
  },
  vite: {
    optimizeDeps: {
      exclude: ['stockfish'],
    },
    vue: {
      template: {
        compilerOptions: {
          isCustomElement: (tag: string) => tag === 'twisty-player',
        },
      },
    },
  },
})
