<!-- app/components/AppFooter.vue -->
<script setup lang="ts">
import { useAppPreferences } from '~/composables/useAppPreferences'

const { locale, localeOptions, changeLocale, t } = useAppPreferences()

const currentYear = new Date().getFullYear()

// Footer link columns and their respective links
const footerLinks = computed(() => [
    {
        title: t('footer.product'),
        links: [
            { label: t('footer.features'), to: '/features' },
            { label: t('footer.pricing'), to: '/pricing' },
            { label: t('footer.changelog'), to: '/changelog' },
        ],
    },
    {
        title: t('footer.company'),
        links: [
            { label: t('footer.about'), to: '/about' },
            { label: t('footer.blog'), to: '/blog' },
            { label: t('footer.contact'), to: '/contact' },
        ],
    },
    {
        title: t('footer.legal'),
        links: [
            { label: t('footer.privacy'), to: '/privacy' },
            { label: t('footer.terms'), to: '/terms' },
            { label: t('footer.cookies'), to: '/cookies' },
        ],
    },
])

// Social media links for the footer
const socialLinks = [
    {
        label: 'GitHub',
        href: 'https://github.com/djansin',
        icon: 'github',
    },
    {
        label: 'Twitter',
        href: 'https://twitter.com/djansin',
        icon: 'twitter',
    },
    {
        label: 'LinkedIn',
        href: 'https://linkedin.com/company/djansin',
        icon: 'linkedin',
    },
]
</script>

<template>
    <footer class="border-t border-gray-200 bg-white
           dark:border-gray-800 dark:bg-gray-950">
        <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <!-- ============================================================ -->
            <!-- Top: brand + link columns                                    -->
            <!-- ============================================================ -->
            <div class="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-5">
                <!-- Brand + tagline + social -->
                <div class="lg:col-span-2">
                    <AppLogo />

                    <p class="mt-4 max-w-xs text-sm leading-6 text-gray-500 dark:text-gray-400">
                        {{ t('footer.tagline') }}
                    </p>

                    <!-- Social -->
                    <div class="mt-6 flex items-center gap-2">
                        <a v-for="social in socialLinks" :key="social.icon" :href="social.href" target="_blank"
                            rel="noopener noreferrer" :aria-label="social.label" class="inline-flex h-9 w-9 items-center justify-center rounded-lg
                     text-gray-500 transition-colors
                     hover:bg-gray-100 hover:text-gray-900
                     focus:outline-none focus-visible:ring-2
                     focus-visible:ring-primary-500 focus-visible:ring-offset-2
                     dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100
                     dark:focus-visible:ring-offset-gray-950">
                            <!-- GitHub -->
                            <svg v-if="social.icon === 'github'" class="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"
                                aria-hidden="true">
                                <path
                                    d="M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.1.68-.22.68-.49 0-.24-.01-.87-.01-1.71-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.62.07-.62 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.7 0 0 .84-.27 2.75 1.05A9.36 9.36 0 0 1 12 6.84c.85 0 1.71.12 2.51.34 1.91-1.32 2.75-1.05 2.75-1.05.55 1.4.2 2.44.1 2.7.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.81-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.6.69.49A10.02 10.02 0 0 0 22 12.25C22 6.58 17.52 2 12 2z" />
                            </svg>
                            <!-- Twitter / X -->
                            <svg v-else-if="social.icon === 'twitter'" class="h-5 w-5" viewBox="0 0 24 24"
                                fill="currentColor" aria-hidden="true">
                                <path
                                    d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                            </svg>
                            <!-- LinkedIn -->
                            <svg v-else-if="social.icon === 'linkedin'" class="h-5 w-5" viewBox="0 0 24 24"
                                fill="currentColor" aria-hidden="true">
                                <path
                                    d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
                            </svg>
                        </a>
                    </div>
                </div>

                <!-- Link columns -->
                <div v-for="column in footerLinks" :key="column.title">
                    <h3 class="text-sm font-semibold text-gray-900 dark:text-gray-100">
                        {{ column.title }}
                    </h3>
                    <ul class="mt-4 space-y-2.5">
                        <li v-for="link in column.links" :key="link.to">
                            <NuxtLink :to="link.to" class="text-sm text-gray-500 transition-colors
                       hover:text-primary-600
                       dark:text-gray-400 dark:hover:text-primary-400">
                                {{ link.label }}
                            </NuxtLink>
                        </li>
                    </ul>
                </div>
            </div>

            <!-- ============================================================ -->
            <!-- Bottom: copyright + language switcher                       -->
            <!-- ============================================================ -->
            <div class="mt-12 flex flex-col items-center justify-between gap-4
               border-t border-gray-200 pt-6
               dark:border-gray-800
               sm:flex-row">
                <p class="text-xs text-gray-500 dark:text-gray-400">
                    &copy; {{ currentYear }}
                    <span class="font-semibold text-gray-700 dark:text-gray-300">
                        {{ t('app.title') }}
                    </span>.
                    {{ t('footer.rights') }}
                </p>

                <!-- Language quick-switch -->
                <div class="flex items-center gap-1.5">
                    <button v-for="loc in localeOptions" :key="loc.value" type="button" @click="changeLocale(loc.value)"
                        :class="[
                            'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                            locale === loc.value
                                ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/50 dark:text-primary-300'
                                : 'text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800',
                        ]">
                        {{ loc.label }}
                    </button>
                </div>
            </div>
        </div>
    </footer>
</template>