<script setup lang="ts">
import { onClickOutside, onKeyStroke } from '@vueuse/core'

const props = defineProps<{ align?: 'start' | 'end' }>()
const open = ref(false)
const root = ref<HTMLElement | null>(null)

onClickOutside(root, () => (open.value = false))
onKeyStroke('Escape', () => (open.value = false))

const toggle = () => (open.value = !open.value)
</script>

<template>
    <div ref="root" class="relative">
        <slot name="trigger" :toggle="toggle" :open="open" />
        <Transition enter-active-class="transition duration-150 ease-out" enter-from-class="opacity-0 -translate-y-1"
            enter-to-class="opacity-100 translate-y-0" leave-active-class="transition duration-100 ease-in"
            leave-from-class="opacity-100 translate-y-0" leave-to-class="opacity-0 -translate-y-1">
            <div v-if="open" :class="[
                'absolute z-50 mt-2 min-w-[12rem] rounded-xl border shadow-lg',
                'border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900',
                props.align === 'end' ? 'end-0' : 'start-0',
            ]" role="menu">
                <slot name="content" :close="() => (open = false)" />
            </div>
        </Transition>
    </div>
</template>
