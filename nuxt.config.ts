// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  modules: ['@nuxtjs/i18n'],
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['@/assets/css/main.css'],
  vite: {
    plugins: [
      tailwindcss()
    ]
  },
  i18n: {
    lazy: true,                     // Enable lazy loading of locale files
    langDir: 'locales/',            // Specify the directory for locale files
    defaultLocale: 'fa',            // Set the default locale to Persian (Farsi)
    strategy: 'no_prefix',          // Use no prefix strategy for URLs
    detectBrowserLanguage: {
      useCookie: true,              // Enable browser language detection
      cookieKey: 'i18n_redirected', // Cookie key to store the detected language
    },
    locales: [
      { code: 'fa', language: 'fa-IR', name: 'فارسی', file: 'fa-IR.json' },
      { code: 'en', language: 'en-US', name: 'English', file: 'en-US.json' },
    ],
  },
})
