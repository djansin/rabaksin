<!-- app/app.vue -->
<script setup lang="ts">
const { locale, locales } = useI18n()
const direction = computed(
  () => locales.value.find(l => l.code === locale.value)?.dir || 'ltr'
)

useHead({
  htmlAttrs: {
    dir: direction,
    lang: locale,
    class: `font-${useCookie('app-font-size').value || 'md'}`,
  },
})
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>