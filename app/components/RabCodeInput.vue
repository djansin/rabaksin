<script setup lang="ts">
const model = defineModel<string>({ required: true })

defineProps<{
    placeholder?: string
}>()
</script>

<template>
    <input v-model="model" type="text" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required
        autocomplete="one-time-code" class="input-field text-center text-lg tracking-widest"
        :placeholder="placeholder" />
</template>
