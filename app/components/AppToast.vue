<script setup lang="ts">
const props = withDefaults(
    defineProps<{
        message: string | null
        type?: 'success' | 'error' | 'info'
        duration?: number
    }>(),
    { type: 'success', duration: 4000 },
)

const emit = defineEmits<{ dismiss: [] }>()

let timer: ReturnType<typeof setTimeout> | null = null

watch(
    () => props.message,
    (msg) => {
        if (timer) clearTimeout(timer)
        if (msg) {
            timer = setTimeout(() => emit('dismiss'), props.duration)
        }
    },
    { immediate: true },
)

onUnmounted(() => {
    if (timer) clearTimeout(timer)
})

const styles = computed(() => {
    switch (props.type) {
        case 'error':
            return 'border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400'
        case 'info':
            return 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-900/20 dark:text-blue-400'
        default:
            return 'border-green-200 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-900/20 dark:text-green-400'
    }
})
</script>

<template>
    <Transition enter-active-class="transition duration-200 ease-out" enter-from-class="opacity-0 translate-y-2"
        enter-to-class="opacity-100 translate-y-0" leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100 translate-y-0" leave-to-class="opacity-0 translate-y-2">
        <div v-if="message" :class="[
            'fixed bottom-6 start-1/2 z-[100] -translate-x-1/2 rtl:translate-x-1/2',
            'w-[calc(100%-2rem)] max-w-md rounded-lg border p-3 text-sm shadow-lg',
            styles,
        ]" role="status">
            <div class="flex items-center gap-2">
                <span class="flex-1">{{ message }}</span>
                <button type="button" class="rounded p-0.5 opacity-70 hover:opacity-100" aria-label="Dismiss"
                    @click="emit('dismiss')">
                    <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                        aria-hidden="true">
                        <path d="M18 6L6 18M6 6l12 12" stroke-linecap="round" />
                    </svg>
                </button>
            </div>
        </div>
    </Transition>
</template>