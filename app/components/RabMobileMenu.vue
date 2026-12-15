<script setup lang="ts">
import { useAppPreferences } from '~/composables/useAppPreferences'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()
import { useScrollLock } from '@vueuse/core'

const {
    colorMode, locale, fontSize,
    isAuthenticated, user,
    themeOptions, fontSizeOptions, localeOptions,
    setTheme, changeLocale, setFontSize, logout, t,
} = useAppPreferences()

// Watch for changes in the 'open' prop to toggle body scroll
watch(
    () => props.open,
    (isOpen) => {
        if (import.meta.client) {
            
            const bodyLocked = useScrollLock(import.meta.client ? document.body : null)
            watch(() => props.open, (v) => { bodyLocked.value = v })
        }
    },
    { immediate: true }
)

// Close the menu when the Escape key is pressed
onKeyStroke('Escape', () => {
    if (props.open) emit('close')
})

// Define the navigation links for the mobile menu
const navLinks = computed(() => [
    { to: '/', label: t('nav.home'), icon: 'home' },
    { to: '/dashboard', label: t('nav.dashboard'), icon: 'grid' },
    { to: '/notifications', label: t('nav.notifications'), icon: 'bell' },
    { to: '/profile', label: t('nav.profile'), icon: 'user' },
])
</script>

<template>
    <Teleport to="body">
        <!-- Backdrop -->
        <Transition enter-active-class="transition-opacity duration-200" enter-from-class="opacity-0"
            enter-to-class="opacity-100" leave-active-class="transition-opacity duration-150"
            leave-from-class="opacity-100" leave-to-class="opacity-0">
            <div v-if="open" class="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm" @click="emit('close')"
                aria-hidden="true" />
        </Transition>

        <!-- Drawer -->
        <Transition enter-active-class="transition-transform duration-300 ease-out"
            enter-from-class="-translate-x-full rtl:translate-x-full" enter-to-class="translate-x-0"
            leave-active-class="transition-transform duration-200 ease-in" leave-from-class="translate-x-0"
            leave-to-class="-translate-x-full rtl:translate-x-full">
            <aside v-if="open" class="fixed inset-y-0 start-0 z-[70] flex w-80 max-w-[85vw] flex-col
               bg-white shadow-2xl dark:bg-gray-950" role="dialog" aria-modal="true" :aria-label="t('nav.menu')">
                <!-- Header -->
                <div class="flex h-16 items-center justify-between border-b
                    border-gray-200 px-4 dark:border-gray-800">
                    <RabLogo />
                    <RabIconButton :label="t('nav.close')" @click="emit('close')">
                        <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                            aria-hidden="true">
                            <path d="M18 6L6 18M6 6l12 12" stroke-linecap="round" />
                        </svg>
                    </RabIconButton>
                </div>

                <!-- Scrollable body -->
                <div class="flex-1 overflow-y-auto px-2 py-4">
                    <!-- Navigation -->
                    <nav class="space-y-1" :aria-label="t('nav.mainNavigation')">
                        <NuxtLink v-for="link in navLinks" :key="link.to" :to="link.to" @click="emit('close')" class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm
                     font-medium text-gray-700 transition-colors
                     hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800">
                            <span class="h-5 w-5 text-gray-400 dark:text-gray-500">
                                <!-- Render the appropriate icon based on the link's icon property -->
                                <svg v-if="link.icon === 'home'" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                    stroke-width="2" class="h-5 w-5">
                                    <path d="M3 12l9-9 9 9M5 10v10h14V10" stroke-linecap="round"
                                        stroke-linejoin="round" />
                                </svg>
                                <svg v-else-if="link.icon === 'grid'" viewBox="0 0 24 24" fill="none"
                                    stroke="currentColor" stroke-width="2" class="h-5 w-5">
                                    <rect x="3" y="3" width="7" height="7" rx="1" />
                                    <rect x="14" y="3" width="7" height="7" rx="1" />
                                    <rect x="3" y="14" width="7" height="7" rx="1" />
                                    <rect x="14" y="14" width="7" height="7" rx="1" />
                                </svg>
                                <svg v-else-if="link.icon === 'bell'" viewBox="0 0 24 24" fill="none"
                                    stroke="currentColor" stroke-width="2" class="h-5 w-5">
                                    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"
                                        stroke-linecap="round" stroke-linejoin="round" />
                                </svg>
                                <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                                    class="h-5 w-5">
                                    <circle cx="12" cy="8" r="4" />
                                    <path d="M4 21a8 8 0 0 1 16 0" stroke-linecap="round" />
                                </svg>
                            </span>
                            {{ link.label }}
                        </NuxtLink>
                    </nav>

                    <!-- Divider -->
                    <div class="my-4 h-px bg-gray-200 dark:bg-gray-800" />

                    <!-- Settings sections -->
                    <section class="space-y-5">
                        <!-- Language -->
                        <div>
                            <h3 class="mb-2 px-3 text-xs font-semibold uppercase tracking-wider
                         text-gray-500 dark:text-gray-400">
                                {{ t('settings.language') }}
                            </h3>
                            <div class="grid grid-cols-2 gap-1.5 px-1">
                                <button v-for="loc in localeOptions" :key="loc.value" type="button"
                                    @click="changeLocale(loc.value)" :class="[
                                        'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                                        locale === loc.value
                                            ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/50 dark:text-primary-300'
                                            : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800',
                                    ]">
                                    {{ loc.label }}
                                </button>
                            </div>
                        </div>

                        <!-- Theme -->
                        <div>
                            <h3 class="mb-2 px-3 text-xs font-semibold uppercase tracking-wider
                         text-gray-500 dark:text-gray-400">
                                {{ t('settings.theme') }}
                            </h3>
                            <div class="grid grid-cols-3 gap-1.5 px-1">
                                <button v-for="opt in themeOptions" :key="opt.value" type="button"
                                    @click="setTheme(opt.value as any)" :class="[
                                        'rounded-lg px-2 py-2 text-xs font-medium transition-colors',
                                        colorMode.preference === opt.value
                                            ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/50 dark:text-primary-300'
                                            : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800',
                                    ]">
                                    {{ opt.label }}
                                </button>
                            </div>
                        </div>

                        <!-- Font size -->
                        <div>
                            <h3 class="mb-2 px-3 text-xs font-semibold uppercase tracking-wider
                         text-gray-500 dark:text-gray-400">
                                {{ t('settings.fontSize') }}
                            </h3>
                            <div class="grid grid-cols-3 gap-1.5 px-1">
                                <button v-for="opt in fontSizeOptions" :key="opt.value" type="button"
                                    @click="setFontSize(opt.value as 'sm' | 'md' | 'lg')" :class="[
                                        'rounded-lg px-2 py-2 text-sm font-medium transition-colors',
                                        fontSize === opt.value
                                            ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/50 dark:text-primary-300'
                                            : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800',
                                    ]">
                                    {{ opt.icon }}
                                </button>
                            </div>
                        </div>
                    </section>
                </div>

                <!-- Footer: auth -->
                <div class="border-t border-gray-200 p-4 dark:border-gray-800">
                    <template v-if="isAuthenticated">
                        <div class="mb-3 flex items-center gap-3">
                            <span class="grid h-10 w-10 place-items-center rounded-full
                           bg-gradient-to-br from-primary-500 to-primary-700
                           text-sm font-bold text-white">
                                {{ user?.name?.charAt(0)?.toUpperCase() ?? '?' }}
                            </span>
                            <div class="min-w-0 flex-1">
                                <p class="truncate text-sm font-semibold text-gray-900 dark:text-gray-100">
                                    {{ user?.name }}
                                </p>
                                <p class="truncate text-xs text-gray-500 dark:text-gray-400">
                                    {{ t('settings.profile') }}
                                </p>
                            </div>
                        </div>
                        <button type="button" @click="logout(); emit('close')" class="w-full rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold
                     text-red-600 transition-colors hover:bg-red-100
                     dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/30">
                            {{ t('settings.logout') }}
                        </button>
                    </template>
                    <NuxtLink v-else to="/login" @click="emit('close')" class="block w-full rounded-lg bg-primary-600 px-3 py-2 text-center
                   text-sm font-semibold text-white transition-colors
                   hover:bg-primary-700">
                        {{ t('settings.login') }}
                    </NuxtLink>
                </div>
            </aside>
        </Transition>
    </Teleport>
</template>
