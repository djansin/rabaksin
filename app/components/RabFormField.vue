<script setup lang="ts">
defineProps<{
    label?: string
    for?: string
    error?: string | null
    hint?: string | null
}>()
</script>

<template>
    <div>
        <label v-if="label" :for="$props.for" class="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
            {{ label }}
        </label>
        <slot />
        <p v-if="hint" class="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
            {{ hint }}
        </p>
        <p v-if="error" class="mt-1.5 text-xs text-red-600 dark:text-red-400">
            {{ error }}
        </p>
    </div>
</template>
