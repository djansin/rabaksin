// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  runtimeConfig: {
    public: {
      apiBase: process.env.API_BASE_URL || 'http://localhost:9000',
    },
  },
  modules: [
    '@nuxtjs/i18n',
    '@nuxtjs/color-mode',
    '@vueuse/nuxt/module'
  ],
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
    langDir: 'locales',             // Specify the directory for locale files
    defaultLocale: 'fa',            // Set the default locale to Persian (Farsi)
    strategy: 'no_prefix',          // Use no prefix strategy for URLs
    legacy: false,                  // Disable legacy mode for Vue I18n
    detectBrowserLanguage: {
      useCookie: true,              // Enable browser language detection
      cookieKey: 'i18n_redirected', // Cookie key to store the detected language
    },
    locales: [
      {
        code: 'fa',         // Language code for Persian (Farsi)
        language: 'fa-IR',  // Language tag for Persian (Farsi)
        name: 'فارسی',      // Display name for Persian (Farsi)
        file: 'fa-IR.json', // Specify the corresponding JSON file for Persian (Farsi)
        dir: 'rtl'          // Set the text direction to right-to-left for Persian (Farsi)
      },
      {
        code: 'en',         // Language code for English
        language: 'en-US',  // Language tag for English
        name: 'English',    // Display name for English
        file: 'en-US.json', // Specify the corresponding JSON file for English
        dir: 'ltr'          // Set the text direction to left-to-right for English
      },
    ],
  },
  colorMode: {
    preference: 'system', // Default value of $color-mode CSS variable
    fallback: 'light',    // Fallback value if not system preference found
    classSuffix: '',      // Suffix for the class applied to the body element
  }
})
