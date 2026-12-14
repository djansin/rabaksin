<!-- app/components/AppToast.vue -->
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

// ---------------------------------------------------------------
// Timer state — pause on hover
// ---------------------------------------------------------------
const isPaused = ref(false)
let remaining = props.duration
let startedAt = 0
let timer: ReturnType<typeof setTimeout> | null = null

const clearTimer = () => {
    if (timer) {
        clearTimeout(timer)
        timer = null
    }
}

const startTimer = () => {
    if (remaining <= 0) return
    startedAt = Date.now()
    timer = setTimeout(() => emit('dismiss'), remaining)
}

const pauseTimer = () => {
    if (timer) {
        clearTimeout(timer)
        timer = null
        remaining -= Date.now() - startedAt
    }
    isPaused.value = true
}

const resumeTimer = () => {
    if (remaining > 0) {
        startTimer()
    }
    isPaused.value = false
}

// When message changes (new toast), reset the timer
watch(
    () => props.message,
    (msg) => {
        clearTimer()
        remaining = props.duration
        isPaused.value = false
        if (msg) {
            startTimer()
        }
    },
    { immediate: true },
)

onUnmounted(() => {
    clearTimer()
})

// ---------------------------------------------------------------
// Visual config
// ---------------------------------------------------------------
const config = computed(() => {
    switch (props.type) {
        case 'error':
            return {
                iconBg: 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400',
                accent: 'bg-red-500',
                ring: 'ring-red-200/60 dark:ring-red-800/60',
                progress: 'text-red-500',
            }
        case 'info':
            return {
                iconBg: 'bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400',
                accent: 'bg-blue-500',
                ring: 'ring-blue-200/60 dark:ring-blue-800/60',
                progress: 'text-blue-500',
            }
        default:
            return {
                iconBg: 'bg-green-100 text-green-600 dark:bg-green-900/40 dark:text-green-400',
                accent: 'bg-green-500',
                ring: 'ring-green-200/60 dark:ring-green-800/60',
                progress: 'text-green-500',
            }
    }
})

const icon = computed(() => {
    switch (props.type) {
        case 'error':
            return 'error'
        case 'info':
            return 'info'
        default:
            return 'success'
    }
})
</script>

<template>
    <Teleport to="body">
        <Transition enter-active-class="transition duration-300 ease-out"
            enter-from-class="opacity-0 -translate-y-3 scale-95" enter-to-class="opacity-100 translate-y-0 scale-100"
            leave-active-class="transition duration-200 ease-in" leave-from-class="opacity-100 translate-y-0 scale-100"
            leave-to-class="opacity-0 -translate-y-2 scale-95">
            <div v-if="message" :class="[
                'fixed top-6 start-1/2 z-[100] -translate-x-1/2 rtl:translate-x-1/2',
                'flex w-[calc(100%-2rem)] max-w-md items-start gap-3 overflow-hidden',
                'rounded-xl bg-white p-3.5 text-sm shadow-xl ring-1',
                'dark:bg-gray-900',
                config.ring,
            ]" role="status" @mouseenter="pauseTimer" @mouseleave="resumeTimer">
                <!-- Accent bar (left/right edge) -->
                <span :class="[
                    'absolute inset-y-0 start-0 w-1',
                    config.accent,
                ]" aria-hidden="true" />

                <!-- Icon in colored circle -->
                <span :class="[
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                    config.iconBg,
                ]">
                    <svg v-if="icon === 'success'" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                        stroke-width="2.5" aria-hidden="true">
                        <path d="M5 13l4 4L19 7" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                    <svg v-else-if="icon === 'error'" class="h-4 w-4" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" stroke-width="2.5" aria-hidden="true">
                        <circle cx="12" cy="12" r="10" />
                        <path d="M15 9l-6 6M9 9l6 6" stroke-linecap="round" />
                    </svg>
                    <svg v-else class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
                        aria-hidden="true">
                        <circle cx="12" cy="12" r="10" />
                        <path d="M12 8v4M12 16h.01" stroke-linecap="round" />
                    </svg>
                </span>

                <!-- Message -->
                <span class="flex-1 pt-1 text-gray-900 dark:text-gray-100">
                    {{ message }}
                </span>

                <!-- Dismiss button with circular progress ring -->
                <button type="button"
                    class="group relative shrink-0 rounded-full p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:text-gray-500 dark:hover:bg-gray-800 dark:hover:text-gray-300"
                    aria-label="Dismiss" @click="emit('dismiss')">
                    <!-- Circular progress ring -->
                    <svg :class="[
                        'absolute inset-0 h-full w-full -rotate-90',
                        config.progress,
                    ]" viewBox="0 0 36 36" fill="none" aria-hidden="true">
                        <!-- Background ring (subtle) -->
                        <circle cx="18" cy="18" r="16" stroke="currentColor" stroke-width="2" opacity="0.15" />
                        <!-- Progress ring -->
                        <circle cx="18" cy="18" r="16" stroke="currentColor" stroke-width="2" stroke-linecap="round"
                            :style="{
                                strokeDasharray: 100.53,
                                animation: `toast-ring ${duration}ms linear forwards`,
                                animationPlayState: isPaused ? 'paused' : 'running',
                            }" />
                    </svg>

                    <!-- X icon -->
                    <svg class="relative h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                        aria-hidden="true">
                        <path d="M18 6L6 18M6 6l12 12" stroke-linecap="round" />
                    </svg>
                </button>
            </div>
        </Transition>
    </Teleport>
</template>

<style>
@keyframes toast-ring {
    from {
        stroke-dashoffset: 0;
    }

    to {
        stroke-dashoffset: 100.53;
    }
}
</style>