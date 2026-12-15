<script setup lang="ts">
/**
 * Default application shell.
 *
 * - `dir` and `lang` are applied at the <html> level in `app.vue`, so
 *   every layout inherits the correct direction automatically.
 * - The header is sticky; the main region scrolls independently.
 * - Uses logical properties (`ms-*`, `me-*`, `ps-*`, `pe-*`) so RTL
 *   and LTR work without per-direction overrides.
 */
</script>

<template>
    <div class="app-shell">
        <RabHeader />

        <main class="app-main">
            <slot />
        </main>

        <RabFooter />
    </div>
</template>