<script setup lang="ts">
defineProps<{ compact?: boolean }>()
</script>

<template>
    <NuxtLink to="/" class="group inline-flex items-center gap-2.5 rounded-xl
           transition-opacity hover:opacity-80
           focus:outline-none focus-visible:ring-2
           focus-visible:ring-primary-500 focus-visible:ring-offset-2
           dark:focus-visible:ring-offset-gray-950" :aria-label="$t('app.title')">
        <!-- Mark: gradient rounded square with a stylised 'R' -->
        <span class="grid h-9 w-9 place-items-center rounded-xl
             bg-gradient-to-br from-primary-500 to-primary-700
             text-white shadow-sm shadow-primary-500/30
             transition-transform group-hover:scale-105">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="h-5 w-5" aria-hidden="true">
                <path d="M7 20V4h6a4 4 0 0 1 0 8H7" />
                <path d="M13 12l4 8" />
            </svg>
        </span>
        <span v-if="!compact" class="text-lg font-bold tracking-tight text-gray-900 dark:text-white">
            {{ $t('app.title') }}
        </span>
    </NuxtLink>
</template>
