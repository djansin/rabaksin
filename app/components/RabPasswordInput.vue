<script setup lang="ts">
const model = defineModel<string>({ required: true })

const props = defineProps<{
  placeholder?: string
  autocomplete?: string
  minlength?: number
  required?: boolean
  id?: string
}>()

const visible = ref(false)

const inputType = computed(() => (visible.value ? 'text' : 'password'))

const toggle = () => {
  visible.value = !visible.value
}
</script>

<template>
  <div class="relative">
    <input
      :id="props.id"
      v-model="model"
      :type="inputType"
      :placeholder="props.placeholder"
      :autocomplete="props.autocomplete"
      :minlength="props.minlength"
      :required="props.required"
      class="input-field pe-10"
    />
    <button
      type="button"
      :aria-label="visible ? 'Hide password' : 'Show password'"
      :aria-pressed="visible"
      class="absolute inset-y-0 end-0 flex items-center justify-center px-3
             text-gray-500 transition-colors hover:text-gray-700
             focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500
             dark:text-gray-400 dark:hover:text-gray-200"
      @click="toggle"
    >
      <!-- Eye (visible) -->
      <svg
        v-if="visible"
        class="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        aria-hidden="true"
      >
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke-linecap="round" stroke-linejoin="round" />
        <circle cx="12" cy="12" r="3" />
      </svg>
      <!-- Eye-off (hidden) -->
      <svg
        v-else
        class="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        aria-hidden="true"
      >
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M1 1l22 22" stroke-linecap="round" />
      </svg>
    </button>
  </div>
</template>
