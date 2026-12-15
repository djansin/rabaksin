<script setup lang="ts">
import { onKeyStroke, useScrollLock } from '@vueuse/core'

const props = withDefaults(
    defineProps<{
        open: boolean
        title: string
        message: string
        confirmLabel?: string
        cancelLabel?: string
        variant?: 'danger' | 'primary'
        loading?: boolean
    }>(),
    {
        confirmLabel: 'Confirm',
        cancelLabel: 'Cancel',
        variant: 'primary',
        loading: false,
    },
)

const emit = defineEmits<{
    confirm: []
    cancel: []
}>()

// Lock body scroll while open
const bodyLocked = useScrollLock(
    import.meta.client ? document.body : null,
)
watch(
    () => props.open,
    (isOpen) => {
        bodyLocked.value = isOpen
    },
    { immediate: true },
)

// Close on Escape
onKeyStroke('Escape', () => {
    if (props.open && !props.loading) emit('cancel')
})

const confirmClasses = computed(() =>
    props.variant === 'danger' ? 'btn-danger' : 'btn-primary',
)
</script>

<template>
    <Teleport to="body">
        <!-- Backdrop -->
        <Transition enter-active-class="transition-opacity duration-200" enter-from-class="opacity-0"
            enter-to-class="opacity-100" leave-active-class="transition-opacity duration-150"
            leave-from-class="opacity-100" leave-to-class="opacity-0">
            <div v-if="open" class="fixed inset-0 z-[80] bg-black/50 backdrop-blur-sm" aria-hidden="true"
                @click="!loading && emit('cancel')" />
        </Transition>

        <!-- Dialog -->
        <Transition enter-active-class="transition duration-200 ease-out" enter-from-class="opacity-0 scale-95"
            enter-to-class="opacity-100 scale-100" leave-active-class="transition duration-150 ease-in"
            leave-from-class="opacity-100 scale-100" leave-to-class="opacity-0 scale-95">
            <div v-if="open" class="fixed inset-0 z-[90] flex items-center justify-center p-4" role="dialog"
                aria-modal="true" :aria-label="title">
                <div class="w-full max-w-md rounded-2xl border border-gray-200 bg-white
                 p-6 shadow-xl dark:border-gray-800 dark:bg-gray-900">
                    <!-- Header -->
                    <div class="flex items-start gap-4">
                        <!-- Icon -->
                        <div :class="[
                            'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
                            variant === 'danger'
                                ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'
                                : 'bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400',
                        ]">
                            <!-- Warning icon for danger -->
                            <svg v-if="variant === 'danger'" class="h-5 w-5" viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" stroke-width="2" aria-hidden="true">
                                <path
                                    d="M12 9v4M12 17h.01M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"
                                    stroke-linecap="round" stroke-linejoin="round" />
                            </svg>
                            <!-- Question icon for primary -->
                            <svg v-else class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                stroke-width="2" aria-hidden="true">
                                <circle cx="12" cy="12" r="10" />
                                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01" stroke-linecap="round"
                                    stroke-linejoin="round" />
                            </svg>
                        </div>

                        <!-- Title + message -->
                        <div class="min-w-0 flex-1">
                            <h2 class="text-lg font-semibold text-gray-900 dark:text-white">
                                {{ title }}
                            </h2>
                            <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                {{ message }}
                            </p>
                        </div>
                    </div>

                    <!-- Actions -->
                    <div class="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <button type="button" class="btn-secondary" :disabled="loading" @click="emit('cancel')">
                            {{ cancelLabel }}
                        </button>
                        <button type="button" :class="[confirmClasses, 'inline-flex items-center gap-2']"
                            :disabled="loading" @click="emit('confirm')">
                            <svg v-if="loading" class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none"
                                aria-hidden="true">
                                <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" opacity="0.25" />
                                <path d="M22 12a10 10 0 0 1-10 10" stroke="currentColor" stroke-width="4"
                                    stroke-linecap="round" />
                            </svg>
                            {{ confirmLabel }}
                        </button>
                    </div>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>
