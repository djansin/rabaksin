<script setup lang="ts">
defineProps<{
    label: string
    active?: boolean
}>()
</script>

<template>
    <button type="button" :aria-label="label" :title="label" :aria-pressed="active" :class="[
        'inline-flex h-9 w-9 items-center justify-center rounded-lg',
        'transition-colors focus:outline-none focus-visible:ring-2',
        'focus-visible:ring-primary-500 focus-visible:ring-offset-2',
        'dark:focus-visible:ring-offset-gray-950',
        active
            ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/50 dark:text-primary-300'
            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100',
    ]">
        <slot />
    </button>
</template>
