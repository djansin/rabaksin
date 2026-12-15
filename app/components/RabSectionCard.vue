<script setup lang="ts">
withDefaults(
    defineProps<{
        title: string
        variant?: 'default' | 'danger'
        padded?: boolean
    }>(),
    { variant: 'default', padded: true },
)
</script>

<template>
    <section class="mb-8">
        <h2 :class="[
            'mb-3 text-sm font-semibold uppercase tracking-wider',
            variant === 'danger'
                ? 'text-red-600 dark:text-red-400'
                : 'text-gray-500 dark:text-gray-400',
        ]">
            {{ title }}
        </h2>
        <div :class="[
            'rounded-2xl border',
            variant === 'danger'
                ? 'border-red-200 bg-red-50/50 dark:border-red-900/50 dark:bg-red-900/10'
                : 'border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900',
            padded ? 'p-6' : '',
        ]">
            <slot />
        </div>
    </section>
</template>
