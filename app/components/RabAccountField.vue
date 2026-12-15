<script setup lang="ts">
withDefaults(
    defineProps<{
        label: string
        value: string | null
        notSetLabel: string
        editing?: boolean
        removing?: boolean
        removable?: boolean
    }>(),
    { editing: false, removing: false, removable: true },
)

defineEmits<{
    edit: []
    remove: []
    cancel: []
}>()
</script>

<template>
    <div class="p-6">
        <!-- Display mode (not editing, not removing) -->
        <div v-if="!editing && !removing" class="flex items-start justify-between gap-4">
            <div class="min-w-0 flex-1">
                <p class="text-sm font-medium text-gray-500 dark:text-gray-400">
                    {{ label }}
                </p>
                <p class="mt-1 truncate text-base font-semibold text-gray-900 dark:text-white">
                    {{ value || notSetLabel }}
                </p>
            </div>
            <div class="flex shrink-0 gap-2">
                <button type="button" class="btn-secondary" @click="$emit('edit')">
                    {{ $t('account.actions.change') }}
                </button>
                <button v-if="removable && value" type="button" class="btn-danger-outline" @click="$emit('remove')">
                    {{ $t('account.actions.remove') }}
                </button>
            </div>
        </div>

        <!-- Edit mode (change value) -->
        <div v-else-if="editing">
            <div class="mb-3 flex items-center justify-between">
                <p class="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {{ label }}
                </p>
                <button type="button" class="btn-secondary text-xs" @click="$emit('cancel')">
                    {{ $t('account.actions.cancel') }}
                </button>
            </div>
            <slot />
        </div>

        <!-- Remove mode (remove value) -->
        <div v-else-if="removing">
            <div class="mb-3 flex items-center justify-between">
                <p class="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {{ $t('account.actions.remove') }}: <strong>{{ value }}</strong>
                </p>
                <button type="button" class="btn-secondary text-xs" @click="$emit('cancel')">
                    {{ $t('account.actions.cancel') }}
                </button>
            </div>
            <slot name="remove" />
        </div>
    </div>
</template>
