<script setup lang="ts">
definePageMeta({ layout: 'default' })

const { t } = useI18n()
const router = useRouter()
const { isAuthenticated } = useAppPreferences()

// ---------------------------------------------------------------
// Features and stats for the home page
// ---------------------------------------------------------------
const features = computed(() => [
    {
        icon: 'shield',
        title: t('home.features.secure.title'),
        description: t('home.features.secure.description'),
    },
    {
        icon: 'globe',
        title: t('home.features.multilingual.title'),
        description: t('home.features.multilingual.description'),
    },
    {
        icon: 'palette',
        title: t('home.features.theming.title'),
        description: t('home.features.theming.description'),
    },
    {
        icon: 'bolt',
        title: t('home.features.realtime.title'),
        description: t('home.features.realtime.description'),
    },
    {
        icon: 'device',
        title: t('home.features.responsive.title'),
        description: t('home.features.responsive.description'),
    },
    {
        icon: 'cog',
        title: t('home.features.customizable.title'),
        description: t('home.features.customizable.description'),
    },
])

// ---------------------------------------------------------------
// Stats for the home page
// ---------------------------------------------------------------
const stats = computed(() => [
    { value: '10K+', label: t('home.stats.users') },
    { value: '99.9%', label: t('home.stats.uptime') },
    { value: '24/7', label: t('home.stats.support') },
    { value: '5★', label: t('home.stats.rating') },
])

// ---------------------------------------------------------------
// CTA button target and label based on authentication state
// ---------------------------------------------------------------
const ctaTarget = computed(() => (isAuthenticated.value ? '/dashboard' : '/login'))
const ctaLabel = computed(() =>
    isAuthenticated.value ? t('home.hero.ctaDashboard') : t('home.hero.ctaStart')
)
</script>

<template>
    <div>
        <!-- ============================================================ -->
        <!-- Hero                                                         -->
        <!-- ============================================================ -->
        <section class="relative overflow-hidden bg-gradient-to-b from-primary-50/50
             to-white px-4 py-20 sm:px-6 sm:py-28 lg:px-8
             dark:from-primary-950/20 dark:to-gray-950">
            <!-- Background decoration -->
            <div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                <div class="absolute -top-40 start-1/2 h-[600px] w-[600px] -translate-x-1/2
                 rounded-full bg-primary-500/10 blur-3xl
                 dark:bg-primary-500/5" />
            </div>

            <div class="relative mx-auto max-w-4xl text-center">
                <!-- Badge -->
                <span class="inline-flex items-center gap-1.5 rounded-full border
                 border-primary-200 bg-white px-3 py-1 text-xs font-medium
                 text-primary-700 shadow-sm
                 dark:border-primary-800 dark:bg-gray-900 dark:text-primary-300">
                    <span class="h-1.5 w-1.5 rounded-full bg-primary-500" />
                    {{ t('home.hero.badge') }}
                </span>

                <!-- Title -->
                <h1 class="mt-6 text-4xl font-extrabold tracking-tight text-gray-900
                 sm:text-5xl lg:text-6xl dark:text-white">
                    {{ t('home.hero.title') }}
                    <span class="block text-primary-600 dark:text-primary-400">
                        {{ t('home.hero.titleAccent') }}
                    </span>
                </h1>

                <!-- Subtitle -->
                <p class="mx-auto mt-6 max-w-2xl text-lg leading-8 text-gray-600
                 dark:text-gray-400">
                    {{ t('home.hero.subtitle') }}
                </p>

                <!-- CTA buttons -->
                <div class="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
                    <NuxtLink :to="ctaTarget" class="inline-flex w-full items-center justify-center rounded-lg
                   bg-primary-600 px-6 py-3 text-base font-semibold text-white
                   shadow-sm transition-colors hover:bg-primary-700
                   focus:outline-none focus-visible:ring-2
                   focus-visible:ring-primary-500 focus-visible:ring-offset-2
                   dark:focus-visible:ring-offset-gray-950 sm:w-auto">
                        {{ ctaLabel }}
                        <svg class="ms-2 h-4 w-4 rtl:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                            stroke-width="2" aria-hidden="true">
                            <path d="M5 12h14M12 5l7 7-7 7" stroke-linecap="round" stroke-linejoin="round" />
                        </svg>
                    </NuxtLink>

                    <NuxtLink to="/about" class="inline-flex w-full items-center justify-center rounded-lg
                   border border-gray-300 bg-white px-6 py-3 text-base
                   font-semibold text-gray-700 transition-colors
                   hover:bg-gray-50
                   dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200
                   dark:hover:bg-gray-800 sm:w-auto">
                        {{ t('home.hero.ctaLearnMore') }}
                    </NuxtLink>
                </div>
            </div>
        </section>

        <!-- ============================================================ -->
        <!-- Features                                                     -->
        <!-- ============================================================ -->
        <section class="px-4 py-20 sm:px-6 lg:px-8">
            <div class="mx-auto max-w-7xl">
                <!-- Section header -->
                <div class="mx-auto max-w-2xl text-center">
                    <h2 class="text-3xl font-bold tracking-tight text-gray-900
                   sm:text-4xl dark:text-white">
                        {{ t('home.features.title') }}
                    </h2>
                    <p class="mt-4 text-lg text-gray-600 dark:text-gray-400">
                        {{ t('home.features.subtitle') }}
                    </p>
                </div>

                <!-- Feature grid -->
                <div class="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    <div v-for="feature in features" :key="feature.title" class="group rounded-2xl border border-gray-200 bg-white p-6
                   transition-all hover:border-primary-300 hover:shadow-md
                   dark:border-gray-800 dark:bg-gray-900
                   dark:hover:border-primary-700">
                        <!-- Icon -->
                        <div class="mb-4 inline-flex h-11 w-11 items-center justify-center
                     rounded-xl bg-primary-100 text-primary-600
                     transition-colors group-hover:bg-primary-600 group-hover:text-white
                     dark:bg-primary-900/40 dark:text-primary-400
                     dark:group-hover:bg-primary-600 dark:group-hover:text-white">
                            <!-- Shield -->
                            <svg v-if="feature.icon === 'shield'" class="h-5 w-5" viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" stroke-width="2" aria-hidden="true">
                                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke-linecap="round"
                                    stroke-linejoin="round" />
                            </svg>
                            <!-- Globe -->
                            <svg v-else-if="feature.icon === 'globe'" class="h-5 w-5" viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" stroke-width="2" aria-hidden="true">
                                <circle cx="12" cy="12" r="10" />
                                <path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" />
                            </svg>
                            <!-- Palette -->
                            <svg v-else-if="feature.icon === 'palette'" class="h-5 w-5" viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" stroke-width="2" aria-hidden="true">
                                <circle cx="12" cy="12" r="10" />
                                <circle cx="8" cy="10" r="1" fill="currentColor" />
                                <circle cx="12" cy="8" r="1" fill="currentColor" />
                                <circle cx="16" cy="10" r="1" fill="currentColor" />
                            </svg>
                            <!-- Bolt -->
                            <svg v-else-if="feature.icon === 'bolt'" class="h-5 w-5" viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" stroke-width="2" aria-hidden="true">
                                <path d="M13 2L3 14h8l-1 8 10-12h-8l1-8z" stroke-linecap="round"
                                    stroke-linejoin="round" />
                            </svg>
                            <!-- Device -->
                            <svg v-else-if="feature.icon === 'device'" class="h-5 w-5" viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" stroke-width="2" aria-hidden="true">
                                <rect x="2" y="3" width="20" height="14" rx="2" />
                                <path d="M8 21h8M12 17v4" stroke-linecap="round" />
                            </svg>
                            <!-- Cog -->
                            <svg v-else class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                stroke-width="2" aria-hidden="true">
                                <circle cx="12" cy="12" r="3" />
                                <path
                                    d="M12 1v6m0 6v6M4.22 4.22l4.24 4.24m5.08 5.08l4.24 4.24M1 12h6m6 0h6M4.22 19.78l4.24-4.24m5.08-5.08l4.24-4.24" />
                            </svg>
                        </div>

                        <!-- Text -->
                        <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
                            {{ feature.title }}
                        </h3>
                        <p class="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-400">
                            {{ feature.description }}
                        </p>
                    </div>
                </div>
            </div>
        </section>

        <!-- ============================================================ -->
        <!-- Stats                                                        -->
        <!-- ============================================================ -->
        <section class="border-y border-gray-200 bg-gray-50 px-4 py-16
                    dark:border-gray-800 dark:bg-gray-900/50 sm:px-6 lg:px-8">
            <div class="mx-auto max-w-7xl">
                <div class="grid grid-cols-2 gap-8 sm:grid-cols-4">
                    <div v-for="stat in stats" :key="stat.label" class="text-center">
                        <p class="text-3xl font-extrabold text-primary-600 sm:text-4xl dark:text-primary-400">
                            {{ stat.value }}
                        </p>
                        <p class="mt-1 text-sm font-medium text-gray-600 dark:text-gray-400">
                            {{ stat.label }}
                        </p>
                    </div>
                </div>
            </div>
        </section>

        <!-- ============================================================ -->
        <!-- Final CTA                                                    -->
        <!-- ============================================================ -->
        <section class="px-4 py-20 sm:px-6 lg:px-8">
            <div class="mx-auto max-w-4xl rounded-3xl bg-gradient-to-br
               from-primary-600 to-primary-800 px-6 py-16 text-center
               shadow-xl sm:px-12">
                <h2 class="text-3xl font-bold text-white sm:text-4xl">
                    {{ t('home.cta.title') }}
                </h2>
                <p class="mx-auto mt-4 max-w-xl text-lg text-primary-100">
                    {{ t('home.cta.subtitle') }}
                </p>
                <div class="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                    <NuxtLink :to="ctaTarget" class="inline-flex w-full items-center justify-center rounded-lg
                   bg-white px-6 py-3 text-base font-semibold text-primary-700
                   shadow-sm transition-colors hover:bg-primary-50
                   sm:w-auto">
                        {{ ctaLabel }}
                    </NuxtLink>
                </div>
            </div>
        </section>
    </div>
</template>
