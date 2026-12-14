<script setup lang="ts">
import { useAppPreferences } from '~/composables/useAppPreferences'

const {
    colorMode,
    locale,
    fontSize,
    isAuthenticated,
    user,
    themeOptions,
    fontSizeOptions,
    localeOptions,
    setTheme,
    changeLocale,
    setFontSize,
    logout,
    t,
} = useAppPreferences()

// Watch for changes in the 'open' prop to toggle body scroll
const mobileOpen = ref(false)

// Compute the appropriate icon for the current theme preference
const themeIcon = computed(() => {
    if (colorMode.preference === 'dark') return 'moon'
    if (colorMode.preference === 'light') return 'sun'
    return 'system'
})
</script>

<template>
    <header class="sticky top-0 z-50 w-full border-b border-gray-200/80
           bg-white/70 backdrop-blur-xl
           dark:border-gray-800/80 dark:bg-gray-950/70">
        <div class="mx-auto flex h-16 max-w-7xl items-center justify-between
             gap-3 px-4 sm:px-6 lg:px-8">
            <!-- ============================================================ -->
            <!-- Start: hamburger (mobile) + logo                             -->
            <!-- ============================================================ -->
            <div class="flex items-center gap-2">
                <!-- Hamburger — visible only on small screens -->
                <button type="button" @click="mobileOpen = true" :aria-label="t('nav.menu')" class="inline-flex h-9 w-9 items-center justify-center rounded-lg
                 text-gray-700 transition-colors hover:bg-gray-100
                 focus:outline-none focus-visible:ring-2
                 focus-visible:ring-primary-500 focus-visible:ring-offset-2
                 dark:text-gray-300 dark:hover:bg-gray-800
                 dark:focus-visible:ring-offset-gray-950 md:hidden">
                    <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                        aria-hidden="true">
                        <path d="M4 6h16M4 12h16M4 18h16" stroke-linecap="round" />
                    </svg>
                </button>

                <AppLogo />
            </div>

            <!-- ============================================================ -->
            <!-- End: settings cluster                                        -->
            <!-- ============================================================ -->
            <div class="flex items-center gap-1.5 sm:gap-2">
                <!-- -------------------------------------------------------- -->
                <!-- Language                                                  -->
                <!-- -------------------------------------------------------- -->
                <AppDropdown align="end">
                    <template #trigger="{ toggle }">
                        <button type="button" @click="toggle" :aria-label="t('settings.language')" class="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5
                     text-sm font-medium text-gray-700 transition-colors
                     hover:bg-gray-100
                     focus:outline-none focus-visible:ring-2
                     focus-visible:ring-primary-500 focus-visible:ring-offset-2
                     dark:text-gray-300 dark:hover:bg-gray-800
                     dark:focus-visible:ring-offset-gray-950">
                            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                                aria-hidden="true">
                                <circle cx="12" cy="12" r="10" />
                                <path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" />
                            </svg>
                            <span class="hidden sm:inline">{{ locale.toUpperCase() }}</span>
                        </button>
                    </template>

                    <template #content="{ close }">
                        <ul class="py-1" role="none">
                            <li v-for="loc in localeOptions" :key="loc.value">
                                <button type="button" role="menuitem" @click="changeLocale(loc.value); close()" :class="[
                                    'flex w-full items-center justify-between px-3 py-2 text-sm',
                                    'transition-colors',
                                    locale === loc.value
                                        ? 'bg-primary-50 font-semibold text-primary-700 dark:bg-primary-900/40 dark:text-primary-300'
                                        : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800',
                                ]">
                                    <span>{{ loc.label }}</span>
                                    <svg v-if="locale === loc.value" class="h-4 w-4" viewBox="0 0 24 24" fill="none"
                                        stroke="currentColor" stroke-width="2.5" aria-hidden="true">
                                        <path d="M5 13l4 4L19 7" stroke-linecap="round" stroke-linejoin="round" />
                                    </svg>
                                </button>
                            </li>
                        </ul>
                    </template>
                </AppDropdown>

                <!-- -------------------------------------------------------- -->
                <!-- Font size — hidden on small screens                       -->
                <!-- -------------------------------------------------------- -->
                <div class="hidden items-center gap-0.5 rounded-lg bg-gray-100 p-0.5
                 dark:bg-gray-800 sm:flex">
                    <AppIconButton v-for="opt in fontSizeOptions" :key="opt.value" :label="opt.label"
                        :active="fontSize === opt.value" @click="setFontSize(opt.value as 'sm' | 'md' | 'lg')">
                        <span class="text-xs font-semibold">{{ opt.icon }}</span>
                    </AppIconButton>
                </div>

                <!-- -------------------------------------------------------- -->
                <!-- Theme                                                     -->
                <!-- -------------------------------------------------------- -->
                <AppDropdown align="end">
                    <template #trigger="{ toggle }">
                        <button type="button" @click="toggle" :aria-label="t('settings.theme')" class="inline-flex h-9 w-9 items-center justify-center rounded-lg
                     text-gray-700 transition-colors hover:bg-gray-100
                     focus:outline-none focus-visible:ring-2
                     focus-visible:ring-primary-500 focus-visible:ring-offset-2
                     dark:text-gray-300 dark:hover:bg-gray-800
                     dark:focus-visible:ring-offset-gray-950">
                            <!-- Sun -->
                            <svg v-if="themeIcon === 'sun'" class="h-5 w-5" viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" stroke-width="2" aria-hidden="true">
                                <circle cx="12" cy="12" r="4" />
                                <path
                                    d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
                            </svg>
                            <!-- Moon -->
                            <svg v-else-if="themeIcon === 'moon'" class="h-5 w-5" viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" stroke-width="2" aria-hidden="true">
                                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                            </svg>
                            <!-- System -->
                            <svg v-else class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                stroke-width="2" aria-hidden="true">
                                <rect x="2" y="3" width="20" height="14" rx="2" />
                                <path d="M8 21h8M12 17v4" />
                            </svg>
                        </button>
                    </template>

                    <template #content="{ close }">
                        <ul class="py-1" role="none">
                            <li v-for="opt in themeOptions" :key="opt.value">
                                <button type="button" role="menuitem" @click="setTheme(opt.value as any); close()"
                                    :class="[
                                        'flex w-full items-center justify-between px-3 py-2 text-sm',
                                        'transition-colors',
                                        colorMode.preference === opt.value
                                            ? 'bg-primary-50 font-semibold text-primary-700 dark:bg-primary-900/40 dark:text-primary-300'
                                            : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800',
                                    ]">
                                    <span>{{ opt.label }}</span>
                                    <svg v-if="colorMode.preference === opt.value" class="h-4 w-4" viewBox="0 0 24 24"
                                        fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
                                        <path d="M5 13l4 4L19 7" stroke-linecap="round" stroke-linejoin="round" />
                                    </svg>
                                </button>
                            </li>
                        </ul>
                    </template>
                </AppDropdown>

                <!-- Divider -->
                <span class="mx-1 hidden h-6 w-px bg-gray-200 dark:bg-gray-700 sm:block" />

                <!-- -------------------------------------------------------- -->
                <!-- Auth                                                      -->
                <!-- -------------------------------------------------------- -->
                <template v-if="isAuthenticated">
                    <AppDropdown align="end">
                        <template #trigger="{ toggle }">
                            <button type="button" @click="toggle" class="inline-flex h-9 items-center gap-2 rounded-full
                       bg-gray-100 pe-3 ps-1 transition-colors
                       hover:bg-gray-200
                       focus:outline-none focus-visible:ring-2
                       focus-visible:ring-primary-500 focus-visible:ring-offset-2
                       dark:bg-gray-800 dark:hover:bg-gray-700
                       dark:focus-visible:ring-offset-gray-950">
                                <span class="grid h-7 w-7 place-items-center rounded-full
                         bg-gradient-to-br from-primary-500 to-primary-700
                         text-xs font-bold text-white">
                                    {{ user?.name?.charAt(0)?.toUpperCase() ?? '?' }}
                                </span>
                                <span class="hidden text-sm font-medium text-gray-900
                         dark:text-gray-100 sm:inline">
                                    {{ truncate(user?.name) }}
                                </span>
                            </button>
                        </template>

                        <template #content="{ close }">
                            <ul class="py-1" role="none">
                                <li>
                                    <NuxtLink to="/profile" @click="close" class="block px-3 py-2 text-sm text-gray-700
                           hover:bg-gray-100
                           dark:text-gray-300 dark:hover:bg-gray-800">
                                        {{ t('settings.profile') }}
                                    </NuxtLink>
                                </li>
                                <li class="my-1 h-px bg-gray-200 dark:bg-gray-800" />
                                <li>
                                    <button type="button" @click="logout(); close()" class="flex w-full items-center gap-2 px-3 py-2 text-sm
                           text-red-600 hover:bg-red-50
                           dark:text-red-400 dark:hover:bg-red-900/20">
                                        {{ t('settings.logout') }}
                                    </button>
                                </li>
                            </ul>
                        </template>
                    </AppDropdown>
                </template>

                <NuxtLink v-else to="/login" class="inline-flex h-9 items-center rounded-lg bg-primary-600 px-3.5
                 text-sm font-semibold text-white shadow-sm
                 transition-colors hover:bg-primary-700
                 focus:outline-none focus-visible:ring-2
                 focus-visible:ring-primary-500 focus-visible:ring-offset-2
                 dark:focus-visible:ring-offset-gray-950">
                    {{ t('settings.login') }}
                </NuxtLink>
            </div>
        </div>

        <!-- ============================================================ -->
        <!-- Mobile menu drawer                                           -->
        <!-- ============================================================ -->
        <AppMobileMenu :open="mobileOpen" @close="mobileOpen = false" />
    </header>
</template>